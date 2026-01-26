from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# Configure SSL for remote PostgreSQL databases (Render, AWS RDS, etc.)
connect_args = {}
database_uri = settings.SQLALCHEMY_DATABASE_URI.lower()
if 'render.com' in database_uri or 'rds.amazonaws.com' in database_uri:
    # Remote databases require SSL connections
    if 'sslmode' not in settings.SQLALCHEMY_DATABASE_URI:
        # Add SSL mode if not already in connection string
        separator = '&' if '?' in settings.SQLALCHEMY_DATABASE_URI else '?'
        settings.SQLALCHEMY_DATABASE_URI = f"{settings.SQLALCHEMY_DATABASE_URI}{separator}sslmode=require"
    connect_args = {'sslmode': 'require'}

engine = create_engine(
    settings.SQLALCHEMY_DATABASE_URI, 
    pool_pre_ping=True,
    pool_size=10,  # Number of connections to maintain
    max_overflow=20,  # Maximum number of connections beyond pool_size
    pool_recycle=3600,  # Recycle connections after 1 hour
    connect_args=connect_args
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close() 