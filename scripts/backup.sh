#!/bin/bash
# Database Backup Script for Node-X Cloud Drive

BACKUP_DIR="$(dirname "$0")/../backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/backup_${TIMESTAMP}.sql"

mkdir -p "${BACKUP_DIR}"

echo "[BACKUP] Starting PostgreSQL database backup..."

# Dump postgresql DB from running container
docker exec -t node-x-db pg_dump -U postgres -d node_x_db > "${BACKUP_FILE}"

if [ $? -eq 0 ]; then
    echo "[BACKUP] Backup completed successfully!"
    echo "[BACKUP] Saved to: ${BACKUP_FILE}"
else
    echo "[ERROR] Backup failed. Please verify if database container is active."
fi
