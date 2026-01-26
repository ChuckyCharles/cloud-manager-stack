# Database Setup Guide

This guide will help you set up the PostgreSQL database for the Cloud Manager application.

## Prerequisites

- PostgreSQL installed and running locally
- Access to PostgreSQL (you should be able to run `psql` or have admin access)

## Step 1: Create the Database

First, create the database in PostgreSQL:

```bash
# Connect to PostgreSQL (as postgres user or your admin user)
psql -U postgres

# Or if you have a different superuser:
# psql -U your_admin_user
```

Once connected, create the database:

```sql
CREATE DATABASE ccmp;
```

(Optional) Create a dedicated user for the application:

```sql
CREATE USER ccmp_user WITH PASSWORD 'your_secure_password'; ##dev03@Chuck
GRANT ALL PRIVILEGES ON DATABASE ccmp TO ccmp_user;
\q
```

## Step 2: Configure Environment Variables

Create a `.env` file in the `cloud_manager_back/` directory:

```bash
cd cloud_manager_back
cp env.example .env
```

Edit the `.env` file with your PostgreSQL credentials:

```env
# Database Configuration - PostgreSQL
POSTGRES_SERVER=localhost
POSTGRES_USER=postgres          # or ccmp_user if you created one
POSTGRES_PASSWORD=your_postgres_password
POSTGRES_DB=ccmp
POSTGRES_PORT=5432

# OR use DATABASE_URL directly (alternative method):
# DATABASE_URL=postgresql://postgres:your_password@localhost:5432/ccmp
```

**Important Notes:**
- If `POSTGRES_PASSWORD` is set, the app will use PostgreSQL
- If `POSTGRES_PASSWORD` is not set, it defaults to SQLite (not recommended for production)
- You can also use `DATABASE_URL` directly if you prefer

## Step 3: Install Dependencies

Make sure you have all Python dependencies installed:

```bash
cd cloud_manager_back

# Activate your virtual environment (if using one)
source myenv/bin/activate  # or your venv path

# Install dependencies
pip install -r requirements.txt
```

## Step 4: Run Database Migrations

Alembic will create all the necessary tables based on your models:

```bash
# Make sure you're in the cloud_manager_back directory
cd cloud_manager_back

# Create the initial migration (if not already created)
alembic revision --autogenerate -m "Initial migration"

# Apply migrations to create tables
alembic upgrade head
```

This will create the following tables:
- `users` - User accounts
- `verification_codes` - 2FA and email verification codes
- `audit_logs` - System audit logs
- `cloud_credentials` - Cloud provider credentials

## Step 5: Verify Database Setup

You can verify the tables were created:

```bash
psql -U postgres -d ccmp -c "\dt"
```

You should see the tables listed.

## Step 6: Test the Connection

Start the backend server to test the connection:

```bash
cd cloud_manager_back
uvicorn app.main:app --reload
```

If there are no database connection errors, you're all set!

## Troubleshooting

### Connection Refused
- Make sure PostgreSQL is running: `sudo systemctl status postgresql` (Linux) or check your service manager
- Verify the port (default is 5432)
- Check firewall settings

### Authentication Failed
- Verify username and password in `.env`
- Check PostgreSQL's `pg_hba.conf` file for authentication settings
- Try connecting manually: `psql -U postgres -d ccmp`

### Database Does Not Exist
- Make sure you created the database: `CREATE DATABASE ccmp;`
- Check the database name in `.env` matches

### Migration Errors
- Make sure all models are imported in `alembic/env.py`
- Check that `Base.metadata` includes all your models
- Try: `alembic downgrade base` then `alembic upgrade head`

## Database Schema Overview

### users
- Stores user account information
- Fields: id, email, username, password hash, verification status, etc.

### verification_codes
- Stores 2FA codes and email verification codes
- Fields: user_id, code, code_type, expires_at, is_used

### audit_logs
- System audit trail
- Fields: user_id, action, resource_type, timestamp, etc.

### cloud_credentials
- Encrypted cloud provider credentials
- Fields: user_id, provider, credentials (encrypted)

## Next Steps

After setting up the database:
1. Configure email settings in `.env` for 2FA to work
2. Start the backend server
3. Test registration and login flows

