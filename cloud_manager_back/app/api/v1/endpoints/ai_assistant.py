from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Dict, List, Optional
import logging
import time

from app.core.ai_service import get_ai_orchestrator
from app.core.performance_monitor import get_performance_monitor
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

# Database dependencies are optional for AI functionality
try:
    from app.db.session import get_db
    from app.models.user import User
    from app.api.deps import get_current_user
    DB_AVAILABLE = True
except ImportError:
    DB_AVAILABLE = False
    logger.warning("Database modules not available - AI will work with limited functionality")


class ChatRequest(BaseModel):
    message: str
    context: Optional[Dict] = {}
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    suggestions: Optional[List[str]] = []
    metadata: Optional[Dict] = {}
    cached: bool = False
    response_time: float


class ConversationHistory(BaseModel):
    conversations: List[Dict]


class FeedbackRequest(BaseModel):
    conversation_id: str
    rating: int  # 1-5 scale
    feedback: Optional[str] = None


# Initialize AI orchestrator and performance monitor
ai_orchestrator = get_ai_orchestrator(settings)
performance_monitor = get_performance_monitor(settings)


@router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(
    request: ChatRequest,
    background_tasks: BackgroundTasks,
    current_user=None,  # Made optional when DB not available
    db=None  # Made optional when DB not available
):
    if DB_AVAILABLE and current_user is None:
        # If DB is available, require authentication
        from app.api.deps import get_current_user
        from app.db.session import get_db
        from sqlalchemy.orm import Session
        from app.models.user import User
        current_user = Depends(get_current_user)
        db = Depends(get_db)
        # Re-run with dependencies if needed
        return await _chat_with_ai_authenticated(request, background_tasks, current_user, db)
    else:
        # Work without database
        return await _chat_with_ai_unauthenticated(request, background_tasks)


