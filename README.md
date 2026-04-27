# AI Content Strategy & Decision System

A Next.js 14 web application that generates, compares, and recommends social content strategies using Google Gemini.

## Product Snapshot

This app helps creators and marketers move from idea to execution with:

- 3 distinct strategy variations: `emotional`, `educational`, `viral`
- Decision-first output: best strategy, score comparison, and final recommendation
- Optimized final caption + hashtag set
- Compact **7-Day Future Content Plan** (best strategy first, expandable for other strategies)
- History, copy actions, and lightweight feedback loop

Supported platforms:

- Instagram
- TikTok
- Twitter / X
- LinkedIn

## Feature Highlights

- Advanced input controls: topic, audience, platform, tone, language, and optional keywords
- Decision header with best strategy highlight
- Comparison table (`Type`, `Score`, `Hook`, `CTA`)
- Final output card (caption, hashtags, execution guidance, risk note)
- Future content planning section:
  - Best strategy 7-day plan shown by default
  - Expandable plans for the other two strategies
- Soft validation warnings when model output quality is partial (instead of blocking users)
- Local history (max 5 records) and one-click restore
- Copy actions for caption, hashtags, optimized output, and summary
- Feedback endpoint (`Helpful` / `Not helpful`) with structured logging

## Architecture

1. User submits planner form on `/`
2. Frontend sends `POST /api/generate`
3. API route builds prompt in `lib/prompt.ts`
4. Gemini call executes via `lib/gemini.ts`
5. Route parses and normalizes model JSON
6. Frontend renders decision output with compatibility fallback modes

High-level flow:

`UI -> /api/generate -> prompt builder -> Gemini -> normalized { data: ... } -> result panel`

## Tech Stack

- Next.js 14 (App Router)
- TypeScript (strict mode)
- Tailwind CSS
- Google Gemini API via `@google/generative-ai`
- React hooks (`useState`, `useEffect`) for client state

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local`:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

Notes:

- `GEMINI_MODEL` is optional. Default is `gemini-2.5-flash`.
- Never commit real API keys.
- API keys are used server-side only.

3. Run development server:

```bash
npm run dev
```

4. Open:

`http://localhost:3000`

## Scripts

- `npm run dev` - start local development
- `npm run lint` - run Next.js lint checks
- `npm run build` - build production bundle
- `npm run start` - run production server

## API Response Format

Successful `POST /api/generate` responses use a stable envelope:

```json
{
  "data": {
    "variations": [
      {
        "type": "emotional",
        "caption": "string",
        "hashtags": ["#tag1", "#tag2"],
        "engagement_score": 8.2,
        "hook_strength": 8.0,
        "CTA_strength": 7.6,
        "reasoning": "string",
        "weaknesses": "string",
        "style_identity": "string",
        "improvement_suggestions": ["string"],
        "content_plan": [
          { "day": "Day 1", "idea": "string" },
          { "day": "Day 2", "idea": "string" }
        ]
      }
    ],
    "best_variation_index": 0,
    "decision_basis": "string",
    "trade_off_analysis": ["string", "string"],
    "optimized_caption": "string",
    "optimized_hashtags": ["#tag1", "#tag2"],
    "expected_score_after_optimization": 8.9,
    "final_recommendation": "string",
    "execution_steps": ["string", "string"],
    "execution_tip": "string",
    "risk_note": "string",
    "confidence_level": "medium",
    "validation_status": "passed",
    "validation_issues": []
  }
}
```

Compatibility:

- The app still supports previous and legacy response schemas during transition.

## Project Structure

```text
app/
  api/
    feedback/
      route.ts
    generate/
      route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  planner/
    HistoryPanel.tsx
    InputPanel.tsx
    ResultPanel.tsx
hooks/
  useContentGenerator.ts
  useCopyFeedback.ts
  useHistory.ts
lib/
  content-config.ts
  content-types.ts
  gemini.ts
  logger.ts
  prompt.ts
  result-utils.ts
```

## Deployment (Vercel)

Deploy to Vercel and set:

- `GEMINI_API_KEY`
- `GEMINI_MODEL` (optional)

Use the same values from local `.env.local`.

## Common Issues

- `quota exceeded` / `429`:
  - check Gemini project quota and billing
  - retry after rate limit window
- `model not found`:
  - set `GEMINI_MODEL` to a supported model
- `soft_failed` validation status:
  - output is still usable, but some strategy constraints were only partially satisfied
