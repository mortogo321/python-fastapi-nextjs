#!/bin/sh
set -e

ENV_FILE="/app/.env"

# Install/update dependencies (handles volume-mounted .venv)
echo "Installing dependencies..."
uv pip install -e ".[dev]" --quiet

# Generate SECRET_KEY if not already set in environment
if [ -z "$SECRET_KEY" ]; then
    export SECRET_KEY=$(openssl rand -hex 32)
    echo "Generated new SECRET_KEY"
fi

# Run database migrations
echo "Running database migrations..."
alembic upgrade head

# Run seeder only in non-production
# Use ENVIRONMENT env var (from env_file in compose) or read from .env file
if [ -z "$ENVIRONMENT" ]; then
    ENVIRONMENT=$(grep "^ENVIRONMENT=" "$ENV_FILE" 2>/dev/null | cut -d'=' -f2 || echo "development")
fi

if [ "$ENVIRONMENT" != "production" ]; then
    echo "Running database seeder..."
    python -m app.db.seed
fi

# Execute the main command
exec "$@"
