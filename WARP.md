# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a Multi/Hybrid Cloud Management Platform that provides a unified dashboard for managing resources across multiple cloud providers (AWS, Azure, GCP), private clouds (VMware, OpenStack), Kubernetes clusters, and on-premise infrastructure. The project consists of a FastAPI backend and React frontend with comprehensive cloud resource management capabilities.

## Architecture

### High-Level Structure
- **Backend (`cloud_manager_back/`)**: FastAPI-based REST API with multi-cloud integrations
- **Frontend (`cloud_manager_front/`)**: React + Vite + TailwindCSS single-page application
- **Database**: PostgreSQL (production) or SQLite (development) with Alembic migrations
- **Caching**: Redis for session management and API caching
- **Authentication**: JWT-based with refresh tokens
- **Cloud Integrations**: Native SDKs for AWS (boto3), Azure, GCP, and Kubernetes

### Backend Architecture (`cloud_manager_back/`)
```
app/
├── api/v1/endpoints/          # API route handlers for each cloud provider
├── core/                      # Core business logic and integrations
│   ├── aws.py                # AWS SDK integration
│   ├── kubernetes.py         # Kubernetes client
│   ├── openstack.py          # OpenStack integration
│   ├── vmware.py             # VMware vSphere integration
│   └── config.py             # Centralized configuration management
├── models/                    # SQLAlchemy database models
├── schemas/                   # Pydantic models for API serialization
└── main.py                   # FastAPI application entry point
```

### Frontend Architecture (`cloud_manager_front/`)
```
src/
├── components/               # Reusable UI components
├── pages/                   # Route-based page components
│   ├── Infrastructure/      # Cloud provider specific pages
│   ├── Resources/          # Resource management (templates, inventory, costs)
│   └── Security/           # IAM and security management
├── context/AuthContext.jsx  # Global authentication state
├── api/client.ts           # Centralized API client configuration
└── App.jsx                 # Main routing configuration
```

### Key Integration Points
- **Multi-Cloud Resource Management**: Unified interface across AWS EC2/S3, Azure VMs, GCP Compute
- **Kubernetes Integration**: Direct cluster management via kubernetes Python client
- **Cost Management**: Centralized billing and cost tracking across providers
- **Infrastructure as Code**: Template-based resource provisioning
- **Security & IAM**: Cross-cloud identity and access management

## Common Development Commands

### Backend Development
```bash
# Navigate to backend directory
cd cloud_manager_back/

# Set up Python virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt

# Set up environment configuration
cp env.example .env
# Edit .env with your specific configuration

# Database migrations
alembic upgrade head
alembic revision --autogenerate -m "description"  # Create new migration

# Run development server
uvicorn app.main:app --reload
# Server runs on http://localhost:8000

# Run tests
pytest --maxfail=1 --disable-warnings -q

# API Documentation (when server is running)
# Swagger UI: http://localhost:8000/api/v1/docs
# ReDoc: http://localhost:8000/api/v1/redoc
```

### Frontend Development
```bash
# Navigate to frontend directory
cd cloud_manager_front/

# Install dependencies
npm install
# or
npm ci  # For production/CI environments

# Run development server
npm run dev
# Server runs on http://localhost:3000

# Build for production
npm run build

# Preview production build
npm run preview
```

### Docker Development
```bash
# Build and run backend container
cd cloud_manager_back/
docker build -t cloud-manager-backend .
docker run -p 8000:8000 cloud-manager-backend

# Build and run frontend container
cd cloud_manager_front/
docker build -t cloud-manager-frontend .
docker run -p 80:80 cloud-manager-frontend
```

### Database Operations
```bash
cd cloud_manager_back/

# Create new migration after model changes
alembic revision --autogenerate -m "Add new table/column"

# Apply migrations
alembic upgrade head

# Rollback migrations
alembic downgrade -1  # Go back one revision
alembic downgrade base  # Reset to initial state

# View migration history
alembic history --verbose
```

### Testing Single Components
```bash
# Backend: Run specific test files
pytest tests/test_specific_module.py -v

# Backend: Test specific cloud integration
pytest tests/test_aws_integration.py::test_ec2_instances -v

# Frontend: No specific test runner configured yet
# Consider adding: npm run test
```

## Environment Configuration

### Critical Environment Variables
- **Security**: `SECRET_KEY`, `ALGORITHM`, token expiration settings
- **Database**: PostgreSQL connection parameters or `DATABASE_URL`
- **Cloud Credentials**: AWS keys, Azure client info, GCP project settings
- **Redis**: Cache configuration for session management
- **CORS**: Frontend origin configuration

### Development vs Production
- Development uses SQLite by default, production requires PostgreSQL
- Debug mode controls API documentation exposure
- CORS origins must be properly configured for frontend integration
- Rate limiting and security middleware enabled in production

## Cloud Provider Integrations

### AWS Integration (`core/aws.py`)
- EC2 instance management and monitoring
- S3 bucket operations
- CloudWatch metrics collection
- IAM resource management

### Kubernetes Integration (`core/kubernetes.py`)
- Cluster connection and management
- Workload deployment and monitoring
- Service and ingress configuration
- Resource inventory and health checks

### Multi-Cloud Resource Templates (`core/template.py`)
- Infrastructure as Code templates
- Cross-cloud resource provisioning
- Template validation and deployment

## Authentication Flow
- JWT-based authentication with access/refresh token pattern
- Token expiration: 24 hours (access), 7 days (refresh)
- Protected routes require valid JWT in Authorization header
- Frontend AuthContext manages authentication state globally

## API Design Patterns
- RESTful API structure under `/api/v1/`
- Pydantic schemas for request/response validation
- FastAPI automatic OpenAPI documentation generation
- Consistent error handling and HTTP status codes
- Rate limiting and CORS middleware configured

## Important Development Notes
- Backend uses async/await patterns for cloud API calls
- Frontend routing handled by React Router with protected route wrapper
- Database models use SQLAlchemy ORM with Alembic for migrations
- Cloud credentials should never be committed to version control
- All cloud operations should include proper error handling and logging
