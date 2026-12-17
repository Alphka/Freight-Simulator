# Freight Simulator

Freight Simulator is a Next.js (App Router) prototype, deployed on Vercel, that calculates the freight price of an order for a fictitious company (a SENAI course assignment). The user fills in an order form and gets a result page with the address, the products and the freight breakdown. The interface is in Brazilian Portuguese only and there is no database.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Commands

Package manager is **pnpm** (`packageManager` pins 12.x; `engines` requires pnpm `>=12.0.0 <13.0.0`).

```bash
pnpm dev        # next dev
pnpm build      # next build
pnpm lint       # eslint (cached) + cspell over the whole repo
pnpm lint:fix   # eslint --fix only (does NOT run cspell)
pnpm tsc        # next typegen && tsc — type-check (noEmit)
```

There is no test suite. CI (`.github/workflows/ci.yml`) runs tsc, lint and build on pushes to `main` and on pull requests.

After `next build`/`dev`/`typegen`, Next can rewrite `tsconfig.json` with two-space indentation; restore the tab formatting before committing, keeping any real content it adds (`plugins`, `.next/types` entries in `include`).

## Architecture

- `src/app/page.tsx` renders the order form (`components/FreightForm.tsx`, `ProductRow.tsx`); `src/app/fulfilled/` is the result page. The registered cities, prices and limits are in `src/app/data.ts` (types in `types.ts`).
- `src/app/helpers/` has `validation.ts` (the form rules, including the postal code of the chosen city), `cepMask.ts` (IMask) and `fetchCep.ts`, which looks up Montes Claros postal codes in the public ViaCEP API.
- The freight is the sum of the distance, insurance, toll and cubage costs plus the minimum service price; the number of trucks grows when the order exceeds the truck volume. The rules are in the README.
- **Cache Components** (`cacheComponents`) are enabled in `next.config.ts`.
- **Security headers** are set in `next.config.ts` `headers()`; the CSP `connect-src` lists `https://viacep.com.br`, so a new external host has to be added there.

## Styling

Tailwind CSS **v4**, configured CSS-first (no `tailwind.config`): `src/app/globals.css` imports `tailwindcss` and defines the project tokens. Everything else uses utility classes, linted by `eslint-plugin-better-tailwindcss`.

## Code conventions

ESLint (`eslint.config.ts`: typescript-eslint strict, unicorn, sonarjs, react, react-hooks, jsx-a11y, regexp, n, @stylistic, unused-imports, @next/eslint-plugin-next, better-tailwindcss and `eslint-plugin-ordering-conventions`) checks the code; run `pnpm lint:fix` rather than hand-sorting. Tabs, LF, double quotes, no semicolons, no space between control keywords and parens (`if(x){`). Interfaces are PascalCase prefixed with `I`. Type-only imports use `import type`.

cspell checks English and Portuguese (`@cspell/dict-pt-br`); add legitimate unknown words to `.cspell.json` → `words`.
