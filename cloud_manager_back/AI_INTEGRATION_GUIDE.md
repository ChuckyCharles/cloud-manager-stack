# AI Assistant Backend Integration Guide

## Overview

This guide outlines the implementation of advanced AI service integration for the Cloud Manager AI Assistant, providing better performance through real AI services, context awareness, and personalization.

## Architecture

### Current vs. Enhanced Architecture

#### Current (Rule-based)
```
Frontend Chat → Rule-based Responses → Static Recommendations
```

#### Enhanced (AI-powered)
```
Frontend Chat → API Gateway → AI Service Orchestrator → AI Providers (OpenAI/Claude)
                     ↓
              Context Service ← User Data ← Cloud Provider APIs
                     ↓
            Personalization Engine ← Conversation History DB
```

## Implementation Plan

### Phase 1: AI Service Integration

#### 1.1 Add AI Configuration to Settings

```python
# app/core/config.py - Add to Settings class
# AI Service Settings
OPENAI_API_KEY: Optional[str] = Field(default=None, env="OPENAI_API_KEY")
ANTHROPIC_API_KEY: Optional[str] = Field(default=None, env="ANTHROPIC_API_KEY")
AI_PROVIDER: str = Field(default="openai", env="AI_PROVIDER")  # openai, claude, or hybrid
AI_MODEL: str = Field(default="gpt-4", env="AI_MODEL")
AI_TEMPERATURE: float = Field(default=0.7, env="AI_TEMPERATURE")
AI_MAX_TOKENS: int = Field(default=1000, env="AI_MAX_TOKENS")

# Redis for caching AI responses
REDIS_CACHE_TTL: int = Field(default=3600, env="REDIS_CACHE_TTL")  # 1 hour
```

#### 1.2 Create AI Service Layer

```python
# app/core/ai_service.py
from abc import ABC, abstractmethod
from typing import Dict, List, Optional
import openai
import anthropic
from redis import Redis
import json
from functools import lru_cache

class AIService(ABC):
    @abstractmethod
    async def generate_response(self, prompt: str, context: Dict) -> str:
        pass

class OpenAIService(AIService):
    def __init__(self, api_key: str, model: str = "gpt-4"):
        self.client = openai.AsyncOpenAI(api_key=api_key)
        self.model = model

    async def generate_response(self, prompt: str, context: Dict) -> str:
        system_prompt = self._build_system_prompt(context)

        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            temperature=context.get('temperature', 0.7),
            max_tokens=context.get('max_tokens', 1000)
        )

        return response.choices[0].message.content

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

        return base_prompt

class ClaudeService(AIService):
    def __init__(self, api_key: str, model: str = "claude-3-sonnet-20240229"):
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

    def _build_system_prompt(self, context: Dict) -> str:
        # Similar to OpenAI implementation
        pass

class AIServiceOrchestrator:
    def __init__(self, settings, redis_client: Redis):
        self.settings = settings
        self.redis = redis_client
        self.services = {}

        if settings.OPENAI_API_KEY:
            self.services['openai'] = OpenAIService(
                settings.OPENAI_API_KEY,
                settings.AI_MODEL
            )

        if settings.ANTHROPIC_API_KEY:
            self.services['claude'] = ClaudeService(
                settings.ANTHROPIC_API_KEY
            )

    async def generate_response(self, user_id: str, message: str, context: Dict) -> str:
        # Check cache first
        cache_key = f"ai_response:{user_id}:{hash(message + str(context))}"
        cached_response = self.redis.get(cache_key)

        if cached_response:
            return cached_response.decode('utf-8')

        # Select AI service
        service = self._select_service(context)

        # Generate response
        response = await service.generate_response(message, context)

        # Cache response
        self.redis.setex(cache_key, self.settings.REDIS_CACHE_TTL, response)

        # Store conversation for personalization
        await self._store_conversation(user_id, message, response, context)

        return response

    def _select_service(self, context: Dict) -> AIService:
        provider = context.get('preferred_provider', self.settings.AI_PROVIDER)

        if provider in self.services:
            return self.services[provider]

        # Fallback to available service
        return next(iter(self.services.values()))

    async def _store_conversation(self, user_id: str, message: str, response: str, context: Dict):
        # Implementation for storing conversation history
        pass
```

