# RifData Atlas

Marketing site and Quality portal for **RifData Atlas** — premium, legally
compliant speech datasets for **Tarifit** and **Moroccan Darija**, built for
next-generation AI.

## Stack

- **React 18 + TypeScript + Vite 5**
- **Tailwind CSS** + shadcn/ui components
- **React Router 6** (SPA), **Vitest** + Testing Library
- Forms delivered via **EmailJS** to `info@rifdata.com`

## Local development

Requires **Node.js 22**.

```bash
npm ci
cp .env.example .env   # fill in the EmailJS keys
npm run dev            # http://localhost:8080
```

### Scripts

| Command           | Description                        |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Start the Vite dev server          |
| `npm test`        | Run the Vitest suite               |
| `npm run typecheck` | Type-check with `tsc -b`         |
| `npm run build`   | Production build into `dist/`      |
| `npm run lint`    | ESLint over the repo               |

## Environment variables

See [`.env.example`](.env.example). The same EmailJS service/template powers
both the quote form on `/contact` and the Quality Portal access-request form.

## Quality Portal access (`/quality`)

On load, an entry gate (`QualityGatewayModal`) covers the site, as it
was before: authorized partners enter with a direct access key
(verified server-side), and new institutions submit an access request
with a corporate email, which is emailed to `info@rifdata.com`
(`src/lib/accessRequest.ts`). `/quality` additionally keeps its own
route guard. There are **no passwords in the client bundle**.

> ⚠️ The route guard in `App.tsx` is a UX gate only — a static SPA cannot
> hide its own bundle. Real enforcement must be server-side (Vercel).
> The recommended setup (one-time-code API + HttpOnly cookie + middleware)
> is documented in [`docs/QUALITY_ACCESS.md`](docs/QUALITY_ACCESS.md).

Previously committed access passwords must be treated as compromised and
rotated wherever they were reused.

## Deployment

Deployed on **Vercel** (see the Vercel project settings for environment
variables and domains). `npm run build` produces the static `dist/` output.
