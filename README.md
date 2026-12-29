# Indigenous-SME Business Magazine — website and CMS

The website https://indigenous-sme.ca and the CMS its team publishes with. Same stack as CanadianSME and She & Success.

| Folder | What it is | Will run at |
| --- | --- | --- |
| `apps/web` | The website (Next.js 15). Same design and same web addresses as the first version | `indigenous-sme.ca` |
| `apps/cms` | The CMS (Payload 3), login required | `cms.indigenous-sme.ca` |
| `packages/shared` | What the two agree on: data shapes, addresses, rich text to HTML | — |
| `static-site` | The first, static version. The source of the import and still the GitHub Pages preview | — |

Content, users and form entries are in the Supabase project **Indigenous SME** (ref `dmbxvzkgmkodqckyafyi`, Canada Central).
Pictures are in its public Storage bucket `media`. How to publish: [TEAM-GUIDE.md](TEAM-GUIDE.md).

## What is in the CMS

Articles (706), Media library (2,434), Podcast episodes, Pages (13 province guides, Privacy policy), Contributors, Business partners,
Categories, Tags, Authors, Redirects, Subscribers, Form messages, Users (Admin, Editor, Publisher, Author, Automation), Activity log.
One-off pages: Homepage (boxes, ads, magazine edition), Menus, About us, Advertise, Other page headings, Site settings.

## Go live

The database and the pictures are already loaded. Still needed:

1. **Supabase** (dashboard › Indigenous SME)
   - Connect › **Transaction pooler** (port **6543**): the connection string, with the database password → `DATABASE_URL`.
     The CMS switches a Session pooler address (5432, only 15 connections) to this one by itself.
   - Storage › S3 Connection › New access key → `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
2. **AWS Amplify**: two apps from this repo, `apps/cms` first, then `apps/web`.
   - CMS: `DATABASE_URL`, `PAYLOAD_SECRET` (random, 32+ characters), `NEXT_PUBLIC_SERVER_URL` (the CMS address),
     `NEXT_PUBLIC_SITE_URL=https://indigenous-sme.ca`, `WEBSITE_URL` and `CORS_ORIGINS` (the website address),
     `SUPABASE_URL=https://dmbxvzkgmkodqckyafyi.supabase.co`, `S3_BUCKET=media`,
     `S3_ENDPOINT=https://dmbxvzkgmkodqckyafyi.storage.supabase.co/storage/v1/s3`, `S3_REGION=ca-central-1`,
     `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `FORMS_SECRET` (random, 32+ characters).
     Optional: `CRON_SECRET` (scheduled publishing), `MAILCHIMP_API_KEY` + `MAILCHIMP_AUDIENCE_ID`, `SMTP_USER` + `SMTP_PASS`.
   - Website: `CMS_URL` (the CMS address), `SITE_URL` (its own address), `FORMS_SECRET` (same as the CMS),
     `SUPABASE_URL`, `SITE_NOINDEX=true` until the domain is switched.
3. Open `<CMS address>/admin` straight away and create the first account. It becomes the Admin.
4. **Domain**, once checked: point `indigenous-sme.ca` and `www` at the website app, set `SITE_URL=https://indigenous-sme.ca` and
   `SITE_NOINDEX=false`, redeploy, and submit `https://indigenous-sme.ca/sitemap.xml` in Search Console.

Newsletter: until the Mailchimp API key is set, the sign-up boxes post to Mailchimp's own form (as before) and a copy is kept in the CMS.
With the key set, visitors stay on the site and the CMS passes the sign-up on.

## Top up from WordPress

Until the domain is switched, new articles may still be published on WordPress. To bring them over: push `main` to the branch
`wp-sync` (a read-only job copies WordPress to the branch `wp-export`), then run
`pnpm --filter @indigenoussme/cms topup:wp --from=<that copy>` with the CMS settings of the target. It adds new articles and files,
updates articles that are newer on WordPress, and never deletes or duplicates. Last top-up: 24 December 2026.

## Run it on a computer

```bash
pnpm install
cp apps/cms/.env.example apps/cms/.env    # local Postgres in DATABASE_URL, empty S3_BUCKET, PAYLOAD_SECRET, FORMS_SECRET
cp apps/web/.env.example apps/web/.env    # CMS_URL=http://localhost:3000, SITE_URL=http://localhost:3001, same FORMS_SECRET
pnpm migrate
pnpm seed                                 # fills an EMPTY database from static-site/; never overwrites
pnpm dev                                  # CMS :3000/admin · website :3001
```

Checks: `pnpm typecheck`, `pnpm test`, and `node apps/cms/tests/smoke.mjs` against a CMS with an empty database.
After changing a content type: `pnpm --filter @indigenoussme/cms migrate:create <name>`; the CMS deploy applies it.

## Newsletter and magazine

- Sign-ups are saved in the CMS (Audience › Subscribers) and passed on to Mailchimp. On the CMS app set `MAILCHIMP_API_KEY` (an API key of the
  Mailchimp account) and `MAILCHIMP_AUDIENCE_ID=10be8ca269` (the existing audience "Indigenous-SME"), then redeploy. Until then sign-ups wait in the CMS;
  the ones collected before are sent along with the next new sign-ups.
- Magazine issues (homepage, `/magazine/`) come from read.canadiansme.ca by themselves. Articles show under an issue when they carry its tag,
  for example "November-December 2026".
