#!/bin/bash

# Cloud Manager Stack Deployment Script
# Supports Docker Compose and Kubernetes deployments

set -euo pipefail

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
DEPLOYMENT_TYPE="${1:-docker-compose}"
ENVIRONMENT="${2:-development}"
BUILD_VERSION="${BUILD_VERSION:-latest}"

# Function to print colored output
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo -e "${PURPLE}[STEP]${NC} $1"
}

print_header() {
    echo -e "${CYAN}"
    echo "==============================================="
    echo "  Cloud Manager Stack Deployment"
    echo "  Type: $1"
    echo "  Environment: $2"
    echo "  Version: ${BUILD_VERSION}"
    echo "==============================================="
    echo -e "${NC}"
}

# Function to check prerequisites
check_prerequisites() {
    print_step "Checking prerequisites..."
    
    case "${DEPLOYMENT_TYPE}" in
        "docker-compose")
            if ! command -v docker &> /dev/null; then
                print_error "Docker is not installed"
                exit 1
            fi
            
            if ! command -v docker-compose &> /dev/null; then
                print_error "Docker Compose is not installed"
                exit 1
            fi
            ;;
        "kubernetes"|"k8s")
            if ! command -v kubectl &> /dev/null; then
                print_error "kubectl is not installed"
                exit 1
            fi
            
            # Test kubectl connectivity
            if ! kubectl cluster-info &> /dev/null; then
                print_error "Cannot connect to Kubernetes cluster"
                exit 1
            fi
            ;;
        *)
            print_error "Unsupported deployment type: ${DEPLOYMENT_TYPE}"
            exit 1
            ;;
    esac
    
    print_success "Prerequisites check completed"
}

# Function to load environment variables
load_environment() {
    print_step "Loading environment configuration..."
    
    local env_file="${PROJECT_ROOT}/.env"
    if [ "${ENVIRONMENT}" != "development" ]; then
        env_file="${PROJECT_ROOT}/.env.${ENVIRONMENT}"
    fi
    
    if [ -f "${env_file}" ]; then
        print_info "Loading environment from: ${env_file}"
        set -o allexport
        source "${env_file}"
        set +o allexport
    else
        print_warning "Environment file not found: ${env_file}"
        print_info "Using system environment variables"
    fi
    
    # Validate required variables
    local required_vars=("POSTGRES_PASSWORD" "SECRET_KEY")
    for var in "${required_vars[@]}"; do
        if [ -z "${!var:-}" ]; then
            print_error "Required environment variable ${var} is not set"
            exit 1
        fi
    done
    
    print_success "Environment configuration loaded"
}

# Function to build Docker images
build_images() {
    print_step "Building Docker images..."
    
    cd "${PROJECT_ROOT}"
    
    # Build backend image
    print_info "Building backend image..."
    docker build -t "cloud-manager/backend:${BUILD_VERSION}" ./cloud_manager_back/
    docker tag "cloud-manager/backend:${BUILD_VERSION}" "cloud-manager/backend:latest"
    
    # Build frontend image
    print_info "Building frontend image..."
    docker build -t "cloud-manager/frontend:${BUILD_VERSION}" ./cloud_manager_front/
    docker tag "cloud-manager/frontend:${BUILD_VERSION}" "cloud-manager/frontend:latest"
    
    print_success "Docker images built successfully"
}

# Function to run database migrations
run_migrations() {
    print_step "Running database migrations..."
    
    case "${DEPLOYMENT_TYPE}" in
        "docker-compose")
            docker-compose exec backend alembic upgrade head
            ;;
        "kubernetes"|"k8s")
            kubectl exec -n "${ENVIRONMENT}" deployment/backend-deployment -- alembic upgrade head
            ;;
    esac
    
    print_success "Database migrations completed"
}

# Function to deploy with Docker Compose
deploy_docker_compose() {
    print_step "Deploying with Docker Compose..."
    
    cd "${PROJECT_ROOT}"
    
    local compose_file="docker-compose.yml"
    if [ "${ENVIRONMENT}" != "development" ]; then
        compose_file="docker-compose.${ENVIRONMENT}.yml"
    fi
    
    if [ ! -f "${compose_file}" ]; then
        print_error "Docker Compose file not found: ${compose_file}"
        exit 1
    fi
    
    # Pull latest images if not building locally
    if [ "${BUILD_IMAGES:-false}" != "true" ]; then
        print_info "Pulling latest images..."
        docker-compose -f "${compose_file}" pull
    fi
    
    # Deploy services
    print_info "Starting services..."
    docker-compose -f "${compose_file}" up -d
    
    # Wait for services to be healthy
    print_info "Waiting for services to be healthy..."
    sleep 30
    
    # Check service health
    print_info "Checking service health..."
    docker-compose -f "${compose_file}" ps
    
    print_success "Docker Compose deployment completed"
}

