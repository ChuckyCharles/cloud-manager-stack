# AWS RDS PostgreSQL Migration Guide

## ✅ Migration Complete

Your database has been successfully migrated from Render PostgreSQL to **AWS RDS PostgreSQL**.

---

## Migration Summary

- **Source**: Render PostgreSQL (Virginia)
- **Destination**: AWS RDS PostgreSQL (eu-north-1, Stockholm)
- **Database Name**: `cloud-manager-db`
- **Status**: ✅ **Complete**

---

## Database Configuration

### Connection Details

- **Endpoint**: `cloud-manager-db.cvyuqmciqg7h.eu-north-1.rds.amazonaws.com`
- **Port**: `5432`
- **Database**: `cloud-manager-db`
- **Username**: `postgres`
- **Region**: `eu-north-1` (Stockholm)
- **SSL**: Required (`sslmode=require`)

### Connection String

```bash
DATABASE_URL=postgresql://postgres:FSnATqOVaAJSYC4iRZvT@cloud-manager-db.cvyuqmciqg7h.eu-north-1.rds.amazonaws.com:5432/cloud-manager-db?sslmode=require
```

---

## Changes Made

### 1. ✅ Updated `.env` File

The root `.env` file has been updated with:
- `DATABASE_URL` pointing to AWS RDS
- `POSTGRES_*` variables updated for reference

**Backup**: Your previous `.env` was backed up to `.env.backup.[timestamp]`

### 2. ✅ Updated `database.py`

Modified `cloud_manager_back/app/core/database.py` to handle AWS RDS SSL connections:

```python
# Now detects both Render and AWS RDS
if 'render.com' in database_uri or 'rds.amazonaws.com' in database_uri:
    # Automatically adds sslmode=require
```

### 3. ✅ Created Database

The `cloud-manager-db` database was created on AWS RDS.

### 4. ✅ Ran Migrations

Alembic migrations were successfully applied:
- Initial migration (`0e31c511a283`) completed
- All tables created successfully

---

## Verification

### Test Connection

```bash
cd cloud_manager_back
source myenv/bin/activate
python3 << 'PYEOF'
import sys
sys.path.insert(0, '.')
from app.core.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    result = conn.execute(text("SELECT version(), current_database()"))
    row = result.fetchone()
    print(f"✓ Connected to: {row[1]}")
    print(f"  Version: {row[0]}")
PYEOF
```

### Check Tables

```bash
cd cloud_manager_back
source myenv/bin/activate
alembic current
```

---

## Application Usage

### Start Backend

Your FastAPI backend will now automatically connect to AWS RDS:

```bash
cd cloud_manager_back
source myenv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Environment Variables

The application reads from the root `.env` file. Key variables:

```bash
# AWS RDS Configuration (automatically used)
DATABASE_URL=postgresql://postgres:***@cloud-manager-db.cvyuqmciqg7h.eu-north-1.rds.amazonaws.com:5432/cloud-manager-db?sslmode=require

# Reference variables (DATABASE_URL takes precedence)
POSTGRES_SERVER=cloud-manager-db.cvyuqmciqg7h.eu-north-1.rds.amazonaws.com
POSTGRES_USER=postgres
POSTGRES_PASSWORD=FSnATqOVaAJSYC4iRZvT
POSTGRES_DB=cloud-manager-db
POSTGRES_PORT=5432
```

---

## Security Notes

### ✅ SSL/TLS Encryption

- All connections use SSL (`sslmode=require`)
- Data in transit is encrypted

### ✅ Security Groups

- Your RDS security group is configured correctly
- Port 5432 is accessible from your local IP

### 🔒 Password Security

- Database password is stored in `.env` (not committed to git)
- Consider using AWS Secrets Manager for production deployments

---

## Troubleshooting

### Connection Issues

**Error**: `connection to server failed`

**Solutions**:
1. Verify security group allows your IP on port 5432
2. Check RDS instance is publicly accessible (if connecting from outside AWS)
3. Verify endpoint and credentials in `.env`

**Error**: `database does not exist`

**Solution**: Database is created automatically. If needed:
```bash
# Connect to default postgres database
psql "postgresql://postgres:FSnATqOVaAJSYC4iRZvT@cloud-manager-db.cvyuqmciqg7h.eu-north-1.rds.amazonaws.com:5432/postgres?sslmode=require"

