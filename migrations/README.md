# D1 migrations

Create the D1 database named `anwar-portfolio-db`, replace the placeholder `database_id` in `wrangler.toml`, then apply:

```bash
npx wrangler d1 create anwar-portfolio-db
npx wrangler d1 migrations apply anwar-portfolio-db --remote
```

Configure the admin password as a Cloudflare Pages secret:

```bash
npx wrangler pages secret put ADMIN_PASSWORD --project-name anwar-abbas-portfolio
```

Use a unique password with at least 16 characters. Never place it in source code or commit it.

For local development, use `--local` instead of `--remote` when applying migrations.