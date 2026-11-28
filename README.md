# Diona Digital Labs on Vercel

Next.js application with a public program page and registration API, plus a separate authenticated dashboard at `/admin`. Supabase Postgres stores registrations and Supabase Auth verifies administrator credentials.

## Set up Supabase

1. Create a Supabase project. Run `supabase/migrations/0001_registrations.sql` once in its SQL Editor, or apply it through your normal migration pipeline.
2. In Authentication → Users, create and confirm the admin account for `trydiona@gmail.com`. Set a strong unique password using Supabase. Disable new user sign-ups in Auth settings because students register through the application form and do not need an Auth account.
3. In Connect, copy the transaction pooler URI with its real database password. URL-encode special characters in the password and use an encrypted connection (`sslmode=require`). Keep the URI on the server.
4. If the original Cloudflare D1 database has registrations, export the full registrations table privately and import its records into the new table before switching the student URL. Normalize duplicate keys and represent the D1 consent integer as a PostgreSQL boolean. Preserve IDs and timestamps. Compare row counts and status totals after import. Rate-limit state does not need to migrate. Keep the export out of source control.

## Deploy to Vercel

1. Push this directory to a private repository. Import it into Vercel as a Next.js project and select Node.js 22 or a later supported version.
2. Configure these variables in Vercel for Production. Use a separate Supabase test project for Preview when possible.

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Supabase transaction pooler connection URI |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `ADMIN_EMAILS` | `trydiona@gmail.com` |

3. Deploy and set the site's production URL under Supabase Authentication → URL Configuration. Open `/admin` and use the credentials created in Supabase.
4. Test on the preview or test database. Submit an application, verify that it appears in the dashboard, and try a duplicate, a status change, CSV export and anonymous access to the dashboard and its API. Share the production URL only after the destination data and administrator access have been checked.

## Local development

Use Node.js 22.13 or newer. Run `npm ci`, copy `.env.example` to `.env.local`, provide test Supabase settings and run `npm run dev`. `npm run build` produces the production build. Use `npm run typecheck` after generating Next.js types with a build or dev run.
