# API Alchemist ⚗️

Turn free public APIs into AI-powered, monetizable micro-tools — without writing code.

API Alchemist lets anyone describe an idea in plain English (e.g. *"a tool that
takes a city and gives me the weather plus a fun activity suggestion"*) and
get back a working pipeline that chains together free public APIs (from the
[public-apis](https://github.com/public-apis/public-apis) ecosystem), wraps
the result with an AI-generated summary, and can be published to a
Marketplace with its own shareable link and instant API endpoint.

## ✨ Features

- **AI Studio** — describe an idea, get a generated workflow (inputs, API
  steps, AI summary, outputs) you can immediately test.
- **Free API Registry** — a curated, no-key catalog of public APIs (weather,
  geocoding, crypto, FX, trivia, quotes, animals, name predictors, etc.),
  browsable in `/explore`.
- **Workflow Engine** — a small, dependency-free executor (`lib/workflow/executor.ts`)
  that resolves `{{input.x}}` / `{{steps.id.field}}` templates, calls each API
  in sequence, and optionally summarizes results with an LLM.
- **Marketplace** — browse and run community-published tools, free or paid
  per run.
- **Dashboard** — usage stats, your tools, and recent activity.
- **CORS-safe proxy** — `/api/proxy` allowlists upstream hosts so client-side
  previews never hit browser CORS errors.

## 🧱 Tech stack

- [Next.js 14](https://nextjs.org/) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) for the glassmorphism / neon UI
- [Supabase](https://supabase.com/) for auth, workflow storage, and usage logs
- [OpenAI API](https://platform.openai.com/) (optional) for the AI planner
  and per-run summaries — the app degrades gracefully to canned example
  workflows if `OPENAI_API_KEY` is not set
- [lucide-react](https://lucide.dev/) icons, [framer-motion](https://www.framer.com/motion/)

## 🚀 Getting started

```bash
npm install
cp .env.local.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, OPENAI_API_KEY, etc.
npm run dev
```

Visit `http://localhost:3000`.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | for auth/storage | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | for auth/storage | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | for server-side writes | Supabase service role key |
| `OPENAI_API_KEY` | optional | Powers the AI planner & summaries. Without it, the Studio falls back to example workflows and skips AI summaries. |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET` | optional | For paid-per-run Marketplace tools |

### Database

Run the migration in `supabase/migrations/0001_init.sql` against your
Supabase project (via the SQL editor or `supabase db push`) to create:

- `profiles` — user display info
- `workflows` — saved/published workflow definitions
- `workflow_runs` — usage log used for analytics & billing, with a trigger
  that increments `workflows.run_count`

## 🗂 Project structure

```
app/
  page.tsx                  Landing page
  dashboard/page.tsx        User dashboard
  studio/page.tsx           AI workflow builder + test runner
  explore/page.tsx          Free API registry browser
  marketplace/page.tsx      Published tools marketplace
  api/
    ai/generate-workflow/   POST { idea } -> AI-generated Workflow JSON
    workflows/run/          POST { workflow, input } -> WorkflowRunResult
    proxy/                  GET ?url=... allowlisted CORS proxy
components/
  site-header.tsx
  ui/                        Button, Card, Badge primitives
lib/
  registry/apis.ts           Free API catalog + types
  workflow/
    executor.ts              Template resolver + API runner + AI summary
    examples.ts               Seed/example workflows (Marketplace + fallback)
  ai/planner.ts               AI prompt -> Workflow JSON (with fallback)
  supabase/{client,server}.ts Supabase helpers
types/index.ts                 Shared Workflow / run types
supabase/migrations/0001_init.sql
```

## 🔌 Adding new APIs to the registry

Add an entry to `API_REGISTRY` in `lib/registry/apis.ts`:

```ts
{
  id: 'my-free-api',
  name: 'My Free API',
  category: 'Utilities',
  description: '...',
  baseUrl: 'https://api.example.com',
  path: '/v1/thing/{id}',
  method: 'GET',
  auth: 'none',
  params: [{ name: 'id', type: 'string', required: true }],
  outputFields: [{ key: 'value', path: 'data.value', description: '...' }],
}
```

The AI planner, Studio pipeline view, and executor will pick it up
automatically. Remember to add its hostname to `ALLOWED_HOSTS` in
`app/api/proxy/route.ts` if it needs to be called client-side.

## 📦 Deployment

Designed for [Vercel](https://vercel.com/): connect the repo, add the env
vars above, and deploy. No build-time secrets are required for a working demo
(the AI planner and summaries fall back to static examples without
`OPENAI_API_KEY`).

## 📜 License

MIT — built on top of the community-maintained
[public-apis](https://github.com/public-apis/public-apis) list. Always check
each individual API's terms of service before using it in production.
