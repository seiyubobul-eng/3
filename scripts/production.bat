@echo off
:: Production Deployment Script for Node-X Cloud Drive (Windows)

echo [DEPLOY] Starting Production deployment process...

:: Navigate to root directory
cd /d "%~dp0\.."

:: Build and start services in detached mode
echo [DEPLOY] Running docker-compose build and run...
docker-compose up --build -d

:: Run Prisma migrations to initialize PostgreSQL
echo [DEPLOY] Running Prisma database migrations inside container...
docker exec -it node-x-backend npx prisma db push

echo [DEPLOY] Deployment complete! Services are running.
echo [INFO] Admin Portal: http://localhost:3000 (Seeded Account: admin@node-x.my.id / adminpassword)
pause
