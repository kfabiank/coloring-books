# 🎨 Coloring Book Generator - Vercel Edition

Professional AI-powered coloring book illustration generator with a beautiful web dashboard.

## Features

✨ **Web Dashboard** - Beautiful, intuitive UI for managing generations
🚀 **Real-Time Progress** - Watch generation progress in real-time
🤖 **AI-Powered** - Uses fal.ai for high-quality image generation
☁️ **Serverless** - Deploy to Vercel with zero server management
💾 **Auto Storage** - Generated images stored in Vercel Blob
📊 **Tracking** - Quality scores and generation history
⚡ **Fast** - Generate 30 pages in 10-15 minutes

## Tech Stack

- **Frontend**: Next.js + React + Tailwind CSS
- **Backend**: Next.js API Routes
- **Image Generation**: fal.ai
- **Storage**: Vercel Blob
- **Deployment**: Vercel

## Quick Start

### 1. Local Development

```bash
# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local
# Edit .env.local and add your FAL_API_KEY

# Run development server
npm run dev

# Visit http://localhost:3000
```

### 2. Deploy to Vercel

```bash
# Option A: Git-based deployment (recommended)
git push origin main

# Option B: Use Vercel CLI
npm i -g vercel
vercel

# Option C: Manual upload
# Visit https://vercel.com/new and upload folder
```

### 3. Configure Environment Variables in Vercel

1. Go to Project Settings → Environment Variables
2. Add: `FAL_API_KEY=your_key_here`
3. Enable Vercel Blob Storage in Storage tab
4. Redeploy

## API Endpoints

### `POST /api/generate`

**Start generation:**
```json
{
  "action": "start",
  "pageRange": [1, 30]
}
```

**Check status:**
```json
{
  "action": "status",
  "sessionId": "session-123456"
}
```

**Response:**
```json
{
  "status": "generating",
  "progress": 5,
  "total": 30,
  "results": [
    {
      "page": 1,
      "title": "Butterfly on a Flower",
      "status": "success",
      "url": "https://blob-url.com/image.png"
    }
  ],
  "errors": [],
  "elapsed": 45
}
```

## Project Structure

```
vercel-app/
├── pages/
│   ├── index.tsx           # Main dashboard UI
│   ├── _app.tsx           # App wrapper
│   └── globals.css        # Global styles
├── api/
│   └── generate.ts        # Generation logic
├── public/                # Static assets
├── package.json           # Dependencies
├── next.config.js         # Next.js config
├── tsconfig.json          # TypeScript config
└── README.md              # This file
```

## Configuration

### Environment Variables

```env
FAL_API_KEY=your_fal_api_key
NEXT_PUBLIC_MAX_PAGES=30
NEXT_PUBLIC_MODEL=fal-ai/flux
```

### Customize Prompts

Edit the `PROMPTS` array in `api/generate.ts`:

```typescript
const PROMPTS = [
  {
    page: 1,
    title: "Your Title",
    prompt: "Your custom prompt..."
  },
  // ... more prompts
]
```

### Change Models

In `api/generate.ts`, change the fal.ai endpoint:

- `fal-ai/flux` - High quality (default)
- `fal-ai/stable-diffusion-3` - Fast & economical
- `fal-ai/flux-pro` - Highest quality

## Monitoring

### View Logs

```bash
# Vercel CLI
vercel logs

# Or in Vercel Dashboard
# Project → Deployments → Select deployment → Logs
```

### Check Usage

- **fal.ai**: Visit dashboard.fal.ai to check credits
- **Vercel**: Check Project Analytics for bandwidth/requests
- **Blob Storage**: Check Storage tab for usage

## Troubleshooting

### 500 Errors

Check:
1. FAL_API_KEY is set in environment variables
2. API key is valid (test at fal.ai directly)
3. Vercel Blob storage is created

### Generation Stuck

1. Check Vercel logs for errors
2. Verify fal.ai account has credits
3. Check if rate limits are being hit

### Images Not Downloading

1. Verify Vercel Blob storage is enabled
2. Check browser console for CORS errors
3. Ensure Blob storage has enough space (>1GB free)

## Performance

### Generation Time
- 1 page: 10-30 seconds
- 30 pages: 10-15 minutes

### Cost per 30-page book
- fal.ai: $1-3 (depending on model)
- Vercel: Free (within limits)
- **Total: $1-3**

### Optimization Tips

1. Use faster model: `fal-ai/stable-diffusion-3`
2. Reduce inference steps in generate.ts
3. Increase batch delay to avoid rate limits
4. Generate in smaller batches (5-10 pages)

## Deployment Checklist

- [ ] FAL_API_KEY configured
- [ ] Vercel Blob storage created
- [ ] Test with 5-page batch first
- [ ] Monitor first generation
- [ ] Set up usage alerts
- [ ] Document any customizations

## Advanced Features

### Add User Authentication

Use `next-auth` for user login:

```bash
npm install next-auth
```

### Add Email Notifications

Send results via email after generation:

```bash
npm install nodemailer
```

### Add PDF Export

Combine images into PDF:

```bash
npm install jspdf canvas
```

### Add Bulk Download

Create ZIP file of all images:

```bash
npm install archiver
```

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **fal.ai Docs**: https://fal.ai/docs

## License

MIT - Use freely for personal or commercial projects

## Credits

- Image generation: [fal.ai](https://fal.ai)
- Deployment: [Vercel](https://vercel.com)
- UI Framework: [Next.js](https://nextjs.org)
- Styling: [Tailwind CSS](https://tailwindcss.com)
- Icons: [Lucide React](https://lucide.dev)

---

**Ready to deploy?** See `VERCEL_DEPLOYMENT_GUIDE.md` for step-by-step instructions.

**Questions?** Check the main `VERCEL_DEPLOYMENT_GUIDE.md` in the parent directory.

Happy generating! 🎨
