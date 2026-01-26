
# Database Migration Guide: Local PostgreSQL → Render PostgreSQL

This guide will help you migrate your Cloud Manager database from local PostgreSQL to Render PostgreSQL.

## Current Database Setup Analysis

### Current Configuration
- **Database Name**: `ccmp`
- **User**: `postgres`
- **Host**: `localhost:5432`
- **Connection String**: `postgresql://postgres:dev03%40Chuck@localhost:5432/ccmp`
- **Migration Status**: `0e31c511a283` (Initial migration - head)

### Database Tables
- `users` - User accounts with authentication
- `verification_codes` - 2FA and email verification codes
- `audit_logs` - System audit trail
- `cloud_credentials` - Cloud provider credentials
- `alembic_version` - Migration tracking

## Step 1: Create PostgreSQL Database on Render

1. **Log in to Render Dashboard**
   - Go to https://dashboard.render.com
   - Sign in or create an account

2. **Create New PostgreSQL Database**
   - Click "New +" → "PostgreSQL"
   - Configure:
     - **Name**: `cloud-manager-db` (or your preferred name)
     - **Database**: `ccmp` (or keep default)
     - **User**: Auto-generated (or custom)
     - **Region**: Choose closest to your users
     - **PostgreSQL Version**: 16 (or latest)
     - **Plan**: Free tier (or paid for production)

3. **Save Connection Details**
   - Render will provide a connection string like:
     ```
     postgresql://username:password@dpg-xxxxx-a.oregon-postgres.render.com/ccmp
     ```
   - **IMPORTANT**: Copy this immediately - you won't see the password again!

## Step 2: Export Data from Local Database (Optional - if you have existing data)

If you have important data in your local database that you want to migrate:

```bash
# Export all data
cd /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack
PGPASSWORD='dev03@Chuck' pg_dump -h localhost -U postgres -d ccmp -F c -f ccmp_backup.dump

# Or export as SQL (easier to inspect)
PGPASSWORD='dev03@Chuck' pg_dump -h localhost -U postgres -d ccmp -f ccmp_backup.sql
```

## Step 3: Update Environment Configuration

### Option A: Use Render's DATABASE_URL (Recommended)

Render provides a `DATABASE_URL` environment variable. Update your `.env` file:

```bash
cd /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack
```

Edit `.env` file and update:

```env
# Replace the local database config with Render's DATABASE_URL
DATABASE_URL=postgresql://username:password@dpg-xxxxx-a.oregon-postgres.render.com/ccmp

# Comment out or remove local PostgreSQL settings
# POSTGRES_SERVER=localhost
# POSTGRES_USER=postgres
# POSTGRES_PASSWORD=dev03@Chuck
# POSTGRES_DB=ccmp
# POSTGRES_PORT=5432
```

**Note**: The `config.py` already supports `DATABASE_URL` and will use it if provided.

### Option B: Use Individual Environment Variables

If you prefer to use individual variables:

```env
POSTGRES_SERVER=dpg-xxxxx-a.oregon-postgres.render.com
POSTGRES_USER=your_render_username
POSTGRES_PASSWORD=your_render_password
POSTGRES_DB=ccmp
POSTGRES_PORT=5432
```

## Step 4: Test Connection to Render Database

```bash
cd /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/cloud_manager_back
source myenv/bin/activate

# Test connection
python3 -c "
import sys
sys.path.insert(0, '.')
from app.core.config import settings
from app.core.database import engine
from sqlalchemy import text

print('Testing Render database connection...')
print(f'Database URI: {settings.SQLALCHEMY_DATABASE_URI[:60]}...')

try:
    with engine.connect() as conn:
        result = conn.execute(text('SELECT version();'))
        version = result.fetchone()[0]
        print('✓ Connection successful!')
        print(f'PostgreSQL version: {version[:60]}...')
except Exception as e:
    print(f'✗ Connection failed: {e}')
    sys.exit(1)
"
```

## Step 5: Run Migrations on Render Database

```bash
cd /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/cloud_manager_back
source myenv/bin/activate

# Check current migration status (should be empty on new database)
alembic current

# Run all migrations
alembic upgrade head
```

