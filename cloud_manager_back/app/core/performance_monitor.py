from typing import Dict, List, Optional
import time
import logging
from redis import Redis
import json
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


class PerformanceMonitor:
    def __init__(self, redis_client: Redis):
        self.redis = redis_client
        self.metrics_key = "ai_performance_metrics"
        self.alerts_key = "ai_performance_alerts"

    async def record_request(self, request_data: Dict):
        """Record comprehensive metrics for each AI request"""

        request_id = request_data.get('request_id', f"req_{int(time.time() * 1000)}")

        metrics = {
            'request_id': request_id,
            'timestamp': time.time(),
            'provider': request_data.get('provider', 'unknown'),
            'model': request_data.get('model', 'unknown'),
            'query_length': len(request_data.get('query', '')),
            'context_size': request_data.get('context_size', 0),
            'start_time': time.time(),
            'status': 'processing',
            'user_id': request_data.get('user_id'),
            'conversation_id': request_data.get('conversation_id')
        }

        # Store in Redis with expiration (24 hours)
        self.redis.setex(f"ai_request:{request_id}", 86400, json.dumps(metrics))

        # Add to metrics list
        self.redis.lpush(self.metrics_key, json.dumps(metrics))
        self.redis.ltrim(self.metrics_key, 0, 999)  # Keep last 1000 requests

        return request_id

    async def record_response(self, request_id: str, response_data: Dict):
        """Record response metrics"""

        request_key = f"ai_request:{request_id}"
        request_json = self.redis.get(request_key)

        if not request_json:
            return

        try:
            metrics = json.loads(request_json)
            start_time = metrics.get('start_time', time.time())

            # Update metrics
            metrics.update({
                'end_time': time.time(),
                'response_time': time.time() - start_time,
                'response_length': len(response_data.get('response', '')),
                'tokens_used': response_data.get('tokens_used', 0),
                'cost': response_data.get('cost', 0),
                'status': 'completed',
                'cached': response_data.get('cached', False)
            })

            # Store updated metrics
            self.redis.setex(request_key, 86400, json.dumps(metrics))

            # Check for performance alerts
            await self._check_performance_alerts(metrics)

        except Exception as e:
            logger.error(f"Error recording response metrics: {e}")

    async def _check_performance_alerts(self, metrics: Dict):
        """Check for performance issues and create alerts"""

        alerts = []

        # Response time alerts
        if metrics['response_time'] > 10.0:  # 10 seconds
            alerts.append({
                'type': 'slow_response',
                'request_id': metrics.get('request_id'),
                'response_time': metrics['response_time'],
                'provider': metrics['provider'],
                'timestamp': time.time()
            })

        # Cost alerts
        if metrics.get('cost', 0) > 0.10:  # $0.10 per request
            alerts.append({
                'type': 'high_cost',
                'request_id': metrics.get('request_id'),
                'cost': metrics['cost'],
                'provider': metrics['provider'],
                'timestamp': time.time()
            })

        # Error rate alerts (would need to track errors separately)
        if metrics.get('status') == 'error':
            alerts.append({
                'type': 'request_error',
                'request_id': metrics.get('request_id'),
                'provider': metrics['provider'],
                'timestamp': time.time()
            })

        # Store alerts
        for alert in alerts:
            self.redis.lpush(self.alerts_key, json.dumps(alert))
            logger.warning(f"Performance alert: {alert['type']} - {alert}")

        # Keep only recent alerts
        self.redis.ltrim(self.alerts_key, 0, 99)

    def get_performance_stats(self, hours: int = 24) -> Dict:
        """Get comprehensive performance statistics"""

        cutoff_time = time.time() - (hours * 3600)

        # Get all recent metrics
        metrics_data = self.redis.lrange(self.metrics_key, 0, -1)
        recent_metrics = []

        for metric_json in metrics_data:
            try:
                metric = json.loads(metric_json)
                if metric.get('timestamp', 0) > cutoff_time:
                    recent_metrics.append(metric)
            except:
                continue

        if not recent_metrics:
            return {}

        completed_requests = [m for m in recent_metrics if m.get('status') == 'completed']

        stats = {
            'time_range_hours': hours,
            'total_requests': len(recent_metrics),
            'completed_requests': len(completed_requests),
            'avg_response_time': 0,
            'p95_response_time': 0,
            'total_cost': 0,
            'avg_cost_per_request': 0,
            'cache_hit_rate': 0,
            'provider_breakdown': {},
            'error_rate': 0
        }

        if completed_requests:
            response_times = [m['response_time'] for m in completed_requests]
            stats['avg_response_time'] = sum(response_times) / len(response_times)
            stats['p95_response_time'] = sorted(response_times)[int(len(response_times) * 0.95)]
            stats['total_cost'] = sum(m.get('cost', 0) for m in completed_requests)
            stats['avg_cost_per_request'] = stats['total_cost'] / len(completed_requests)
            stats['cache_hit_rate'] = sum(1 for m in completed_requests if m.get('cached', False)) / len(completed_requests)

        # Provider breakdown
        provider_stats = {}
        for request in completed_requests:
            provider = request.get('provider', 'unknown')
            if provider not in provider_stats:
                provider_stats[provider] = {
                    'count': 0,
                    'total_response_time': 0,
                    'total_cost': 0
                }

            provider_stats[provider]['count'] += 1
            provider_stats[provider]['total_response_time'] += request['response_time']
            provider_stats[provider]['total_cost'] += request.get('cost', 0)

        # Calculate averages
        for stats_dict in provider_stats.values():
            if stats_dict['count'] > 0:
                stats_dict['avg_response_time'] = stats_dict['total_response_time'] / stats_dict['count']
                stats_dict['avg_cost'] = stats_dict['total_cost'] / stats_dict['count']

        stats['provider_breakdown'] = provider_stats

        # Error rate
        error_count = sum(1 for m in recent_metrics if m.get('status') == 'error')
        stats['error_rate'] = error_count / len(recent_metrics) if recent_metrics else 0

        return stats

    def get_recent_alerts(self, limit: int = 10) -> List[Dict]:
        """Get recent performance alerts"""

        alerts_data = self.redis.lrange(self.alerts_key, 0, limit - 1)
        alerts = []

        for alert_json in alerts_data:
            try:
                alert = json.loads(alert_json)
                alerts.append(alert)
            except:
                continue

        return alerts

    def get_health_status(self) -> Dict:
        """Get overall system health status"""

        stats = self.get_performance_stats(hours=1)  # Last hour

        health = {
            'status': 'healthy',
            'issues': [],
            'metrics': stats
        }

        # Check for issues
        if stats.get('avg_response_time', 0) > 5.0:
            health['issues'].append('High average response time')
            health['status'] = 'warning'

        if stats.get('error_rate', 0) > 0.1:  # 10% error rate
            health['issues'].append('High error rate')
            health['status'] = 'error'

        if stats.get('p95_response_time', 0) > 15.0:
            health['issues'].append('High P95 response time')
            health['status'] = 'warning'

        return health


# Global monitor instance
performance_monitor = None

def get_performance_monitor(settings) -> PerformanceMonitor:
    """Get or create performance monitor singleton"""
    global performance_monitor
    if performance_monitor is None:
        redis_client = Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            password=settings.REDIS_PASSWORD,
            decode_responses=True
        )
        performance_monitor = PerformanceMonitor(redis_client)
    return performance_monitor