# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

Cloud Computing Management Platform (CCMP) - A full-stack multi-cloud management platform with FastAPI backend and React frontend for managing AWS, Azure, GCP, Kubernetes, VMware, and OpenStack resources.

## System Architecture

### Monorepo Structure
- `cloud_manager_back/` - FastAPI backend (Python)
- `cloud_manager_front/` - React + Vite frontend (JavaScript/JSX)
- `credentials/` - Cloud provider credentials (never commit)

### Backend Architecture (FastAPI)

**Core Components:**
- `app/core/` - Core services and configuration
  - `config.py` - Centralized settings using pydantic-settings (reads from root `.env`)
  - `database.py` - SQLAlchemy setup with SSL support for AWS RDS and Render
  - `security.py` - JWT authentication, password hashing (pbkdf2_sha256)
  - `email_service.py` - SMTP email for 2FA codes
  - `ai_service.py` - Claude AI integration with semantic caching
  - Cloud provider modules: `aws.py`, `azure.py`, `gcp.py`, `kubernetes.py`, `vmware.py`, `openstack.py`
  
**API Structure:**
- `app/api/v1/endpoints/` - REST endpoints (auth, aws, azure, gcp, kubernetes, etc.)
- `app/api/v1/api.py` - Router aggregator that includes all endpoint routers
- All routes are prefixed with `/api/v1`

**Data Models:**
- `app/models/user.py` - SQLAlchemy models for User, VerificationCode, AuditLog, CloudCredential
- `app/schemas/auth.py` - Pydantic schemas for request/response validation

**Database:**
- PostgreSQL (production) - AWS RDS in eu-north-1 (Stockholm)
- SQLite (fallback) - If POSTGRES_PASSWORD not set
- Alembic for migrations
- SSL required for RDS connections (automatically handled in `database.py`)

**Authentication Flow:**
- Registration → Email verification with 6-digit code → 2FA on login → JWT access/refresh tokens
- Access tokens expire in 24 hours, refresh tokens in 7 days
- `get_current_user()` dependency extracts user from JWT

### Frontend Architecture (React + Vite)

**Structure:**
- `src/context/` - Global state (AuthContext, ThemeContext)
- `src/pages/` - Route components organized by feature
  - `Dashboard/` - Main dashboard
  - `Infrastructure/PublicCloud/` - AWS, Azure, GCP
  - `Infrastructure/PrivateCloud/` - VMware, OpenStack
  - `Infrastructure/Kubernetes/` - Clusters, Workloads, Services
  - `Resources/` - Templates, Inventory, CostManagement, Monitoring
  - `Security/IAM/` - Users, Roles, Policies
  - `auth/` - Login, Register, Activation
- `src/components/` - Reusable UI components
- `src/api/` - API client and service layer
  - `client.js` - Axios instance
  - `services/authService.js` - Auth API calls

**Routing:**
- Public routes: `/`, `/register`, `/activation`
- Protected routes wrapped in `<ProtectedRoute>` component
- All authenticated routes use `<Layout>` wrapper

**Styling:**
- Tailwind CSS for utility classes
- Headless UI and Heroicons for components
- React Icons for additional icons

## Development Commands

### Backend (FastAPI)

**Environment Setup:**
```powershell
cd cloud_manager_back
python -m venv myenv
myenv\Scripts\activate
pip install -r requirements.txt
```

**Database Migrations:**
```powershell
cd cloud_manager_back
myenv\Scripts\activate

# Create new migration after model changes
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Check current migration version
alembic current

# Rollback one version
alembic downgrade -1
```

