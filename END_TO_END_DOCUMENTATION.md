# Cloud Manager Stack — End-to-End Documentation

## 1. Project Overview

**Cloud Manager Stack** is a comprehensive multi-cloud management platform designed to centralize the administration of infrastructure across public clouds, private clouds, and Kubernetes clusters. It provides a unified dashboard for resource tracking, cost management, security auditing, and identity management.

### Tech Stack
*   **Backend:** Python 3, FastAPI, SQLAlchemy (ORM), Alembic (Migrations).
*   **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM.
*   **Authentication:** JWT (JSON Web Tokens) with email-based Two-Factor Authentication (2FA).
*   **Database:** PostgreSQL (with SQLite fallback for local development).
*   **CI/CD:** Jenkins pipelines integrated with Docker Hub.

---

## 2. Architecture & Components

### 2.1 Backend Architecture (`cloud_manager_back`)

The backend is structured using FastAPI best practices with a modular design:
*   **Models (`app/models`):** SQLAlchemy declarative base models defining the database schema.
    *   `User`: Stores profile info, auth hashes, and verification state.
    *   `VerificationCode`: Stores 2FA and email verification codes.
    *   `AuditLog`: Tracks all critical actions performed by users.
    *   `CloudCredential`: Schema for storing encrypted cloud credentials.
*   **Endpoints (`app/api/v1/endpoints`):** API Route handlers.
    *   `auth.py`: Login, Registration, 2FA verification.
    *   `aws.py`, `azure.py`, `gcp.py`: Public cloud provider integrations.
    *   `vmware.py`, `openstack.py`: Private cloud integrations.
    *   `kubernetes.py`: Kubernetes cluster and workload management.
    *   `cost_management.py`: Financial analytics and spend tracking.
    *   `ai_assistant.py`: Claude AI integration for ops-assistance.
    *   `audit.py`: Audit log retrieval.
*   **Core / Middleware:**
    *   `audit.py` (middleware): Automatically intercepts and logs API requests that mutate state.
    *   `security.py`: Password hashing (PBKDF2), JWT creation and validation.
    *   `config.py`: Environment variable loading (Pydantic BaseSettings).

### 2.2 Frontend Architecture (`cloud_manager_front`)

The frontend is a Single Page Application (SPA) driven by React Router.
*   **Routing (`App.jsx`):** Employs standard public routes (`/login`, `/register`) and protected routes wrapped in a `<ProtectedRoute>` component that verifies JWT validity.
*   **Context (`/context`):**
    *   `AuthContext`: Manages login state, tokens, and user metadata globally.
    *   `ThemeContext`: Manages UI themes globally.
*   **API Client (`/api/client.ts`):** Centralized Axios client with request interceptors to inject JWT bearer tokens, and response interceptors to handle 401 Unauthorized errors.
*   **Pages:** Look below for the UI organization mapped to application features.

---

## 3. End-to-End Features

### 3.1 Authentication & Authorization
1.  **Registration:** Users register with an email and password.
2.  **Activation:** The backend sends a 6-digit verification code. The user enters this code (`/activation`) which marks `is_verified=True` in the database.
3.  **Login & 2FA:** The user inputs credentials. The system verifies the password and issues a short-lived Verification Code to their email. Submitting this code successfully returns access and refresh JWTs.
4.  **Session Management:** The frontend stores JWTs in `localStorage` and attaching them to the Authorization header for all subsequent API calls.

### 3.2 Infrastructure Management
The platform abstracts infrastructure provisioning and monitoring into distinct modules:
*   **Public Clouds:** AWS (EC2, S3, RDS, VPCs), Azure, and GCP. APIs allow for listing instances/buckets and launching new resources.
*   **Private Clouds:** VMware and OpenStack integrations.
*   **Kubernetes:** Dedicated views for Clusters, Workloads (Pods/Deployments), and Services.

### 3.3 Resource & Finance Management
*   **Cost Management:** Aggregates spend data across integrated cloud providers. Visualizes overall burn rate and identifies expensive resources.
*   **Inventory & Templates:** Users can use predefined (or custom) Infrastructure-as-Code (IaC) templates to standardized deployments.
*   **Monitoring:** Live performance metrics tracking resource utilization.

### 3.4 Security & Compliance
*   **IAM (Identity & Access Management):** Internal role-based access controls defining who can execute specific actions. Split into Users, Roles, and Policies.
*   **Audit Logging:** Through the `AuditLogMiddleware`, every significant action (e.g., `CREATE_EC2`, `DELETE_S3`) is recorded with timestamp, user ID, IP address, and success status, viewable in the UI.
*   **Compliance:** Configuration checking to ensure resources adhere to security standards.

### 3.5 AI Assistant
Integrated directly into the platform is an AI Assistant (backed by Claude), designed to analyze logs, suggest infrastructure optimizations, and provide conversational ops support.

---

## 4. Current State & Known Limitations
*(Based on the extensive Project Analysis)*

While the architecture is robust, the platform is currently going through a security maturation phase. Critical items note:
*   **Security:** Cloud endpoints in AWS currently lack the `@Depends(get_current_active_user)` decorator, and global memory dictionaries are temporarily acting as the cloud credential store. 
*   **Frontend typing:** The React application is currently a hybrid of JavaScript (`.jsx`) and TypeScript (`.ts`).
*   **Tests:** At present, automated testing infrastructure (pytest/React Testing Library) has not been implemented.
