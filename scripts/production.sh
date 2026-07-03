#!/bin/bash
# Production Deployment Script for Node-X Cloud Drive

echo "[DEPLOY] Starting Production deployment process..."

# Navigate to root directory
cd "$(dirname "$0")/.."

# Check if certificates exist
if [ ! -f "nginx/certs/fullchain.pem" ] || [ ! -f "nginx/certs/privkey.pem" ]; then
    echo "[WARNING] SSL certificates not found in nginx/certs/. Nginx may fail to start."
    echo "[WARNING] Please place fullchain.pem and privkey.pem in nginx/certs/ before starting."
fi

# Build and start services in detached mode
echo "[DEPLOY] Running docker-compose build and run..."
docker-compose up --build -d

# Run Prisma migrations to initialize PostgreSQL
echo "[DEPLOY] Running Prisma database migrations inside container..."
docker exec -it node-x-backend npx prisma db push

echo "[DEPLOY] Deployment complete! Services are running."
echo "[INFO] Admin Portal: https://node-x.my.id (Seeded Account: admin@node-x.my.id / adminpassword)"
