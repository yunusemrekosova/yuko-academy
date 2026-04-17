# AI with YUKO Academy

A gamified web app where members of the AI with YUKO community complete short missions that teach them how to use Claude.ai's newest features. Each mission sends you into Claude.ai to actually use a feature, then asks you to paste proof back. Claude grades your proof and awards XP on a pass.

## Running locally

```bash
npm install
cp .env.example .env.local   # then open .env.local and add your Anthropic API key
npm run dev                  # http://localhost:3000
```

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS |
| UI primitives | shadcn/ui |
| LLM | `@anthropic-ai/sdk` — `claude-sonnet-4-5` |
| Storage | `localStorage` (no database) |
| Deploy | Vercel |

## Environment variables

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key — funds all validation calls |

## Full build plan

See [PLAN.md](./PLAN.md) for the complete task breakdown, mission content, and architecture decisions.
