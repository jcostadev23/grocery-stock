# Grocery Stock

A React, TypeScript, and Vite application for managing household grocery stock.

## Run with Docker

Start the production app with Docker Compose:

```sh
docker compose up --build
```

Open [http://localhost:8083](http://localhost:8083). Stop the app with `Ctrl+C`, or run `docker compose down` in another terminal.

The production image builds the app with Node.js and serves the static files with Nginx.
The production build uses the `/grocery/` base path, so the reverse proxy must expose the app under that path.

## Run locally

Requires Node.js and npm.

```sh
npm ci
npm run dev
```

Create a production build locally with `npm run build`. Its asset URLs are prefixed with `/grocery/`.
