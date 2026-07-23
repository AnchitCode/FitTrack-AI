#!/usr/bin/env sh
set -eu

echo "FitTrack AI: installing dependencies..."

npm install

echo "Installing server dependencies..."
(cd server && npm install)

echo "Installing client dependencies..."
(cd client && npm install)

if [ ! -f "server/.env" ]; then
  echo "Creating server/.env from .env.example"
  cp .env.example server/.env
fi

if [ ! -f "client/.env" ]; then
  echo "Creating client/.env from client/.env.example"
  cp client/.env.example client/.env
fi

echo "Starting FitTrack AI (server :5000, client :3000)..."
npm run dev
