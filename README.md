# Tiba-Tiba International V.2 - Draft Pick
Local: `npm i && ADMIN_KEY=rahasia npm run dev` then open `/?admin=rahasia` (host) and `/` (viewers).
Vercel: import repo, add Upstash Redis (Storage tab / Marketplace), set env `ADMIN_KEY`, redeploy.

Docker: `cp .env.example .env` (edit values), then `docker compose up -d --build`. App on http://localhost:3000, host view at `/?admin=<ADMIN_KEY>`. Draft state persists in the `redis-data` volume.
