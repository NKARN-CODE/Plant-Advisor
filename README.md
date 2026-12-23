# Plant Advisor — Mumbai

AI-powered plant recommendations for Mumbai streets. Upload a photo, answer 5 questions, get ranked plant suggestions.

## Features

- **Photo analysis** — AI detects up to 3 planting spots on your street photo
- **Smart matching** — Rule-based algorithm ranks 50 Mumbai-suitable plants
- **Three plant types** — Trees, bushes, and potted plants
- **Safety first** — Built-in warnings about wires, pipes, and verification needed
- **Privacy focused** — Photos never stored, API keys server-side only
- **Offline-capable** — Matching runs entirely in the browser

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Phosphor React
- **Database**: Supabase (PostgreSQL)
- **AI**: NVIDIA Nemotron 3.5 Super VL 120B (Vision-Language)
- **Hosting**: Vercel (static + serverless functions)
- **Testing**: Vitest

## Quick Start

### Prerequisites

- Node.js 18+
- NVIDIA API key (from https://build.nvidia.com/) OR self-hosted Nemotron endpoint
- Supabase project

### Installation

```bash
# Clone and install
cd plant-advisor
npm install

# Copy environment template
cp .env.example .env.local

# Fill in your keys in .env.local
# NVIDIA_API_KEY=your_nvidia_key
# VITE_SUPABASE_URL=https://...
# VITE_SUPABASE_ANON_KEY=eyJ...

# Start dev server
npm run dev
```

Open http://localhost:5173

### Supabase Setup

1. Create a new Supabase project
2. Run the SQL from `supabase/schema.sql` in the SQL Editor
3. Insert the 50 plants from `src/data/plants.json` (or use the dashboard)
4. Enable Row Level Security with public read policy

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard:
# ANTHROPIC_API_KEY, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
```

## Project Structure

```
plant-advisor/
├── api/
│   └── analyze.js          # Vercel serverless function (AI vision)
├── src/
│   ├── data/
│   │   └── plants.json     # 50 Mumbai plants (20 trees, 20 bushes, 10 potted)
│   ├── screens/
│   │   ├── StartScreen.jsx # Photo upload + 5 questions
│   │   ├── SpotScreen.jsx  # Photo with marked spots
│   │   └── ResultScreen.jsx# Ranked plant cards
│   ├── match.js            # Pure matching algorithm (tested)
│   ├── match.test.js       # Vitest unit tests
│   ├── supabase.js         # Supabase client
│   ├── App.jsx             # Main app with screen routing
│   ├── main.jsx            # Entry point
│   └── index.css           # Tailwind + Auroramorphism design system
├── index.html
├── tailwind.config.js
├── vercel.json
└── package.json
```

## Design System: Auroramorphism

A plant-inspired organic glow aesthetic:
- **Colors**: Forest greens, emerald accents, bioluminescent glow (`#00ff88`)
- **Surfaces**: Glassmorphism with organic radial gradients
- **Motion**: Spring animations, floating elements, pulse glows
- **Typography**: Space Grotesk (headings) + DM Sans (body)
- **Dark mode**: Automatic via `prefers-color-scheme`

## Matching Algorithm

Pure function in `src/match.js` — no side effects, fully testable:

1. **Filter** by type, water need, sun need, waterlogging, canopy width, wire height, coastal tolerance
2. **Score** survivors: Native (+3), Low root risk (+2), Medium root risk (+1), Fast growth (+1)
3. **Sort** by score desc, then alphabetically
4. **Fallback** to bush → potted if no matches

## Plant Data

50 plants curated for Mumbai:
- 20 Trees (Neem, Banyan, Gulmohar, Rain Tree, etc.)
- 20 Bushes (Hibiscus, Bougainvillea, Ixora, Oleander, etc.)
- 10 Potted (Money Plant, Snake Plant, ZZ Plant, Peace Lily, etc.)

Each plant has 14 attributes covering display, filtering, and ranking.

## Testing

```bash
# Run tests
npm test

# Run with UI
npm test -- --ui
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm test` | Run Vitest tests |

## Safety & Privacy

- **No photo storage** — images held in memory for single request
- **EXIF stripping** — browser resize removes location data
- **Server-side AI key** — Anthropic key never touches browser
- **Public read-only DB** — Supabase RLS prevents writes
- **Rate limiting** — Vercel function limits protect AI budget
- **Required warning** — Every result shows "Check wires and pipes before planting"

## License

MIT — Feel free to use for your city's greening initiatives.

---

*Built for Mumbai. Designed with 🌿 for greener streets.*