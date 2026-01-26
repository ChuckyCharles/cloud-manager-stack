from abc import ABC, abstractmethod
from typing import Dict, List, Optional, AsyncGenerator
import anthropic
import redis
import json
import time
import logging
from functools import lru_cache
import asyncio
import difflib
import hashlib

logger = logging.getLogger(__name__)


class AIService(ABC):
    @abstractmethod
    async def generate_response(self, prompt: str, context: Dict) -> str:
        pass

    @abstractmethod
    async def stream_response(self, prompt: str, context: Dict) -> AsyncGenerator[str, None]:
        pass


class ClaudeService(AIService):
    def __init__(self, api_key: str, model: str = "claude-3-haiku-20240307"):
        self.client = anthropic.AsyncAnthropic(api_key=api_key)
        self.model = model

    async def generate_response(self, prompt: str, context: Dict) -> str:
        system_prompt = self._build_system_prompt(context)

        response = await self.client.messages.create(
            model=self.model,
            max_tokens=context.get('max_tokens', 1000),
            temperature=context.get('temperature', 0.7),
            system=system_prompt,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text

    async def stream_response(self, prompt: str, context: Dict) -> AsyncGenerator[str, None]:
        system_prompt = self._build_system_prompt(context)

        async with self.client.messages.stream(
            model=self.model,
            max_tokens=context.get('max_tokens', 1000),
            temperature=context.get('temperature', 0.7),
            system=system_prompt,
            messages=[{"role": "user", "content": prompt}]
        ) as stream:
            async for chunk in stream:
                if chunk.type == 'content_block_delta' and chunk.delta.type == 'text_delta':
                    yield chunk.delta.text

    def _build_system_prompt(self, context: Dict) -> str:
        base_prompt = """You are an expert cloud infrastructure consultant specializing in AWS, Azure, GCP, Kubernetes, and security best practices.

Key expertise areas:
- Infrastructure as Code (Terraform, CloudFormation, ARM templates)
- Multi-cloud architectures and migration strategies
- Cost optimization and resource management
- Security compliance and IAM best practices
- Monitoring and observability solutions
- Container orchestration and microservices

Always provide actionable, specific recommendations with implementation steps."""

        if context.get('user_cloud_providers'):
            base_prompt += f"\n\nUser's active cloud providers: {', '.join(context['user_cloud_providers'])}"

        if context.get('recent_activities'):
            base_prompt += f"\n\nRecent user activities: {context['recent_activities']}"

        if context.get('infrastructure_summary'):
            infra = context['infrastructure_summary']
            base_prompt += f"\n\nCurrent infrastructure: {infra.get('instances', 0)} instances, {infra.get('regions', 0)} regions"

        return base_prompt


class SemanticCache:
    def __init__(self):
        self.cache = {}  # Simple in-memory cache for semantic similarity

    async def find_similar(self, query: str, context_hash: str, threshold: float = 0.8) -> Optional[str]:
        """Find semantically similar cached responses using text similarity"""
        try:
            # Normalize query
            query_norm = self._normalize_text(query)

            # Check for similar queries in cache
            for cached_query, cached_data in self.cache.items():
                if cached_data['context_hash'] == context_hash:
                    similarity = self._calculate_similarity(query_norm, self._normalize_text(cached_query))
                    if similarity >= threshold:
                        return cached_data['response']

        except Exception as e:
            logger.error(f"Semantic cache error: {e}")

        return None

    async def store_fingerprint(self, query: str, response: str, context_hash: str):
        """Store query-response pair for future similarity matching"""
        try:
            # Keep cache size manageable (max 1000 entries)
            if len(self.cache) >= 1000:
                # Remove oldest entries (simple FIFO)
                oldest_key = min(self.cache.keys(), key=lambda k: self.cache[k]['timestamp'])
                del self.cache[oldest_key]

            self.cache[query] = {
                'response': response,
                'context_hash': context_hash,
                'timestamp': time.time()
            }

        except Exception as e:
            logger.error(f"Store fingerprint error: {e}")

    def _normalize_text(self, text: str) -> str:
        """Normalize text for comparison"""
        return text.lower().strip()

    def _calculate_similarity(self, text1: str, text2: str) -> float:
        """Calculate text similarity using difflib"""
        try:
            # Use SequenceMatcher for similarity ratio
            matcher = difflib.SequenceMatcher(None, text1, text2)
            return matcher.ratio()
        except:
            return 0.0


class AICacheManager:
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client
        self.semantic_cache = SemanticCache()

    async def get_cached_response(self, query: str, context_hash: str) -> Optional[str]:
        """Multi-level cache lookup"""

        # 1. Exact match cache (fastest)
        exact_key = f"ai_exact:{hash(query + context_hash)}"
        if cached := self.redis.get(exact_key):
            return cached.decode()

        # 2. Semantic similarity cache (AI-powered)
        similar_response = await self.semantic_cache.find_similar(query, context_hash)
        if similar_response:
            return similar_response

        return None

    async def cache_response(self, query: str, context_hash: str, response: str, ttl: int = 3600):
        """Intelligent response caching"""

        # Cache exact match
        exact_key = f"ai_exact:{hash(query + context_hash)}"
        self.redis.setex(exact_key, ttl, response)

        # Cache semantic fingerprint for similarity matching
        await self.semantic_cache.store_fingerprint(query, response, context_hash)


class AIServiceOrchestrator:
    def __init__(self, settings):
        self.settings = settings
        self.redis = redis.Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            password=settings.REDIS_PASSWORD,
            decode_responses=True
        )
        self.cache_manager = AICacheManager(self.redis)
        self.services = {}

        # Initialize Claude service (primary)
        if settings.ANTHROPIC_API_KEY:
            self.services['claude'] = ClaudeService(
                settings.ANTHROPIC_API_KEY,
                settings.AI_MODEL
            )

    async def generate_response(self, user_id: str, message: str, context: Dict) -> Dict:
        """Generate AI response with caching and performance optimization"""

        start_time = time.time()
        context_hash = str(hash(json.dumps(context, sort_keys=True)))

        # Check cache first
        cached_response = await self.cache_manager.get_cached_response(message, context_hash)
        if cached_response:
            return {
                'response': cached_response,
                'cached': True,
                'response_time': time.time() - start_time,
                'provider': 'cache'
            }

        # Select AI service
        service = self._select_service(context)

        # Generate response
        response = await service.generate_response(message, context)

        # Cache response
        await self.cache_manager.cache_response(message, context_hash, response, self.settings.REDIS_CACHE_TTL)

        return {
            'response': response,
            'cached': False,
            'response_time': time.time() - start_time,
            'provider': 'claude'
        }

    async def stream_response(self, user_id: str, message: str, context: Dict) -> AsyncGenerator[str, None]:
        """Stream AI response for better UX"""

        context_hash = str(hash(json.dumps(context, sort_keys=True)))

        # Check cache first
        cached_response = await self.cache_manager.get_cached_response(message, context_hash)
        if cached_response:
            # Stream cached response in chunks
            chunk_size = 50
            for i in range(0, len(cached_response), chunk_size):
                yield cached_response[i:i + chunk_size]
                await asyncio.sleep(0.01)  # Small delay for streaming effect
            return

        # Stream from AI service
        service = self._select_service(context)
        full_response = ""

        async for chunk in service.stream_response(message, context):
            full_response += chunk
            yield chunk

        # Cache the complete response
        await self.cache_manager.cache_response(message, context_hash, full_response, self.settings.REDIS_CACHE_TTL)

    def _select_service(self, context: Dict) -> AIService:
        """Select the best AI service based on context"""
        provider = context.get('preferred_provider', self.settings.AI_PROVIDER)

        if provider in self.services:
            return self.services[provider]

        # Fallback to available service
        return next(iter(self.services.values()))


# Global orchestrator instance
ai_orchestrator = None

def get_ai_orchestrator(settings) -> AIServiceOrchestrator:
    """Get or create AI orchestrator singleton"""
    global ai_orchestrator
    if ai_orchestrator is None:
        ai_orchestrator = AIServiceOrchestrator(settings)
    return ai_orchestrator