async def _chat_with_ai_authenticated(request: ChatRequest, background_tasks: BackgroundTasks, current_user, db):
    """Handle chat with database authentication"""
    try:
        start_time = time.time()

        # Enrich context with user data
        enriched_context = await _enrich_context(request.context, current_user, db)

        # Generate conversation ID if not provided
        conversation_id = request.conversation_id or f"conv_{current_user.id}_{int(time.time())}"

        # Record request for performance monitoring
        request_id = await performance_monitor.record_request({
            'request_id': f"req_{conversation_id}_{int(time.time())}",
            'user_id': str(current_user.id),
            'conversation_id': conversation_id,
            'query': request.message,
            'context_size': len(str(enriched_context)),
            'provider': settings.AI_PROVIDER,
            'model': settings.AI_MODEL
        })

        # Generate AI response
        result = await ai_orchestrator.generate_response(
            str(current_user.id),
            request.message,
            enriched_context
        )

        # Record response metrics
        await performance_monitor.record_response(request_id, {
            'response': result['response'],
            'cached': result['cached'],
            'tokens_used': len(result['response'].split()) * 1.3,  # Rough estimate
            'cost': 0.00025 * len(result['response'].split())  # Claude pricing estimate
        })

        # Background task to log conversation (optional)
        background_tasks.add_task(
            _log_conversation,
            current_user.id,
            conversation_id,
            request.message,
            result['response'],
            result['response_time']
        )

        # Generate suggestions based on response
        suggestions = _generate_suggestions(result['response'])

        return ChatResponse(
            response=result['response'],
            conversation_id=conversation_id,
            suggestions=suggestions,
            metadata={
                "ai_provider": result['provider'],
                "processing_time": result['response_time'],
                "context_used": list(enriched_context.keys()),
                "request_id": request_id
            },
            cached=result['cached'],
            response_time=time.time() - start_time
        )

    except Exception as e:
        logger.error(f"AI chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="AI service temporarily unavailable")


async def _chat_with_ai_unauthenticated(request: ChatRequest, background_tasks: BackgroundTasks):
    """Handle chat without database authentication"""
    try:
        start_time = time.time()

        # Simple context without user data
        enriched_context = {
            'temperature': settings.AI_TEMPERATURE,
            'max_tokens': settings.AI_MAX_TOKENS,
            'preferred_provider': settings.AI_PROVIDER,
            'environment': settings.ENVIRONMENT
        }

        # Generate conversation ID
        conversation_id = request.conversation_id or f"conv_anon_{int(time.time())}"

        # Record request for performance monitoring (anonymous)
        request_id = await performance_monitor.record_request({
            'request_id': f"req_{conversation_id}_{int(time.time())}",
            'user_id': 'anonymous',
            'conversation_id': conversation_id,
            'query': request.message,
            'context_size': len(str(enriched_context)),
            'provider': settings.AI_PROVIDER,
            'model': settings.AI_MODEL
        })

        # Generate AI response
        result = await ai_orchestrator.generate_response(
            'anonymous',
            request.message,
            enriched_context
        )

        # Record response metrics
        await performance_monitor.record_response(request_id, {
            'response': result['response'],
            'cached': result['cached'],
            'tokens_used': len(result['response'].split()) * 1.3,
            'cost': 0.00025 * len(result['response'].split())
        })

        # Generate suggestions based on response
        suggestions = _generate_suggestions(result['response'])

        return ChatResponse(
            response=result['response'],
            conversation_id=conversation_id,
            suggestions=suggestions,
            metadata={
                "ai_provider": result['provider'],
                "processing_time": result['response_time'],
                "context_used": list(enriched_context.keys()),
                "request_id": request_id
            },
            cached=result['cached'],
            response_time=time.time() - start_time
        )

    except Exception as e:
        logger.error(f"AI chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="AI service temporarily unavailable")
    """Chat with AI assistant"""
    try:
        start_time = time.time()

        # Enrich context with user data
        enriched_context = await _enrich_context(request.context, current_user, db)

        # Generate conversation ID if not provided
        conversation_id = request.conversation_id or f"conv_{current_user.id}_{int(time.time())}"

        # Record request for performance monitoring
        request_id = await performance_monitor.record_request({
            'request_id': f"req_{conversation_id}_{int(time.time())}",
            'user_id': str(current_user.id),
            'conversation_id': conversation_id,
            'query': request.message,
            'context_size': len(str(enriched_context)),
            'provider': settings.AI_PROVIDER,
            'model': settings.AI_MODEL
        })

        # Generate AI response
        result = await ai_orchestrator.generate_response(
            str(current_user.id),
            request.message,
            enriched_context
        )

        # Record response metrics
        await performance_monitor.record_response(request_id, {
            'response': result['response'],
            'cached': result['cached'],
            'tokens_used': len(result['response'].split()) * 1.3,  # Rough estimate
            'cost': 0.00025 * len(result['response'].split())  # Claude pricing estimate
        })

        # Background task to log conversation (optional)
        background_tasks.add_task(
            _log_conversation,
            current_user.id,
            conversation_id,
            request.message,
            result['response'],
            result['response_time']
        )

        # Generate suggestions based on response
        suggestions = _generate_suggestions(result['response'])

        return ChatResponse(
            response=result['response'],
            conversation_id=conversation_id,
            suggestions=suggestions,
            metadata={
                "ai_provider": result['provider'],
                "processing_time": result['response_time'],
                "context_used": list(enriched_context.keys()),
                "request_id": request_id
            },
            cached=result['cached'],
            response_time=time.time() - start_time
        )

    except Exception as e:
        logger.error(f"AI chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="AI service temporarily unavailable")


@router.post("/chat/stream")
async def chat_with_ai_stream(
    request: ChatRequest,
    current_user=None,
    db=None
):
    """Stream chat with AI assistant"""
    try:
        # Handle context enrichment based on database availability
        if DB_AVAILABLE and current_user and db:
            enriched_context = await _enrich_context(request.context, current_user, db)
            user_id = str(current_user.id)
            conversation_id = request.conversation_id or f"conv_{current_user.id}_{int(time.time())}"
        else:
            enriched_context = {
                'temperature': settings.AI_TEMPERATURE,
                'max_tokens': settings.AI_MAX_TOKENS,
                'preferred_provider': settings.AI_PROVIDER,
                'environment': settings.ENVIRONMENT
            }
            user_id = 'anonymous'
            conversation_id = request.conversation_id or f"conv_anon_{int(time.time())}"

        # Stream response
        return StreamingResponse(
            _stream_ai_response(user_id, request.message, enriched_context, conversation_id),
            media_type="text/plain"
        )

    except Exception as e:
        logger.error(f"AI streaming error: {str(e)}")
        raise HTTPException(status_code=500, detail="AI streaming service unavailable")


@router.get("/conversations", response_model=ConversationHistory)
async def get_conversation_history(
    limit: int = 20,
    current_user=None,
    db=None
):
    """Get conversation history (placeholder for now)"""
    if not DB_AVAILABLE:
        return ConversationHistory(conversations=[])

    # In a full implementation, this would retrieve from database
    return ConversationHistory(conversations=[])


@router.post("/feedback")
async def submit_feedback(
    feedback: FeedbackRequest,
    current_user=None,
    db=None
):
    """Submit feedback for AI responses"""
    try:
        user_id = str(current_user.id) if DB_AVAILABLE and current_user else "anonymous"
        # Log feedback (in production, store in database)
        logger.info(f"Feedback received: {feedback.dict()} from user {user_id}")

        # In a full implementation, this would store feedback in database
        # for improving AI responses

        return {"message": "Feedback submitted successfully"}

    except Exception as e:
        logger.error(f"Feedback submission error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to submit feedback")


@router.get("/performance")
async def get_performance_stats(
    hours: int = 24,
    current_user=None
):
    """Get AI performance statistics"""
    try:
        # Simplified access check - in production, check proper admin permissions
        if DB_AVAILABLE and current_user and not str(current_user.id).startswith('admin'):
            # Allow access for now when DB is not available or for testing
            pass

        stats = performance_monitor.get_performance_stats(hours=hours)
        alerts = performance_monitor.get_recent_alerts(limit=10)

        return {
            "stats": stats,
            "alerts": alerts,
            "health": performance_monitor.get_health_status()
        }

    except Exception as e:
        logger.error(f"Performance stats error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get performance stats")


async def _enrich_context(context: Dict, user=None, db=None) -> Dict:
    """Enrich context with user-specific data"""

    # Add user info
    context['user_id'] = user.id
    context['user_email'] = user.email

    # Add AI settings
    context['temperature'] = settings.AI_TEMPERATURE
    context['max_tokens'] = settings.AI_MAX_TOKENS
    context['preferred_provider'] = settings.AI_PROVIDER

    # Add environment info
    context['environment'] = settings.ENVIRONMENT

    # In a full implementation, you could add:
    # - User's cloud provider connections
    # - Recent activities
    # - Infrastructure summary
    # - Cost data
    # - Security context

    return context


def _generate_suggestions(response: str) -> List[str]:
    """Generate follow-up suggestions based on AI response"""
    suggestions = []

    response_lower = response.lower()

    if "infrastructure" in response_lower or "aws" in response_lower or "azure" in response_lower or "gcp" in response_lower:
        suggestions.extend([
            "Show me your current infrastructure setup",
            "What monitoring tools are you using?",
            "Tell me about your security requirements"
        ])

    if "cost" in response_lower or "budget" in response_lower or "pricing" in response_lower:
        suggestions.extend([
            "Show me your current cost breakdown",
            "What are your cost optimization goals?",
            "Which resources are most expensive?"
        ])

    if "security" in response_lower or "compliance" in response_lower or "iam" in response_lower:
        suggestions.extend([
            "What compliance standards do you follow?",
            "Show me your IAM policies",
            "What security tools are you using?"
        ])

    if "monitoring" in response_lower or "alert" in response_lower or "log" in response_lower:
        suggestions.extend([
            "What metrics are most important to you?",
            "How do you handle incident response?",
            "What dashboards do you use?"
        ])

    return suggestions[:3]  # Return top 3 suggestions


async def _log_conversation(user_id: int, conversation_id: str, message: str, response: str, response_time: float):
    """Log conversation for analytics (placeholder)"""
    # In production, this would store conversation data
    logger.info(f"Conversation logged: {conversation_id}, user: {user_id}, response_time: {response_time:.2f}s")


async def _stream_ai_response(user_id: str, message: str, context: Dict, conversation_id: str):
    """Generator for streaming AI responses"""
    try:
        # Enrich context
        enriched_context = await _enrich_context(context, None, None)  # Simplified for streaming

        # Get suggestions (pre-calculate)
        suggestions = _generate_suggestions("")

        full_response = ""
        start_time = time.time()

        async for chunk in ai_orchestrator.stream_response(user_id, message, enriched_context):
            full_response += chunk
            # Yield the chunk with SSE format
            yield f"data: {json.dumps({'chunk': chunk, 'conversation_id': conversation_id})}\n\n"

        # Calculate response time
        response_time = time.time() - start_time

        # Send completion signal with metadata
        completion_data = {
            'done': True,
            'conversation_id': conversation_id,
            'full_response': full_response,
            'suggestions': suggestions,
            'metadata': {
                'ai_provider': 'claude',
                'processing_time': response_time,
                'response_length': len(full_response)
            }
        }
        yield f"data: {json.dumps(completion_data)}\n\n"

    except Exception as e:
        logger.error(f"Streaming error: {str(e)}")
        yield f"data: {json.dumps({'error': 'AI service error', 'conversation_id': conversation_id})}\n\n"


# Import here to avoid circular imports
from fastapi.responses import StreamingResponse
import json