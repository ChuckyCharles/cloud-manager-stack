# Cloud Manager Stack - Deployment Guide

This comprehensive guide will help you deploy the Cloud Manager Stack using Jenkins CI/CD with Docker and Kubernetes support.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Jenkins Setup](#jenkins-setup)
4. [Environment Configuration](#environment-configuration)
5. [Deployment Options](#deployment-options)
6. [Monitoring & Observability](#monitoring--observability)
7. [Security Considerations](#security-considerations)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- **Docker** (>= 20.10)
- **Docker Compose** (>= 2.0)
- **Jenkins** (>= 2.400)
- **kubectl** (>= 1.24) - for Kubernetes deployments
- **Git** (>= 2.30)

### Optional but Recommended

- **Helm** (>= 3.8) - for advanced Kubernetes deployments
- **Terraform** - for infrastructure provisioning
- **AWS CLI** - for AWS integrations

## Quick Start

### 1. Clone and Setup

```bash
git clone https://gitlab.com/cloudchuck/cloud_manager_stack.git
cd cloud_manager_stack

# Copy environment template
cp .env.template .env

# Edit environment variables
nano .env
```

### 2. Local Development Deployment

```bash
# Build and deploy with Docker Compose
./scripts/deploy.sh docker-compose development --build

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# Grafana: http://localhost:3001
```

### 3. Production Kubernetes Deployment

```bash
# Deploy to Kubernetes
./scripts/deploy.sh kubernetes production

# Check deployment status
kubectl get all -n production
```

## Jenkins Setup

### 1. Install Required Plugins

Install these Jenkins plugins:

- Docker Pipeline
- Kubernetes
- Blue Ocean
- Slack Notification
- Email Extension
- HTML Publisher
- Cobertura
- Pipeline Stage View

### 2. Configure Global Tools

**Jenkins > Manage Jenkins > Global Tool Configuration**

- **Docker**: Add Docker installation
- **kubectl**: Add kubectl installation
- **Node.js**: Add Node.js 20.x installation

### 3. Setup Credentials

Use the provided script to set up all required credentials:

```bash
# Set your Jenkins API token
export JENKINS_API_TOKEN="your-api-token-here"
export JENKINS_URL="http://your-jenkins-server:8080"

# Run the credential setup script
./scripts/setup-jenkins-credentials.sh
```

**Required Credentials:**
- `docker-registry-credentials` - Docker registry access
- `postgres-test-password` - Database password
- `app-secret-key` - Application secret key
- `aws-credentials` - AWS access keys
- `slack-webhook-url` - Slack notifications
- `kubeconfig-staging` - Staging Kubernetes config
- `kubeconfig-production` - Production Kubernetes config

### 4. Create Pipeline Jobs

1. **New Item > Pipeline**
2. **Pipeline from SCM > Git**
3. **Repository URL**: `https://gitlab.com/cloudchuck/cloud_manager_stack.git`
4. **Script Path**: `Jenkinsfile`

## Environment Configuration

### Environment Variables

Create environment files for each deployment target:

- `.env` - Development (default)
- `.env.staging` - Staging environment
- `.env.production` - Production environment

### Key Configuration Areas

#### Database Configuration
```bash
POSTGRES_DB=cloud_manager_db
POSTGRES_USER=cloud_manager_user
POSTGRES_PASSWORD=your-secure-password
DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@localhost:5432/${POSTGRES_DB}
```

#### Application Security
```bash
SECRET_KEY=your-super-secret-key-change-this-in-production
DEBUG=false
LOG_LEVEL=INFO
CORS_ORIGINS=https://your-domain.com
```

#### AWS Integration
```bash
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_DEFAULT_REGION=us-east-1
AWS_S3_BUCKET=your-s3-bucket
```

#### Monitoring & Notifications
```bash
GRAFANA_PASSWORD=secure-grafana-password
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK
EMAIL_RECIPIENTS=devops@yourcompany.com
```

## Deployment Options

### Docker Compose Deployment

**Development Environment:**
```bash
./scripts/deploy.sh docker-compose development --build
```

**Staging Environment:**
```bash
./scripts/deploy.sh docker-compose staging
```

**Services Included:**
- Backend (FastAPI)
- Frontend (React + Nginx)
- PostgreSQL Database
- Redis Cache
- Prometheus Monitoring
- Grafana Dashboards
- Elasticsearch + Kibana (Logging)

### Kubernetes Deployment

**Staging Environment:**
```bash
./scripts/deploy.sh kubernetes staging
```

**Production Environment:**
```bash
./scripts/deploy.sh kubernetes production
```

**Features:**
- Auto-scaling (HPA)
- Rolling deployments
- Health checks
- Resource limits
- Security contexts
- Ingress with TLS
- Persistent volumes

### Deployment Options

| Option | Description |
|--------|-------------|
| `--build` | Build Docker images locally |
| `--no-migrations` | Skip database migrations |
| `--rollback` | Rollback to previous deployment |

### Examples

```bash
# Build and deploy to staging
./scripts/deploy.sh kubernetes staging --build

# Deploy to production without migrations
./scripts/deploy.sh kubernetes production --no-migrations

# Rollback production deployment
./scripts/deploy.sh kubernetes production --rollback
```

## Monitoring & Observability

### Metrics Collection

**Prometheus Metrics:**
- Application performance metrics
- Infrastructure metrics
- Custom business metrics
- Container resource usage

**Grafana Dashboards:**
- Application Overview
- Infrastructure Monitoring
- Database Performance
- API Response Times

### Log Management

**Elasticsearch + Kibana:**
- Centralized log aggregation
- Real-time log analysis
- Error tracking and alerting
- Performance monitoring

### Health Checks

**Application Health:**
```bash
# Backend health check
curl -f http://localhost:8000/health

# Frontend health check
curl -f http://localhost:3000/health
```

**Kubernetes Health:**
```bash
# Check pod health
kubectl get pods -n production

# Check deployment status
kubectl rollout status deployment/backend-deployment -n production
```

### Alerting

**Alert Channels:**
- Slack notifications
- Email alerts
- PagerDuty integration (optional)

**Alert Conditions:**
- Application downtime
- High error rates
- Resource exhaustion
- Database connection issues

## Security Considerations

### Secrets Management

**Never commit secrets to version control!**

Use one of these approaches:

1. **Kubernetes Secrets**
   ```bash
   kubectl create secret generic cloud-manager-secrets \
     --from-literal=postgres-password=your-password \
     --from-literal=secret-key=your-secret-key
   ```

2. **External Secret Management**
   - HashiCorp Vault
   - AWS Secrets Manager
   - Azure Key Vault

### Network Security

**Docker Compose:**
- All services run in isolated network
- Only necessary ports exposed

**Kubernetes:**
- Network policies implemented
- Ingress with TLS termination
- Service mesh ready (Istio compatible)

### Container Security

- Non-root containers
- Read-only file systems
- Security scanning with Trivy
- Minimal base images
- Regular security updates

## Troubleshooting

### Common Issues

#### Jenkins Pipeline Failures

1. **Docker Build Fails**
   ```bash
   # Check Docker daemon status
   systemctl status docker
   
   # Clean Docker cache
   docker system prune -a
   ```

2. **Kubernetes Connection Issues**
   ```bash
   # Test kubectl connectivity
   kubectl cluster-info
   
   # Check credentials
   kubectl config current-context
   ```

3. **Database Migration Errors**
   ```bash
   # Check database connectivity
   docker-compose exec backend alembic current
   
   # Reset migrations (development only)
   docker-compose exec backend alembic downgrade base
   docker-compose exec backend alembic upgrade head
   ```

#### Application Issues

1. **Backend API Not Responding**
   ```bash
   # Check backend logs
   docker-compose logs backend
   
   # Or for Kubernetes
   kubectl logs deployment/backend-deployment -n production
   ```

2. **Database Connection Issues**
   ```bash
   # Check PostgreSQL status
   docker-compose logs postgres
   
   # Test database connectivity
   docker-compose exec postgres pg_isready
   ```

3. **Frontend Build Failures**
   ```bash
   # Check Node.js version
   node --version
   
   # Clear npm cache
   npm cache clean --force
   
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   ```

### Debugging Commands

**Docker Compose:**
```bash
# View all service logs
docker-compose logs -f

# Check service health
docker-compose ps

# Access backend shell
docker-compose exec backend bash
```

**Kubernetes:**
```bash
# View pod logs
kubectl logs -f deployment/backend-deployment -n production

# Check pod status
kubectl describe pod <pod-name> -n production

# Access pod shell
kubectl exec -it deployment/backend-deployment -n production -- bash
```

### Performance Tuning

**Database Optimization:**
- Connection pooling
- Query optimization
- Index tuning
- Regular maintenance

**Application Performance:**
- Redis caching
- CDN integration
- Image optimization
- Code splitting

**Infrastructure Scaling:**
- Horizontal pod autoscaling
- Vertical pod autoscaling
- Node autoscaling
- Load balancing

## Support and Contributing

### Getting Help

1. **Documentation**: Check this guide first
2. **Issues**: Create GitHub/GitLab issues for bugs
3. **Discussions**: Use project discussions for questions
4. **Slack**: Join the project Slack channel

### Contributing

1. Fork the repository
2. Create a feature branch
3. Test your changes
4. Submit a pull request

### Monitoring Production

**Daily Checks:**
- Review Grafana dashboards
- Check error rates
- Monitor resource usage
- Verify backup status

**Weekly Reviews:**
- Security scan reports
- Performance metrics
- Capacity planning
- Cost optimization

---

## Appendix

### Useful Commands

```bash
# Quick deployment commands
alias deploy-dev='./scripts/deploy.sh docker-compose development --build'
alias deploy-staging='./scripts/deploy.sh kubernetes staging'
alias deploy-prod='./scripts/deploy.sh kubernetes production'

# Monitoring commands
alias logs-backend='kubectl logs -f deployment/backend-deployment -n production'
alias status-all='kubectl get all -n production'
alias health-check='curl -f http://localhost:8000/health'
```

### Configuration Templates

See the `k8s/` directory for complete Kubernetes manifests and the `docker-compose.yml` files for container orchestration examples.

---

For additional support, please refer to the project documentation or contact the development team.