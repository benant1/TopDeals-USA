# Amazone — Admin + API

This workspace contains a static frontend and a minimal Node.js + Express backend to store products in Postgres.

Quick start:

1. Install dependencies:

```bash
npm install
```

2. Put your Postgres connection string in `.env` as `DATABASE_URL` (already present if you provided it).

3. Run the server:

```bash
npm run dev
```

This serves the static files and exposes API endpoints under `/api/*`:
- `GET /api/products`
- `POST /api/products` (create)
- `PUT /api/products/:id` (update)
- `DELETE /api/products/:id` (delete)
- `POST /api/import` (replace products)
- `GET /api/export` (download products JSON)

Admin UI: open `admin.html` to manage products. Public site: `index.html`.

Security note: `.env` contains database credentials — keep it private and do not commit to public repositories.