#### 1.3 Create AI API Endpoints

```python
# app/api/v1/endpoints/ai_assistant.py
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Dict, List, Optional
import logging

from app.core.ai_service import AIServiceOrchestrator
from app.core.config import settings
from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    context: Optional[Dict] = {}
    conversation_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    suggestions: Optional[List[str]] = []
    metadata: Optional[Dict] = {}

class ConversationHistory(BaseModel):
    conversations: List[Dict]

# Initialize AI service
ai_orchestrator = AIServiceOrchestrator(settings, Redis.from_url(settings.REDIS_URL))

@router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(
    request: ChatRequest,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Enrich context with user data
        enriched_context = await _enrich_context(request.context, current_user, db)

        # Generate AI response
        response = await ai_orchestrator.generate_response(
            str(current_user.id),
            request.message,
            enriched_context
        )

        # Generate conversation ID if not provided
        conversation_id = request.conversation_id or f"conv_{current_user.id}_{request.message[:10].replace(' ', '_')}"

        # Background task to update user preferences
        background_tasks.add_task(
            update_user_preferences,
            current_user.id,
            request.message,
            response
        )

        return ChatResponse(
            response=response,
            conversation_id=conversation_id,
            suggestions=_generate_suggestions(response),
            metadata={
                "ai_provider": enriched_context.get("ai_provider", "unknown"),
                "processing_time": "calculated_time",
                "context_used": list(enriched_context.keys())
            }
        )

    except Exception as e:
        logging.error(f"AI chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="AI service temporarily unavailable")

@router.get("/conversations", response_model=ConversationHistory)
async def get_conversation_history(
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve conversation history for personalization
    conversations = await get_user_conversations(current_user.id, limit, db)
    return ConversationHistory(conversations=conversations)

@router.post("/feedback")
async def submit_feedback(
    conversation_id: str,
    rating: int,
    feedback: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Store feedback for improving AI responses
    await store_feedback(conversation_id, rating, feedback, current_user.id, db)
    return {"message": "Feedback submitted successfully"}

async def _enrich_context(context: Dict, user: User, db: Session) -> Dict:
    """Enrich context with user-specific data"""

    # Get user's cloud provider connections
    cloud_providers = await get_user_cloud_providers(user.id, db)
    context['user_cloud_providers'] = cloud_providers

    # Get recent activities
    recent_activities = await get_recent_user_activities(user.id, db, limit=5)
    context['recent_activities'] = recent_activities

    # Get user preferences
    preferences = await get_user_ai_preferences(user.id, db)
    context.update(preferences)

    # Add system context
    context['environment'] = settings.ENVIRONMENT
    context['ai_provider'] = settings.AI_PROVIDER

    return context

def _generate_suggestions(response: str) -> List[str]:
    """Generate follow-up suggestions based on AI response"""
    suggestions = []

    if "infrastructure" in response.lower():
        suggestions.extend([
            "Show me your current infrastructure setup",
            "What monitoring tools are you using?",
            "Tell me about your security requirements"
        ])

    if "cost" in response.lower():
        suggestions.extend([
            "Show me your current cost breakdown",
            "What are your cost optimization goals?",
            "Which resources are most expensive?"
        ])

    if "security" in response.lower():
        suggestions.extend([
            "What compliance standards do you follow?",
            "Show me your IAM policies",
            "What security tools are you using?"
        ])

    return suggestions[:3]  # Return top 3 suggestions

# Background task functions
async def update_user_preferences(user_id: str, message: str, response: str):
    # Analyze conversation and update user preferences
    pass

async def get_user_conversations(user_id: str, limit: int, db: Session):
    # Retrieve conversation history
    pass

async def store_feedback(conversation_id: str, rating: int, feedback: str, user_id: str, db: Session):
    # Store user feedback
    pass

async def get_user_cloud_providers(user_id: str, db: Session):
    # Get user's connected cloud providers
    pass

async def get_recent_user_activities(user_id: str, db: Session, limit: int):
    # Get recent user activities
    pass

async def get_user_ai_preferences(user_id: str, db: Session):
    # Get user's AI interaction preferences
    pass
```