Expected output:
```
INFO  [alembic.runtime.migration] Running upgrade  -> 0e31c511a283, Initial migration
```

## Step 6: Import Data (If You Exported from Local)

If you exported data from your local database:

```bash
# Using pg_restore (for .dump files)
pg_restore -h dpg-xxxxx-a.oregon-postgres.render.com \
  -U your_render_username \
  -d ccmp \
  --no-owner --no-acl \
  ccmp_backup.dump

# Or using psql (for .sql files)
psql -h dpg-xxxxx-a.oregon-postgres.render.com \
  -U your_render_username \
  -d ccmp \
  -f ccmp_backup.sql
```

**Important Notes**:
- You may need to install `psql` client: `sudo apt-get install postgresql-client`
- Render databases may require SSL connections - add `?sslmode=require` to connection string
- Some data (like verification codes) may expire - you might want to skip those tables

## Step 7: Verify Migration

```bash
cd /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/cloud_manager_back
source myenv/bin/activate

python3 -c "
import sys
sys.path.insert(0, '.')
from app.core.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    # Check tables
    result = conn.execute(text(\"\"\"
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name;
    \"\"\"))
    tables = [row[0] for row in result.fetchall()]
    
    print(f'Found {len(tables)} tables:')
    for table in tables:
        # Count rows
        count_result = conn.execute(text(f'SELECT COUNT(*) FROM {table}'))
        count = count_result.fetchone()[0]
        print(f'  - {table}: {count} rows')
"
```

## Step 8: Update Render Service Environment Variables

If you're deploying your backend to Render:

1. Go to your Render service dashboard
2. Navigate to "Environment" tab
3. Add/Update environment variables:
   ```
   DATABASE_URL=postgresql://username:password@dpg-xxxxx-a.oregon-postgres.render.com/ccmp
   ```
   Or individual variables:
   ```
   POSTGRES_SERVER=dpg-xxxxx-a.oregon-postgres.render.com
   POSTGRES_USER=your_username
   POSTGRES_PASSWORD=your_password
   POSTGRES_DB=ccmp
   POSTGRES_PORT=5432
   ```

4. **Add SSL requirement** (Render databases require SSL):
   ```
   DATABASE_URL=postgresql://username:password@dpg-xxxxx-a.oregon-postgres.render.com/ccmp?sslmode=require
   ```

## Step 9: Update Database Connection for SSL (Important!)

Render PostgreSQL requires SSL connections. Update your `database.py`:

```python
# In cloud_manager_back/app/core/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# Add SSL requirement for Render
connect_args = {}
if 'render.com' in settings.SQLALCHEMY_DATABASE_URI:
    connect_args = {'sslmode': 'require'}

engine = create_engine(
    settings.SQLALCHEMY_DATABASE_URI, 
    pool_pre_ping=True,
    connect_args=connect_args
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

## Troubleshooting

### Connection Timeout
- Check firewall settings on Render
- Verify connection string is correct
- Ensure SSL mode is set

### SSL Required Error
- Add `?sslmode=require` to DATABASE_URL
- Or update `database.py` as shown in Step 9

### Migration Errors
- Ensure all migrations are in `alembic/versions/`
- Check that models are properly imported in `alembic/env.py`
- Run `alembic current` to check migration status

### Authentication Errors
- Verify username and password are correct
- Check that the database user has proper permissions
- Render auto-generates credentials - use those exactly

## Rollback Plan

If something goes wrong, you can always:
1. Keep your local database running
2. Switch back to local by updating `.env`:
   ```env
   DATABASE_URL=postgresql://postgres:dev03%40Chuck@localhost:5432/ccmp
   ```
3. Your local database remains unchanged

## Next Steps After Migration

1. ✅ Test all authentication flows (login, register, 2FA)
2. ✅ Verify user data is intact
3. ✅ Test cloud credential storage
4. ✅ Monitor Render database metrics
5. ✅ Set up database backups on Render (if not automatic)
6. ✅ Update production environment variables

## Security Notes

- **Never commit** `.env` files with Render credentials to Git
- Use Render's environment variable management for production
- Consider using Render's "Internal Database" option for better security
- Enable automatic backups on Render dashboard

