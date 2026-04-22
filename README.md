# Bridgr

The product launch trustpad. AI-native market intelligence meets real-time creator feedback.

## Local Development

### Prerequisites

- Node.js >= 20
- pnpm >= 10
- Supabase CLI (`brew install supabase/tap/supabase`)

### Setup

```bash
# Install dependencies
pnpm install

# Copy env file and fill in your keys
cp apps/web/.env.example apps/web/.env.local

# Start Supabase locally
supabase start

# Start the dev server
pnpm dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Next.js dev server |
| `pnpm build` | Production build |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm test` | Run unit tests (Vitest) |
| `pnpm test:e2e` | Run E2E tests (Playwright) |

### Project Structure

```
bridgr/
  apps/web/          Next.js app (App Router)
  packages/ui/       Shared shadcn components
  packages/types/    Shared TypeScript types
  supabase/          Migrations, RLS policies, seed data
  docs/              Source documentation
  specs/             SDD and per-spec docs
```

### Design Tokens

All colours are defined as CSS variables in `apps/web/app/globals.css`. No inline hex codes anywhere in the codebase.

### Fonts

- **Plus Jakarta Sans** : body, forms, labels
- **Playfair Display** : serif headlines, large numbers, product names
- **DM Mono** : data values, codes, timestamps, scores