#### 1.4 Update API Router

```python
# app/api/v1/api.py - Add AI router
from app.api.v1.endpoints import ai_assistant

api_router.include_router(ai_assistant.router, prefix="/ai-assistant", tags=["ai-assistant"])
```

#### 1.5 Database Models for Personalization

```python
# app/models/ai_conversation.py
from sqlalchemy import Column, Integer, String, DateTime, Text, Float, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class AIConversation(Base):
    __tablename__ = "ai_conversations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    conversation_id = Column(String, index=True)
    user_message = Column(Text, nullable=False)
    ai_response = Column(Text, nullable=False)
    context_used = Column(JSON)
    ai_provider = Column(String)
    response_time = Column(Float)  # in seconds
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

class AIUserPreference(Base):
    __tablename__ = "ai_user_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    preference_key = Column(String, nullable=False)
    preference_value = Column(String)
    confidence_score = Column(Float, default=0.0)
    last_updated = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

class AIFeedback(Base):
    __tablename__ = "ai_feedback"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(String, ForeignKey("ai_conversations.conversation_id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Integer)  # 1-5 scale
    feedback_text = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    conversation = relationship("AIConversation")
    user = relationship("User")
```

### Phase 2: Context Awareness Implementation

#### 2.1 Context Service

```python
# app/services/context_service.py
from typing import Dict, List, Optional
from sqlalchemy.orm import Session
import logging

class ContextService:
    def __init__(self, db: Session):
        self.db = db

    async def build_user_context(self, user_id: int) -> Dict:
        """Build comprehensive context for AI interactions"""

        context = {
            'user_id': user_id,
            'cloud_providers': await self._get_cloud_providers(user_id),
            'infrastructure': await self._get_infrastructure_context(user_id),
            'security': await self._get_security_context(user_id),
            'cost': await self._get_cost_context(user_id),
            'recent_activities': await self._get_recent_activities(user_id),
            'preferences': await self._get_user_preferences(user_id)
        }

        return context

    async def _get_cloud_providers(self, user_id: int) -> List[str]:
        """Get user's connected cloud providers"""
        # Query database for user's cloud connections
        providers = []

        # Check AWS connection
        aws_creds = self.db.query(AWSCredential).filter_by(user_id=user_id).first()
        if aws_creds:
            providers.append('aws')

        # Check Azure connection
        azure_creds = self.db.query(AzureCredential).filter_by(user_id=user_id).first()
        if azure_creds:
            providers.append('azure')

        # Check GCP connection
        gcp_creds = self.db.query(GCPCredential).filter_by(user_id=user_id).first()
        if gcp_creds:
            providers.append('gcp')

        return providers

    async def _get_infrastructure_context(self, user_id: int) -> Dict:
        """Get infrastructure-related context"""
        # Aggregate data from various sources
        context = {
            'total_instances': 0,
            'regions': [],
            'services': [],
            'kubernetes_clusters': 0
        }

        # Query infrastructure data
        # This would aggregate from AWS, Azure, GCP APIs

        return context

    async def _get_security_context(self, user_id: int) -> Dict:
        """Get security-related context"""
        return {
            'compliance_frameworks': ['SOC2', 'PCI-DSS'],  # From user settings
            'iam_policies_count': 0,
            'security_groups_count': 0,
            'last_security_audit': None
        }

    async def _get_cost_context(self, user_id: int) -> Dict:
        """Get cost-related context"""
        return {
            'monthly_budget': 0,
            'current_spend': 0,
            'cost_trends': [],
            'optimization_opportunities': []
        }

    async def _get_recent_activities(self, user_id: int, limit: int = 10) -> List[str]:
        """Get recent user activities for context"""
        activities = self.db.query(UserActivity)\
            .filter_by(user_id=user_id)\
            .order_by(UserActivity.created_at.desc())\
            .limit(limit)\
            .all()

        return [activity.description for activity in activities]

    async def _get_user_preferences(self, user_id: int) -> Dict:
        """Get user's AI interaction preferences"""
        preferences = self.db.query(AIUserPreference)\
            .filter_by(user_id=user_id)\
            .all()

        return {pref.preference_key: pref.preference_value for pref in preferences}
```

