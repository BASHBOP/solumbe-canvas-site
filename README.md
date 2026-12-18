# Solumbe Canvas website

The public website for [Solumbe Canvas](https://github.com/BASHBOP/solumbe-canvas), the desktop app for reviewing what your coding agent changed.

It is an [Astro](https://astro.build) site served by the Node adapter, packaged as one Docker image and deployed with [Coolify](https://coolify.io). Pages are prerendered at build time; routes that need the server (such as `/healthz`) opt out with `export const prerender = false`. Postgres arrives in a later PR, for download stats, the waitlist, accounts and the docs and blog editor.

## Develop

Requires Node 24 (see `.nvmrc`).

```bash
npm ci
npm run dev
```

The site runs at http://localhost:4321.

| Script                 | What it does                                                         |
| ---------------------- | -------------------------------------------------------------------- |
| `npm run dev`          | Astro dev server with reload                                         |
| `npm run build`        | Build to `dist/` (prerendered pages plus the Node server)            |
| `npm start`            | Serve the built site with `node dist/server/entry.mjs`               |
| `npm run lint`         | ESLint, including `.astro` files                                     |
| `npm run format:check` | Prettier                                                             |
| `npm run typecheck`    | `astro check`                                                        |
| `npm test`             | Vitest: page rendering, the health route and the landing script      |
| `npm run smoke`        | Start the built server and check every page, link and asset is a 200 |
| `npm run quality`      | All of the above, in order. CI runs this on every PR                 |

## Layout

```
src/pages/          routes: index, docs/getting-started, healthz
src/layouts/        the shared page shell
src/styles/         site.css
src/scripts/        landing page behaviour (walkthrough viewer, star badge, contours)
public/assets/      images, the walkthrough video and the sample diff
tests/              Vitest tests
scripts/smoke.mjs   link and asset check against a running server
```

## Deploy with Coolify

1. In Coolify, add a resource from this GitHub repository and choose the **Dockerfile** build pack.
2. Set the port to `4321` and the health check path to `/healthz`.
3. Set `SITE_URL` to the public URL (used for canonical links). `HOST` and `PORT` already default to `0.0.0.0` and `4321` in the image.
4. Turn on automatic deploys for `main`.

CI builds the same image and smoke-tests the running container, so a green PR means the image Coolify builds will start and serve the site.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
