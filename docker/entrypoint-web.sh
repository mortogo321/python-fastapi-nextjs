#!/bin/sh
set -e

# Install/update dependencies only in non-production
if [ "$NODE_ENV" != "production" ]; then
    echo "Installing dependencies..."
    yarn install --frozen-lockfile 2>/dev/null || yarn install
    exec yarn dev -p $PORT
else
    exec yarn start -p $PORT
fi