#### 2.2 Real-time Context Updates

```python
# app/services/realtime_context.py
from typing import Dict
import asyncio
from concurrent.futures import ThreadPoolExecutor
import logging

class RealtimeContextService:
    def __init__(self, context_service: ContextService):
        self.context_service = context_service
        self.executor = ThreadPoolExecutor(max_workers=4)
        self._context_cache = {}
        self._cache_ttl = 300  # 5 minutes

    async def get_enriched_context(self, user_id: int, force_refresh: bool = False) -> Dict:
        """Get context with real-time data where possible"""

        # Check cache
        if not force_refresh and user_id in self._context_cache:
            cached_data, timestamp = self._context_cache[user_id]
            if asyncio.get_event_loop().time() - timestamp < self._cache_ttl:
                return cached_data

        # Build base context
        context = await self.context_service.build_user_context(user_id)

        # Enrich with real-time data
        context = await self._enrich_with_realtime_data(context, user_id)

        # Cache the result
        self._context_cache[user_id] = (context, asyncio.get_event_loop().time())

        return context

    async def _enrich_with_realtime_data(self, context: Dict, user_id: int) -> Dict:
        """Enrich context with real-time API calls"""

        tasks = []

        # Get real-time metrics from cloud providers
        if 'aws' in context.get('cloud_providers', []):
            tasks.append(self._get_aws_realtime_metrics(user_id))

        if 'azure' in context.get('cloud_providers', []):
            tasks.append(self._get_azure_realtime_metrics(user_id))

        if 'gcp' in context.get('cloud_providers', []):
            tasks.append(self._get_gcp_realtime_metrics(user_id))

        # Execute tasks concurrently
        if tasks:
            results = await asyncio.gather(*tasks, return_exceptions=True)

            for result in results:
                if not isinstance(result, Exception):
                    context.update(result)

        return context

    async def _get_aws_realtime_metrics(self, user_id: int) -> Dict:
        """Get real-time AWS metrics"""
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(
            self.executor,
            self._aws_metrics_sync,
            user_id
        )

    def _aws_metrics_sync(self, user_id: int) -> Dict:
        """Synchronous AWS metrics fetching"""
        try:
            # AWS CloudWatch API calls for real-time metrics
            return {
                'aws_realtime': {
                    'active_instances': 15,
                    'cpu_utilization': 68.5,
                    'network_in': 1024,
                    'network_out': 2048
                }
            }
        except Exception as e:
            logging.error(f"AWS metrics error: {e}")
            return {}

    async def _get_azure_realtime_metrics(self, user_id: int) -> Dict:
        # Similar implementation for Azure
        pass

    async def _get_gcp_realtime_metrics(self, user_id: int) -> Dict:
        # Similar implementation for GCP
        pass
```

### Phase 3: Personalization System

#### 3.1 Personalization Engine

