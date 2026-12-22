#!/usr/bin/env sh
set -eu
if [ "$#" -ne 1 ]; then echo "Usage: $0 backups/fichier.sql" >&2; exit 2; fi
docker compose exec -T db psql -U "${POSTGRES_USER:-reclamations}" "${POSTGRES_DB:-reclamations}" < "$1"