**Run Development Server:**
```powershell
cd cloud_manager_back
myenv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Testing:**
```powershell
cd cloud_manager_back
myenv\Scripts\activate
pytest
```

**API Documentation:**
- Swagger UI: http://localhost:8000/api/v1/docs
- ReDoc: http://localhost:8000/api/v1/redoc

### Frontend (React + Vite)

**Setup:**
```powershell
cd cloud_manager_front
npm install
```

**Run Development Server:**
```powershell
cd cloud_manager_front
npm run dev
```

**Build for Production:**
```powershell
cd cloud_manager_front
npm run build
```

**Preview Production Build:**
```powershell
cd cloud_manager_front
npm run preview
```

## Configuration

### Environment Variables

**Location:** Root `.env` file (loaded by backend)

**Critical Variables:**
- `DATABASE_URL` - PostgreSQL connection string (takes precedence over POSTGRES_* vars)
- `POSTGRES_PASSWORD` - If set, uses PostgreSQL; if not set, falls back to SQLite
- `SECRET_KEY` - JWT signing key (auto-generated if not set)
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` - AWS credentials
- `SMTP_USERNAME`, `SMTP_PASSWORD` - Email service for 2FA
- `ANTHROPIC_API_KEY` - Claude AI API key for AI assistant
- `REDIS_HOST`, `REDIS_PORT` - Redis for caching

**Frontend API URL:**
- Set via axios baseURL in `src/api/client.js`
- Default: `http://localhost:8000`

### Database Connection Logic

The backend automatically handles SSL for cloud databases:
- Detects `render.com` or `rds.amazonaws.com` in connection string
- Automatically appends `?sslmode=require` if not present
- Configures connection pooling (10 base + 20 overflow)

## Key Implementation Details

### Authentication Implementation
- Password hashing uses pbkdf2_sha256 with 8000 rounds (optimized for speed)
- JWT tokens contain `sub` (user_id) and `type` (access/refresh)
- Token verification in `security.py` via `get_current_user_id()` dependency
- Frontend stores tokens in localStorage with auto-refresh logic

### Multi-Cloud Provider Support
Each cloud provider has dedicated:
- Service module in `app/core/` (e.g., `aws.py`)
- Endpoint router in `app/api/v1/endpoints/` (e.g., `aws.py`)
- Frontend page in `src/pages/Infrastructure/` (e.g., `PublicCloud/AWS.jsx`)

Credentials are stored encrypted in `cloud_credentials` table per user.

### AI Assistant
- Uses Claude 3 Haiku via Anthropic API
- Implements semantic caching with Redis for performance
- Context includes user's cloud providers, recent activities, infrastructure summary
- Streaming support for real-time responses

### CORS Configuration
Backend allows all origins (`allow_origins=["*"]`) for development. In production, this should be restricted to specific frontend domains.

## Database Schema

**users:**
- Authentication: email, username, hashed_password
- Profile: full_name, company, job_title, phone, avatar_url
- Verification: is_verified, verification_token
- Status: is_active, is_superuser

**verification_codes:**
- 6-digit codes for email verification and 2FA login
- Types: "email_verification", "login"
- Expires after set duration, single-use

**audit_logs:**
- Track all user actions (LOGIN, CREATE_EC2, DELETE_S3, etc.)
- Includes IP address, user agent, success/failure, error messages

**cloud_credentials:**
- Encrypted storage of AWS, Azure, GCP credentials per user
- Provider-specific fields (access keys, client IDs, service account keys)

## Migration History

The database was migrated from Render PostgreSQL to AWS RDS PostgreSQL (eu-north-1) in December 2024. See `AWS_RDS_MIGRATION.md` for full details. Connection pooling and SSL handling were optimized for RDS.

## Testing Approach

- Backend uses pytest
- No test files currently exist - tests should be added in `cloud_manager_back/tests/`
- Follow pattern: `test_<module>.py` for unit tests
- Use FastAPI TestClient for endpoint testing

## Common Pitfalls

1. **Database SSL:** AWS RDS and Render require SSL. The code auto-detects this, but manual connections need `?sslmode=require`

2. **Virtual Environment:** Always activate `myenv` before running backend commands (`myenv\Scripts\activate` on Windows)

3. **Environment Variables:** Backend reads from root `.env`, not `cloud_manager_back/.env`

4. **CORS Issues:** Frontend must handle CORS for localhost development. Backend currently allows all origins.

5. **Token Expiration:** Access tokens expire in 24 hours. Frontend should implement refresh token logic.

6. **Alembic Migrations:** Always import new models in `alembic/env.py` before generating migrations

7. **Redis Dependency:** AI assistant requires Redis. If Redis is unavailable, AI endpoints will fail.
