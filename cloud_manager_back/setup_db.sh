#!/bin/bash

# Database Setup Script for Cloud Manager
# This script helps set up the PostgreSQL database

set -e

echo "=== Cloud Manager Database Setup ==="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠ .env file not found. Creating from env.example...${NC}"
    cp env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
    echo -e "${YELLOW}⚠ Please edit .env and set your PostgreSQL credentials before continuing${NC}"
    echo ""
    read -p "Press Enter after you've configured .env file..."
fi

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Check if PostgreSQL password is set
if [ -z "$POSTGRES_PASSWORD" ] && [ -z "$DATABASE_URL" ]; then
    echo -e "${RED}✗ POSTGRES_PASSWORD or DATABASE_URL must be set in .env${NC}"
    echo "The application will default to SQLite if no password is set."
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo "Checking database connection..."
echo ""

# Try to connect to database (if psql is available)
if command -v psql &> /dev/null; then
    echo "Attempting to create database if it doesn't exist..."
    PGPASSWORD=$POSTGRES_PASSWORD psql -h $POSTGRES_SERVER -U $POSTGRES_USER -p $POSTGRES_PORT -tc "SELECT 1 FROM pg_database WHERE datname = '$POSTGRES_DB'" | grep -q 1 || \
    PGPASSWORD=$POSTGRES_PASSWORD psql -h $POSTGRES_SERVER -U $POSTGRES_USER -p $POSTGRES_PORT -c "CREATE DATABASE $POSTGRES_DB"
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Database '$POSTGRES_DB' is ready${NC}"
    else
        echo -e "${YELLOW}⚠ Could not automatically create database. Please create it manually:${NC}"
        echo "  CREATE DATABASE $POSTGRES_DB;"
    fi
else
    echo -e "${YELLOW}⚠ psql not found. Please create the database manually:${NC}"
    echo "  CREATE DATABASE $POSTGRES_DB;"
fi

echo ""
echo "Running database migrations..."

# Check if virtual environment exists
if [ -d "myenv" ]; then
    source myenv/bin/activate
elif [ -d "venv" ]; then
    source venv/bin/activate
fi

# Run migrations
alembic upgrade head

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database migrations completed successfully${NC}"
    echo ""
    echo -e "${GREEN}=== Setup Complete! ===${NC}"
    echo "You can now start the backend server with:"
    echo "  uvicorn app.main:app --reload"
else
    echo -e "${RED}✗ Migration failed. Please check the error messages above${NC}"
    exit 1
fi

