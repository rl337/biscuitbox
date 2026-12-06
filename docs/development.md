# Development

Phase 0 scaffold for the BiscuitBox monorepo. The browser host UI is an
explicitly labelled **temporary test harness**. It is not a production skin and
must not be treated as a BiscuitBox skin contract. Production appearance waits
on the Unchartable SVG Skin Pack (see the root README).

## Requirements

- Node.js 22+
- [pnpm](https://pnpm.io/) 10.x (see root `packageManager`)

## Packages

| Path | Package | Role |
|---|---|---|
| `apps/host` | `@biscuitbox/host` | Vite desktop host + temporary UI |
| `apps/harness` | `@biscuitbox/harness` | Headless registry/adapter smoke check |
| `packages/sdk` | `@biscuitbox/sdk` | Biscuit registration interfaces |
| `packages/adapters` | `@biscuitbox/adapters` | Spiro/voice adapter stubs (mocks labelled) |
| `packages/chatbot` | `@biscuitbox/chatbot` | First Chatbot biscuit placeholder |

## Commands

```bash
pnpm install
pnpm run check          # typecheck + lint + test
pnpm run dev            # temporary host UI at http://127.0.0.1:5173
pnpm --filter @biscuitbox/harness start
pnpm --filter @biscuitbox/host build
```

## Temporary UI policy

- Banner and copy must keep saying the UI is temporary.
- Do not invent skin manifests, SVG symbol packs, or token schemas here.
- Command-bus work belongs in Phase 1; keep Phase 0 stubs minimal.
