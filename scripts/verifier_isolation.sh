#!/usr/bin/env sh
set -eu
# Verify service network attachments and the internal database-only network.
docker network inspect reclamations_back_net --format '{{.Internal}}' | grep -qx true
docker compose ps --status running
printf '%s\n' 'Inspect db and web reachability from their respective networks as documented in the architecture reference.'
