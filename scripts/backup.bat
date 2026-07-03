@echo off
:: Database Backup Script for Node-X Cloud Drive (Windows)

set BACKUP_DIR=%~dp0..\backups
set TIMESTAMP=%date:~10,4%%date:~4,2%%date:~7,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set TIMESTAMP=%TIMESTAMP: =0%
set BACKUP_FILE=%BACKUP_DIR%\backup_%TIMESTAMP%.sql

if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

echo [BACKUP] Starting PostgreSQL database backup...

:: Dump database
docker exec -t node-x-db pg_dump -U postgres -d node_x_db > "%BACKUP_FILE%"

if %ERRORLEVEL% equ 0 (
    echo [BACKUP] Backup completed successfully!
    echo [BACKUP] Saved to: %BACKUP_FILE%
) else (
    echo [ERROR] Backup failed. Verify if node-x-db docker container is running.
)
pause
