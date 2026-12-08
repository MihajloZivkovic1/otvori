#!/usr/bin/env bash
# Seeds (or re-seeds) the real "Living Room 21" venue in production. Run on the droplet from /opt/otvori/deploy.
#
#   OWNER_PASSWORD='…' ./seed-living-room.sh            # full seed: venue, owner login, menu, logo, photos
#   ./seed-living-room.sh --photos-only                  # live venue kept, photos attached to items without one
#   ./seed-living-room.sh --sync-menu [--category X]     # live venue kept, seed text/prices written by Serbian name
#   ./seed-living-room.sh --branding-only                # live venue kept, accent/background set to the logo's copper on cream
#
# The script only ever touches the venue with slug "living-room-21" / name "Living Room 21" and the owner account
# living.room.beograd@gmail.com. Every other venue (fabrika, x-caffe, …) is left alone; this file never calls
# seed-fabrika or the demo seed.
set -euo pipefail
cd "$(dirname "$0")"

compose() { docker compose --env-file .env.prod -f docker-compose.yml "$@"; }

if ! curl -fsS https://api.otvori.menu/api/health >/dev/null; then
  echo "API health check failed; not seeding." >&2
  exit 1
fi

if [[ $# -eq 0 ]]; then
  if [[ ${#OWNER_PASSWORD:-} -lt 8 ]]; then
    echo "Set OWNER_PASSWORD (at least 8 characters) for the full seed, or pass --photos-only / --sync-menu / --branding-only." >&2
    exit 2
  fi
  echo "Full seed of Living Room 21 (replaces an existing venue with that slug or name; other venues untouched)."
  read -r -p "Continue? [y/N] " answer
  [[ $answer == [yY] ]] || exit 1
  compose exec -e OWNER_PASSWORD="$OWNER_PASSWORD" api node dist/scripts/seed-living-room.js
else
  compose exec api node dist/scripts/seed-living-room.js "$@"
fi
