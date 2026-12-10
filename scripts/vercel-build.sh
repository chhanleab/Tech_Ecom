set -eu
if [ "${VERCEL_ENV:-}" = production ]; then
  for migration in product-photo archive-seeded-products customer-auth; do
    npx prisma db execute --schema prisma/schema.prisma --file "prisma/$migration.sql"
  done
fi
npm run build
