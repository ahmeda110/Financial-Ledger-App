# Ledger v3 — Financial Intelligence Platform

> Obsidian Terminal aesthetic. Bloomberg-grade data. AI-powered insights.

## Quick Start

```bash
# 1. Install
npm install

# 2. Set up AI (free)
cp .env.example .env.local
# → Edit .env.local and add your Gemini key

# 3. Run
npm run dev
# → http://localhost:5173
```

## Getting Your Free AI Key

**Google Gemini (FREE — recommended):**
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Click **"Create API key in new project"**
4. Copy the key (starts with `AIza...`)
5. Paste it in `.env.local`:
   ```
   VITE_GEMINI_API_KEY=AIzaSy...
   VITE_AI_PROVIDER=gemini
   ```
6. Restart the dev server (`npm run dev`)

**Anthropic Claude (pay-per-use):**
1. Go to https://console.anthropic.com
2. Sign up → API Keys → Create Key
3. Add $5 credit
4. In `.env.local`:
   ```
   VITE_ANTHROPIC_API_KEY=sk-ant-...
   VITE_AI_PROVIDER=claude
   ```

## Project Structure

```
src/
├── pages/
│   ├── Dashboard/      # Hero orb, health score, net worth
│   ├── Transactions/   # Full CRUD with filters
│   ├── Budget/         # Per-category tracking + inline edit
│   ├── Analytics/      # Time-range charts, monthly table
│   ├── Timeline/       # Month/year collapsible view
│   ├── Goals/          # Goal cards with contribution
│   ├── Debt/           # Debt payoff calculator
│   └── AI/             # Sage AI chat with context injection
├── components/
│   ├── ui/             # Design system (Card, Btn, Input, etc.)
│   ├── charts/         # Recharts wrappers
│   ├── three/          # Three.js: WealthOrb, FloatingGrid
│   ├── layout/         # Sidebar, Header
│   └── modals/         # AddTransactionModal
├── store/              # Zustand with persistence
├── utils/
│   ├── finance.ts      # Pure analytics functions
│   ├── ai.ts           # Gemini/Claude AI service
│   └── constants.ts    # Categories, seed data
├── types/              # TypeScript domain model
└── styles/
    └── globals.css     # Obsidian Terminal design system
```

## Design System

- **Accent**: `#00ff87` — Acid green (wealth, precision, growth)
- **Display font**: Bebas Neue (brutal, futuristic headers)
- **Body font**: Outfit (clean, readable)
- **Data font**: JetBrains Mono (numbers, code, labels)
- **Three.js**: Particle sphere on Dashboard + grid background
- **Theme**: Dark (default) / Light — toggled from sidebar

## Build for Production

```bash
npm run build
# Output: dist/ — deploy to Vercel, Netlify, or any static host

# Vercel one-liner:
npx vercel --prod
```
