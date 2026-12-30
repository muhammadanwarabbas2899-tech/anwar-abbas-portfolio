# Deployment notes

## Cloudflare Pages

- Pages project: `anwar-abbas-portfolio`
- Production branch: `main`
- Pages URL: `https://anwar-abbas-portfolio.pages.dev`
- Build command: `npm run build`
- Output directory: `dist`
- D1 binding: `DB`
- D1 database: `anwar-portfolio-db`
- D1 database ID: `fb5fb717-6c27-4e26-b5ff-5147b1728fbb`

The D1 binding is attached to both preview and production Pages environments.

## Required admin secret

The admin endpoint intentionally fails closed until `ADMIN_PASSWORD` is configured as a Cloudflare Pages secret. Set it in the Pages project settings under **Settings → Variables and Secrets → Production** (and Preview if you use preview deployments). Choose a unique password of at least 16 characters. Do not store it in Git.

## First deployment checklist

1. Confirm Cloudflare Pages has completed its first build from the `main` branch.
2. Confirm the public endpoint `/api/public` returns the seeded projects.
3. Set `ADMIN_PASSWORD` as a secret.
4. Open `/admin`, sign in, and test creating a draft project.
5. Submit one contact message and one review; verify both appear in the admin inbox and moderation queue.

## Database

The migration file is `migrations/0001_initial.sql`. It creates projects, reviews, messages, admin sessions, and rate-limit tables and inserts the three initial project records.
