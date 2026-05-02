# Reflection Agent

Reflection Agent is a white, editorial-style research assistant built with Next.js. It turns a topic into a structured brief, critiques that brief, and optionally rewrites it into a tighter final draft.

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS 4
- Gemini API via a Next.js Route Handler

## Local development

1. Install dependencies:

```bash
npm install
```

2. Create a local env file:

```bash
cp .env.example .env.local
```

3. Set `GEMINI_API_KEY` in `.env.local`.

4. Start the app:

```bash
npm run dev
```

Open `http://127.0.0.1:3000` or the port shown by Next.js.

## Environment variables

The deployed app prefers calling Gemini directly, which makes it easy to run on Vercel as a single project.

- `GEMINI_API_KEY`: Preferred Gemini API key for production and local development
- `GOOGLE_API_KEY`: Optional fallback name if that is how your key is already stored
- `GEMINI_MODEL`: Optional model override. Defaults to `gemini-3-flash-preview`
- `BACKEND_URL`: Optional legacy fallback to a separate backend service if no Gemini API key is set

## Deploying to Vercel

This app is Vercel-ready as a single Next.js project.

1. Import the repo into Vercel.
2. Add `GEMINI_API_KEY` in Project Settings -> Environment Variables.
3. Deploy.

The API route uses `export const maxDuration = 60` so the multi-pass agent flow has enough time to complete on Vercel route handlers.

## Notes

- `fast` mode produces a single draft.
- `deep` mode produces a draft, critique, and revised final brief.
- The older Python backend is no longer required for deployment.
