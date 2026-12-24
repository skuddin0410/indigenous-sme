# Indigenous-SME CMS

Payload 3 on Supabase Postgres and Storage. Setup and deployment: the README at the top of the repo. Security notes: [SECURITY.md](SECURITY.md).

- `src/collections`, `src/globals`: the content types · `src/site`: the website's read-only API (`/api/site/*`)
- `src/forms`: form entries from the website · `src/scripts/seed.ts`: the first import
- `src/migrations`: database changes. Never edit one that has been applied; create a new one
