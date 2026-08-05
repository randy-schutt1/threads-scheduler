#!/usr/bin/env bash
# Standard launcher per the workspace contract in ~/projects/CLAUDE.md.
# Forge Portal calls this when you click "Launch" on the app card.

set -euo pipefail

cd "$(dirname "$0")"

APP_NAME="${APP_NAME:-threads-scheduler}"

echo "──────────────────────────────────────────────"
echo "  Starting $APP_NAME"
echo "──────────────────────────────────────────────"

if [ ! -f ".env" ]; then
  echo "ERROR: .env file missing. Copy .env.example to .env and fill in values."
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

set -a
source .env
set +a

echo "Reminder: migrations are NOT auto-applied. Run 'npm run migrate' for instructions"
echo "if migrations/*.sql haven't been applied to your Supabase project yet."

exec npm run dev