# Function to deploy to Kubernetes
deploy_kubernetes() {
    print_step "Deploying to Kubernetes..."
    
    local k8s_dir="${PROJECT_ROOT}/k8s"
    local namespace="${ENVIRONMENT}"
    
    # Create namespace if it doesn't exist
    kubectl create namespace "${namespace}" --dry-run=client -o yaml | kubectl apply -f -
    
    # Apply base configurations
    print_info "Applying base configurations..."
    kubectl apply -f "${k8s_dir}/base/" -n "${namespace}"
    
    # Apply environment-specific configurations
    local env_dir="${k8s_dir}/${ENVIRONMENT}"
    if [ -d "${env_dir}" ]; then
        print_info "Applying ${ENVIRONMENT} configurations..."
        kubectl apply -f "${env_dir}/" -n "${namespace}"
    fi
    
    # Update image versions if specified
    if [ "${BUILD_VERSION}" != "latest" ]; then
        print_info "Updating image versions to ${BUILD_VERSION}..."
        kubectl set image deployment/backend-deployment backend="cloud-manager/backend:${BUILD_VERSION}" -n "${namespace}"
        kubectl set image deployment/frontend-deployment frontend="cloud-manager/frontend:${BUILD_VERSION}" -n "${namespace}"
    fi
    
    # Wait for rollout to complete
    print_info "Waiting for deployment rollout..."
    kubectl rollout status deployment/backend-deployment -n "${namespace}" --timeout=300s
    kubectl rollout status deployment/frontend-deployment -n "${namespace}" --timeout=300s
    
    # Check pod status
    print_info "Checking pod status..."
    kubectl get pods -n "${namespace}"
    
    print_success "Kubernetes deployment completed"
}

# Function to run health checks
health_check() {
    print_step "Running health checks..."
    
    case "${DEPLOYMENT_TYPE}" in
        "docker-compose")
            # Check backend health
            local backend_url="http://localhost:8000"
            if curl -f "${backend_url}/health" &> /dev/null; then
                print_success "Backend health check passed"
            else
                print_error "Backend health check failed"
                return 1
            fi
            
            # Check frontend
            local frontend_url="http://localhost:3000"
            if curl -f "${frontend_url}" &> /dev/null; then
                print_success "Frontend health check passed"
            else
                print_error "Frontend health check failed"
                return 1
            fi
            ;;
        "kubernetes"|"k8s")
            # Check service endpoints
            local backend_ready=$(kubectl get deployment backend-deployment -n "${ENVIRONMENT}" -o jsonpath='{.status.readyReplicas}')
            local backend_desired=$(kubectl get deployment backend-deployment -n "${ENVIRONMENT}" -o jsonpath='{.status.replicas}')
            
            if [ "${backend_ready}" = "${backend_desired}" ]; then
                print_success "Backend deployment health check passed (${backend_ready}/${backend_desired})"
            else
                print_error "Backend deployment health check failed (${backend_ready}/${backend_desired})"
                return 1
            fi
            
            local frontend_ready=$(kubectl get deployment frontend-deployment -n "${ENVIRONMENT}" -o jsonpath='{.status.readyReplicas}')
            local frontend_desired=$(kubectl get deployment frontend-deployment -n "${ENVIRONMENT}" -o jsonpath='{.status.replicas}')
            
            if [ "${frontend_ready}" = "${frontend_desired}" ]; then
                print_success "Frontend deployment health check passed (${frontend_ready}/${frontend_desired})"
            else
                print_error "Frontend deployment health check failed (${frontend_ready}/${frontend_desired})"
                return 1
            fi
            ;;
    esac
    
    print_success "All health checks passed"
}