```python
# app/services/personalization_engine.py
from typing import Dict, List, Optional
from sqlalchemy.orm import Session
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import logging

class PersonalizationEngine:
    def __init__(self, db: Session):
        self.db = db
        self.vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')

    async def personalize_response(self, user_id: int, ai_response: str, context: Dict) -> str:
        """Personalize AI response based on user history and preferences"""

        # Get user preferences
        preferences = await self._get_user_preferences(user_id)

        # Analyze conversation history
        conversation_patterns = await self._analyze_conversation_history(user_id)

        # Adjust response based on preferences
        personalized_response = self._apply_preferences(ai_response, preferences)

        # Add contextual recommendations
        personalized_response = self._add_contextual_recommendations(
            personalized_response,
            conversation_patterns,
            context
        )

        return personalized_response

    async def update_preferences(self, user_id: int, message: str, response: str, feedback: Optional[int] = None):
        """Update user preferences based on interactions"""

        # Extract topics from conversation
        topics = self._extract_topics(message + " " + response)

        # Update preference scores
        for topic in topics:
            await self._update_topic_preference(user_id, topic, feedback)

        # Update conversation patterns
        await self._update_conversation_patterns(user_id, message, response)

    async def _get_user_preferences(self, user_id: int) -> Dict:
        """Get user's AI interaction preferences"""
        preferences = self.db.query(AIUserPreference)\
            .filter_by(user_id=user_id)\
            .all()

        return {pref.preference_key: {
            'value': pref.preference_value,
            'confidence': pref.confidence_score
        } for pref in preferences}

    async def _analyze_conversation_history(self, user_id: int) -> Dict:
        """Analyze user's conversation patterns"""
        conversations = self.db.query(AIConversation)\
            .filter_by(user_id=user_id)\
            .order_by(AIConversation.created_at.desc())\
            .limit(100)\
            .all()

        if not conversations:
            return {}

        # Extract patterns
        messages = [conv.user_message for conv in conversations]
        responses = [conv.ai_response for conv in conversations]

        # Vectorize and find patterns
        try:
            message_vectors = self.vectorizer.fit_transform(messages)
            response_vectors = self.vectorizer.fit_transform(responses)

            # Calculate similarity patterns
            patterns = {
                'avg_similarity': float(np.mean(cosine_similarity(message_vectors))),
                'common_topics': self._extract_common_topics(messages),
                'response_patterns': self._analyze_response_patterns(responses)
            }

            return patterns
        except Exception as e:
            logging.error(f"Pattern analysis error: {e}")
            return {}

    def _apply_preferences(self, response: str, preferences: Dict) -> str:
        """Apply user preferences to AI response"""

        # Adjust technical level
        if preferences.get('technical_level', {}).get('value') == 'beginner':
            response = self._simplify_technical_terms(response)
        elif preferences.get('technical_level', {}).get('value') == 'expert':
            response = self._add_advanced_details(response)

        # Adjust response length
        if preferences.get('response_length', {}).get('value') == 'concise':
            response = self._make_concise(response)
        elif preferences.get('response_length', {}).get('value') == 'detailed':
            response = self._add_more_details(response)

        return response

    def _add_contextual_recommendations(self, response: str, patterns: Dict, context: Dict) -> str:
        """Add personalized recommendations based on context"""

        recommendations = []

        # Based on cloud providers
        providers = context.get('cloud_providers', [])
        if 'aws' in providers and 'aws' not in response.lower():
            recommendations.append("Since you use AWS, consider AWS-specific optimizations.")

        # Based on conversation patterns
        common_topics = patterns.get('common_topics', [])
        if 'cost' in common_topics:
            recommendations.append("Based on your interest in cost optimization, you might want to explore reserved instances.")

        if recommendations:
            response += "\n\nPersonalized recommendations:\n" + "\n".join(f"• {rec}" for rec in recommendations)

        return response

    def _extract_topics(self, text: str) -> List[str]:
        """Extract topics from text"""
        # Simple keyword-based topic extraction
        topics = []
        text_lower = text.lower()

        topic_keywords = {
            'infrastructure': ['infrastructure', 'servers', 'instances', 'networking'],
            'security': ['security', 'iam', 'compliance', 'encryption'],
            'cost': ['cost', 'budget', 'pricing', 'optimization'],
            'monitoring': ['monitoring', 'logs', 'metrics', 'alerts'],
            'kubernetes': ['kubernetes', 'k8s', 'containers', 'docker']
        }

        for topic, keywords in topic_keywords.items():
            if any(keyword in text_lower for keyword in keywords):
                topics.append(topic)

        return topics

    async def _update_topic_preference(self, user_id: int, topic: str, feedback: Optional[int]):
        """Update user's topic preference"""
        preference = self.db.query(AIUserPreference)\
            .filter_by(user_id=user_id, preference_key=f"interest_{topic}")\
            .first()

        if preference:
            # Update existing preference
            current_score = preference.confidence_score
            if feedback:
                # Adjust based on feedback (1-5 scale)
                adjustment = (feedback - 3) * 0.1  # -0.2 to +0.2
                preference.confidence_score = max(0, min(1, current_score + adjustment))
            else:
                # Slight increase for interaction
                preference.confidence_score = min(1, current_score + 0.05)
        else:
            # Create new preference
            new_preference = AIUserPreference(
                user_id=user_id,
                preference_key=f"interest_{topic}",
                preference_value="high" if feedback and feedback >= 4 else "medium",
                confidence_score=0.5
            )
            self.db.add(new_preference)

        self.db.commit()

    async def _update_conversation_patterns(self, user_id: int, message: str, response: str):
        """Update conversation pattern analysis"""
        # Store for future pattern analysis
        pass

    def _simplify_technical_terms(self, text: str) -> str:
        """Simplify technical terminology"""
        simplifications = {
            'auto-scaling groups': 'automatic scaling',
            'load balancer': 'traffic distributor',
            'container orchestration': 'container management',
        }

        for term, simple in simplifications.items():
            text = text.replace(term, f"{term} ({simple})")

        return text

    def _add_advanced_details(self, text: str) -> str:
        """Add advanced technical details"""
        # Implementation for adding technical depth
        return text

    def _make_concise(self, text: str) -> str:
        """Make response more concise"""
        # Implementation for shortening response
        return text

    def _add_more_details(self, text: str) -> str:
        """Add more detailed information"""
        # Implementation for expanding response
        return text
```

