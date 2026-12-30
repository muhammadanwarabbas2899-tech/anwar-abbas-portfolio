# Anwar Abbas — Personal Portfolio

A modern, responsive personal portfolio and content platform built from scratch.

## Stack

- React + TypeScript + Vite
- Motion for React and Lucide icons
- Cloudflare Pages Functions
- Cloudflare D1 for projects, visitor reviews, contact messages, sessions, and rate limits
- GitHub Actions build workflow

## Local development

```bash
npm install
npm run dev
```

The static site can be previewed without a database, but API-backed contact, reviews, assistant answers, and the admin workspace require the D1 binding.

## Cloudflare setup

This repository is configured for the dedicated Cloudflare Pages project `anwar-abbas-portfolio` and D1 database `anwar-portfolio-db`.

- Build command: `npm run build`
- Build output: `dist`
- Production branch: `main`
- D1 binding name: `DB`

The database migration is in `migrations/0001_initial.sql`. The production database is created separately; do not bind this portfolio to the Sixora or Dawn databases.

Set the admin password as a Cloudflare Pages secret named `ADMIN_PASSWORD`. Use a unique password of at least 16 characters. Never commit it or place it in `wrangler.toml`.

## Features

- Responsive public portfolio with selected projects and about/capabilities sections.
- Projects loaded from D1, with admin create/edit/publish/delete controls.
- Contact form with server-side validation, rate limiting, honeypot protection, and a private D1 inbox.
- Visitor reviews stored as pending until explicitly approved in the admin dashboard.
- Curated Ask Anwar assistant grounded in the published portfolio facts. It is not represented as a generative AI service.
- Admin authentication using an HttpOnly, Secure (on HTTPS), SameSite=Strict session cookie, hashed session tokens, and D1-backed login throttling.
- No third-party analytics, paid AI APIs, payment flow, or customer account registration.

## Admin

Open `/admin` after the Pages project and database binding are deployed. Configure `ADMIN_PASSWORD` before signing in.

## Validation

```bash
npm run typecheck
npm run build
```

Content deliberately avoids fabricated client results, testimonials, credentials, employment history, and performance claims.