# Function to cleanup old resources
cleanup() {
    print_step "Cleaning up old resources..."
    
    case "${DEPLOYMENT_TYPE}" in
        "docker-compose")
            docker system prune -f --volumes
            ;;
        "kubernetes"|"k8s")
            # Clean up old replica sets
            kubectl delete rs -l app.kubernetes.io/name=cloud-manager -n "${ENVIRONMENT}" --cascade=orphan
            ;;
    esac
    
    print_success "Cleanup completed"
}

# Function to show deployment status
show_status() {
    print_step "Deployment Status:"
    
    case "${DEPLOYMENT_TYPE}" in
        "docker-compose")
            docker-compose ps
            echo ""
            print_info "Access URLs:"
            print_info "  Frontend: http://localhost:3000"
            print_info "  Backend: http://localhost:8000"
            print_info "  API Docs: http://localhost:8000/docs"
            print_info "  Grafana: http://localhost:3001"
            print_info "  Prometheus: http://localhost:9090"
            ;;
        "kubernetes"|"k8s")
            kubectl get all -n "${ENVIRONMENT}"
            echo ""
            print_info "Access URLs:"
            print_info "  Frontend: https://${DOMAIN_NAME:-your-domain.com}"
            print_info "  Backend API: https://${API_DOMAIN_NAME:-api.your-domain.com}"
            ;;
    esac
}

# Function to rollback deployment
rollback() {
    print_step "Rolling back deployment..."
    
    case "${DEPLOYMENT_TYPE}" in
        "docker-compose")
            print_warning "Docker Compose rollback requires manual intervention"
            print_info "Use: docker-compose down && docker-compose up -d"
            ;;
        "kubernetes"|"k8s")
            kubectl rollout undo deployment/backend-deployment -n "${ENVIRONMENT}"
            kubectl rollout undo deployment/frontend-deployment -n "${ENVIRONMENT}"
            kubectl rollout status deployment/backend-deployment -n "${ENVIRONMENT}"
            kubectl rollout status deployment/frontend-deployment -n "${ENVIRONMENT}"
            ;;
    esac
    
    print_success "Rollback completed"
}

# Main deployment function
main() {
    print_header "${DEPLOYMENT_TYPE}" "${ENVIRONMENT}"
    
    # Parse command line options
    while [[ $# -gt 2 ]]; do
        case $3 in
            --build)
                BUILD_IMAGES=true
                shift
                ;;
            --no-migrations)
                SKIP_MIGRATIONS=true
                shift
                ;;
            --rollback)
                rollback
                exit 0
                ;;
            *)
                print_error "Unknown option: $3"
                exit 1
                ;;
        esac
    done
    
    # Execute deployment steps
    check_prerequisites
    load_environment
    
    if [ "${BUILD_IMAGES:-false}" = "true" ]; then
        build_images
    fi
    
    case "${DEPLOYMENT_TYPE}" in
        "docker-compose")
            deploy_docker_compose
            ;;
        "kubernetes"|"k8s")
            deploy_kubernetes
            ;;
    esac
    
    if [ "${SKIP_MIGRATIONS:-false}" != "true" ]; then
        sleep 30  # Wait for services to be ready
        run_migrations
    fi
    
    health_check
    cleanup
    show_status
    
    print_success "Deployment completed successfully!"
}

# Show usage information
usage() {
    echo "Usage: $0 <deployment-type> <environment> [options]"
    echo ""
    echo "Deployment Types:"
    echo "  docker-compose    - Deploy using Docker Compose"
    echo "  kubernetes|k8s    - Deploy to Kubernetes cluster"
    echo ""
    echo "Environments:"
    echo "  development       - Local development environment"
    echo "  staging           - Staging environment"
    echo "  production        - Production environment"
    echo ""
    echo "Options:"
    echo "  --build           - Build Docker images before deployment"
    echo "  --no-migrations   - Skip database migrations"
    echo "  --rollback        - Rollback to previous deployment"
    echo ""
    echo "Examples:"
    echo "  $0 docker-compose development --build"
    echo "  $0 kubernetes staging"
    echo "  $0 k8s production --no-migrations"
    echo "  $0 kubernetes production --rollback"
    echo ""
    echo "Environment Variables:"
    echo "  BUILD_VERSION     - Docker image version tag (default: latest)"
}

# Parse command line arguments
case "${1:-}" in
    -h|--help)
        usage
        exit 0
        ;;
    docker-compose|kubernetes|k8s)
        main "$@"
        ;;
    *)
        print_error "Invalid or missing deployment type"
        usage
        exit 1
        ;;
esac