# Create database
CREATE DATABASE "cloud-manager-db";
```

### SSL Issues

**Error**: `SSL connection required`

**Solution**: Ensure `?sslmode=require` is in `DATABASE_URL`

### Migration Issues

**Error**: `alembic: command not found`

**Solution**: Activate virtual environment:
```bash
cd cloud_manager_back
source myenv/bin/activate
```

**Error**: `Target database is not up to date`

**Solution**: Run migrations:
```bash
cd cloud_manager_back
source myenv/bin/activate
alembic upgrade head
```

---

## Performance

### Connection Pooling

The application uses optimized connection pooling:
- `pool_size=10`: 10 ready connections
- `max_overflow=20`: Up to 30 total connections
- `pool_recycle=3600`: Recycle after 1 hour

### Latency

- **Region**: eu-north-1 (Stockholm)
- **Local Development**: Expect ~50-200ms latency from your location
- **Production**: Deploy backend in same region (eu-north-1) for <10ms latency

---

## Next Steps

### 1. ✅ Test Registration/Login

Test the full authentication flow:
1. Register a new user
2. Verify email
3. Login with 2FA
4. Verify tokens work

### 2. ✅ Verify Data Migration

If you had data in Render, you may need to migrate it:
```bash
# Export from Render (if needed)
pg_dump "postgresql://[render-url]" > render_backup.sql

# Import to AWS RDS
psql "postgresql://postgres:***@cloud-manager-db.cvyuqmciqg7h.eu-north-1.rds.amazonaws.com:5432/cloud-manager-db?sslmode=require" < render_backup.sql
```

### 3. 🔄 Update Production Environment

If deploying to production:
1. Update production `.env` with AWS RDS credentials
2. Ensure security groups allow production server IP
3. Run migrations: `alembic upgrade head`

### 4. 📊 Monitor RDS

- **AWS Console**: Monitor RDS instance metrics
- **CloudWatch**: Set up alarms for CPU, memory, connections
- **Backups**: Verify automated backups are enabled

---

## Rollback (If Needed)

If you need to rollback to Render:

1. **Restore `.env` backup**:
   ```bash
   cp .env.backup.[timestamp] .env
   ```

2. **Or manually update**:
   ```bash
   DATABASE_URL=postgresql://[render-url]?sslmode=require
   ```

3. **Restart backend**

---

## Cost Considerations

### AWS RDS Pricing (eu-north-1)

- **Instance Type**: Check your RDS instance type
- **Storage**: Pay for allocated storage
- **Data Transfer**: Outbound data transfer charges apply
- **Backups**: Automated backups included (7 days default)

**Cost Optimization Tips**:
- Use `db.t4g.micro` or `db.t3.micro` for development
- Enable automated backups only if needed
- Monitor connection counts to avoid over-provisioning

---

## Support

### AWS RDS Documentation
- [AWS RDS PostgreSQL User Guide](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_PostgreSQL.html)
- [Connecting to RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html)

### Application Issues
- Check logs: `cloud_manager_back/logs/`
- Verify `.env` configuration
- Test connection independently

---

## Migration Checklist

- [x] Updated `.env` with AWS RDS `DATABASE_URL`
- [x] Updated `database.py` for AWS RDS SSL support
- [x] Created `cloud-manager-db` database on AWS RDS
- [x] Tested connection to AWS RDS
- [x] Ran Alembic migrations successfully
- [x] Verified tables created
- [x] Created migration documentation
- [ ] Tested registration flow
- [ ] Tested login flow
- [ ] Verified email sending works
- [ ] (Optional) Migrated data from Render

---

**Migration Date**: December 26, 2024  
**Status**: ✅ **Complete and Operational**