### Phase 4: Frontend Integration

#### 4.1 Enhanced AI Assistant Component

```javascript
// frontend/src/pages/AIAssistant.jsx - Enhanced version
import React, { useState, useEffect, useRef } from 'react';
import { FaRobot, FaUser, FaPaperPlane, FaThumbsUp, FaThumbsDown } from 'react-icons/fa';
import { client } from '../api/client';

const AIAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Load conversation history on mount
    loadConversationHistory();
  }, []);

  const loadConversationHistory = async () => {
    try {
      const response = await client.get('/ai-assistant/conversations?limit=20');
      const historyMessages = response.data.conversations.map(conv => ({
        id: conv.id,
        type: 'user',
        content: conv.user_message,
        timestamp: new Date(conv.created_at)
      })).concat(response.data.conversations.map(conv => ({
        id: conv.id + '_response',
        type: 'ai',
        content: conv.ai_response,
        timestamp: new Date(conv.created_at),
        conversationId: conv.conversation_id,
        metadata: conv.metadata
      })));

      // Sort by timestamp
      historyMessages.sort((a, b) => a.timestamp - b.timestamp);
      setMessages(historyMessages);
    } catch (error) {
      console.error('Failed to load conversation history:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await client.post('/ai-assistant/chat', {
        message: inputMessage,
        conversation_id: conversationId
      });

      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: response.data.response,
        timestamp: new Date(),
        conversationId: response.data.conversation_id,
        suggestions: response.data.suggestions,
        metadata: response.data.metadata
      };

      setMessages(prev => [...prev, aiMessage]);
      setConversationId(response.data.conversation_id);

    } catch (error) {
      console.error('AI chat error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: 'Sorry, I\'m having trouble connecting to the AI service. Please try again later.',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (messageId, rating) => {
    const message = messages.find(m => m.id === messageId);
    if (!message || !message.conversationId) return;

    try {
      await client.post('/ai-assistant/feedback', {
        conversation_id: message.conversationId,
        rating: rating
      });

      // Update message to show feedback given
      setMessages(prev => prev.map(m =>
        m.id === messageId ? { ...m, feedbackGiven: true } : m
      ));
    } catch (error) {
      console.error('Feedback submission error:', error);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <FaRobot className="text-green-600 text-2xl" />
          <div>
            <h1 className="text-xl font-semibold text-gray-900">AI Assistant</h1>
            <p className="text-sm text-gray-600">Intelligent recommendations powered by AI</p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            {message.type === 'ai' && (
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                <FaRobot className="text-white text-sm" />
              </div>
            )}
            <div className="max-w-xs lg:max-w-md">
              <div className={`px-4 py-2 rounded-lg ${
                message.type === 'user'
                  ? 'bg-green-600 text-white'
                  : message.isError
                    ? 'bg-red-100 border border-red-300 text-red-900'
                    : 'bg-white border border-gray-200 text-gray-900'
              }`}>
                <p className="text-sm">{message.content}</p>
                <p className={`text-xs mt-1 ${
                  message.type === 'user' ? 'text-green-100' : 'text-gray-500'
                }`}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>

              {/* AI Message Actions */}
              {message.type === 'ai' && !message.feedbackGiven && (
                <div className="flex gap-2 mt-2 ml-2">
                  <button
                    onClick={() => handleFeedback(message.id, 5)}
                    className="text-green-600 hover:text-green-800 text-sm"
                  >
                    <FaThumbsUp className="inline mr-1" /> Helpful
                  </button>
                  <button
                    onClick={() => handleFeedback(message.id, 1)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    <FaThumbsDown className="inline mr-1" /> Not helpful
                  </button>
                </div>
              )}

              {/* Suggestions */}
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="mt-2 ml-2 space-y-1">
                  <p className="text-xs text-gray-600">Suggested questions:</p>
                  {message.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="block text-xs text-blue-600 hover:text-blue-800 underline"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {message.type === 'user' && (
              <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                <FaUser className="text-white text-sm" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
              <FaRobot className="text-white text-sm" />
            </div>
            <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask me about infrastructure, monitoring, or security..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaPaperPlane className="text-sm" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
```

