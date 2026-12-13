#!/bin/sh
set -e

echo "Menjalankan migrasi database..."
./node_modules/.bin/prisma migrate deploy

echo "Menjalankan seed (aman diulang)..."
node prisma/seed.mjs

mkdir -p "${UPLOAD_DIR:-/data/uploads}"

echo "Menjalankan server..."
exec ./node_modules/.bin/next start -p "${PORT:-3000}" -H 0.0.0.0
