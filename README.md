# 🎨 Kids Coloring Book Generator

AI-powered coloring book generator — runs on Vercel, uses Claude to draw SVG pages.

## Deploy to Vercel

### 1. Install Vercel CLI
```bash
npm i -g vercel
```

### 2. Deploy
```bash
cd coloring-book
vercel
```
Follow the prompts. When asked about settings, accept all defaults.

### 3. Set your Anthropic API key
After deploy, go to your Vercel dashboard → Project → Settings → Environment Variables:

```
ANTHROPIC_API_KEY = sk-ant-...your key...
```

Or via CLI:
```bash
vercel env add ANTHROPIC_API_KEY
```

### 4. Redeploy to apply env vars
```bash
vercel --prod
```

## Project Structure
```
coloring-book/
├── index.html          # Frontend app
├── api/
│   └── generate.js     # Serverless proxy for Anthropic API
└── vercel.json         # Routing config
```

## How it works
1. Enter a topic + page count + style
2. Claude generates scene ideas, then draws each page as a black-outline SVG
3. Download SVGs or push them to Canva

## Pushing to Canva
Each page has a 🎨 button that:
1. Downloads the SVG file to your computer
2. Opens Canva in a new tab
3. You upload the SVG via Canva's "Upload" feature → use as a design element
# coloring-books