## Performance Optimizations

### 1. Caching Strategy
- **Redis Caching**: Cache AI responses for similar queries
- **Context Caching**: Cache user context for 5 minutes
- **Response Caching**: Cache successful AI responses with TTL

### 2. Async Processing
- **Background Tasks**: Process feedback and preference updates asynchronously
- **Concurrent API Calls**: Fetch data from multiple cloud providers simultaneously
- **Streaming Responses**: Implement streaming for long AI responses

### 3. Database Optimizations
- **Indexing**: Add indexes on frequently queried fields
- **Partitioning**: Partition conversation history by user
- **Connection Pooling**: Use connection pooling for database access

### 4. AI Service Optimizations
- **Model Selection**: Use faster models for simple queries
- **Prompt Engineering**: Optimize prompts for better performance
- **Fallback Strategy**: Fallback to cached responses if AI service is down

## Deployment Considerations

### Environment Variables
```bash
# AI Service Configuration
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
AI_PROVIDER=openai
AI_MODEL=gpt-4
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=1000

# Caching
REDIS_CACHE_TTL=3600

# Database
POSTGRES_USER=ai_user
POSTGRES_PASSWORD=secure_password
POSTGRES_DB=cloud_manager_ai
```

### Scaling Considerations
1. **Horizontal Scaling**: Multiple AI service instances
2. **Load Balancing**: Distribute requests across AI providers
3. **Database Sharding**: Shard conversation data by user
4. **CDN**: Cache static AI responses

### Monitoring
1. **Response Times**: Monitor AI response latency
2. **Cache Hit Rates**: Track caching effectiveness
3. **User Satisfaction**: Monitor feedback ratings
4. **Error Rates**: Track AI service failures

This implementation provides a robust, scalable AI assistant with context awareness and personalization, significantly improving upon the basic rule-based system.