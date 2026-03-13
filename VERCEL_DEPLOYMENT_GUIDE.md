# Vercel Deployment Guide: Coloring Book Generator

Complete guide to deploy your AI coloring book generator to Vercel with a web UI.

## What You'll Get

✅ Beautiful web dashboard for generating coloring books
✅ Real-time progress tracking
✅ Integration with fal.ai for image generation
✅ Automatic storage in Vercel Blob
✅ Download generated images and tracking
✅ Fully serverless - no servers to manage

---

## Prerequisites

1. **Vercel Account** - Sign up at https://vercel.com
2. **GitHub Account** - For easy deployment (or manual upload)
3. **fal.ai Account** - Already have one (https://fal.ai)
4. **Node.js 18+** - For local development (optional)

---

## Step 1: Prepare Your Project

### Option A: Using Git (Recommended)

```bash
# 1. Clone or initialize git repo
cd vercel-app

# 2. Initialize git
git init
git add .
git commit -m "Initial commit: Coloring book generator"

# 3. Push to GitHub
# Create new repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/coloring-book-generator.git
git branch -M main
git push -u origin main
```

### Option B: Manual Upload

If you don't have Git:
1. Go to https://vercel.com/new
2. Click "Deploy" without a git repository
3. Upload the `vercel-app` folder contents

---

## Step 2: Create Environment Variables in Vercel

1. **Go to Vercel Dashboard**: https://vercel.com/dashboard
2. **Create New Project**
   - Click "Create New"
   - Select "Project"
   - Import your GitHub repo OR select "Other" for manual upload

3. **Configure Environment Variables**
   - In the project settings, go to "Settings" → "Environment Variables"
   - Add these variables:

   ```
   FAL_API_KEY = your_fal_api_key_here
   ```

   **To get your fal.ai API key:**
   1. Go to https://fal.ai/account/keys
   2. Copy your API key
   3. Paste into Vercel environment variables

4. **Enable Vercel Blob Storage**
   - Go to "Storage" tab in your project
   - Click "Create Database"
   - Select "Blob"
   - Follow prompts to create

---

## Step 3: Deploy to Vercel

### From GitHub:
1. Click "Deploy"
2. Vercel automatically deploys when you push to main

### Manual Upload:
1. Go to https://vercel.com/new
2. Drag and drop the `vercel-app` folder
3. Configure environment variables as above
4. Click "Deploy"

**Deployment typically takes 2-3 minutes**

---

## Step 4: Test Your Deployment

1. Once deployed, visit your live URL (something like: `https://coloring-book-generator-abc123.vercel.app`)

2. **Test the UI:**
   - You should see the gorgeous purple/blue dashboard
   - Try generating pages 1-5 first (Butterflies preset)
   - Monitor progress in real-time
   - Download generated images

3. **Troubleshooting:**
   - If you see 500 errors, check:
     - FAL_API_KEY is set in environment variables
     - API key is valid (test on fal.ai directly)
     - Vercel Blob storage is enabled

---

## Project Structure

```
vercel-app/
├── pages/
│   ├── index.tsx              # Main UI dashboard
│   └── _app.tsx              # App wrapper (create if needed)
├── api/
│   └── generate.ts           # Generation API route
├── public/                   # Static assets
├── package.json              # Dependencies
├── next.config.js            # Next.js config
├── tsconfig.json             # TypeScript config
├── .env.example              # Example env vars
└── .env.local                # Local dev env vars (not committed)
```

---

## How It Works

### Generation Flow

1. **User clicks "Start Generation"**
   - Frontend sends request to `/api/generate`
   - Backend creates a session
   - Returns session ID

2. **Real-Time Progress Updates**
   - Frontend polls `/api/generate?action=status&sessionId=...`
   - Gets current progress, results, errors
   - Updates UI every second

3. **Image Generation**
   - Backend calls fal.ai for each prompt
   - Receives image URL from fal.ai
   - Downloads image to Vercel Blob storage

4. **Download & Export**
   - All images stored in Vercel Blob
   - User can download individual images
   - Can export tracking spreadsheet

### Cost Breakdown

**Vercel:**
- Free tier includes generous limits
- Blob storage: First 1GB free, then $0.50/GB/month

**fal.ai:**
- Per image: $0.03-0.10 depending on model
- 30 pages: ~$1-3 total

**Total Monthly:** Under $5 for typical usage

---

## Advanced Configuration

### Customize Image Model

Edit `/api/generate.ts`:

```typescript
// Line ~120: Change the fal.ai endpoint
const response = await fetch('https://fal.run/fal-ai/flux', {
  // Change to:
  // fal-ai/flux (default, high quality)
  // fal-ai/stable-diffusion-3 (faster, economical)
  // fal-ai/flux-pro (highest quality)
```

### Adjust Generation Batch Size

Edit `/api/generate.ts`:

```typescript
// Line ~180: Adjust delay between images
await new Promise(resolve => setTimeout(resolve, 500))
// Change 500 to:
// 1000 = slower (safer)
// 200 = faster (may hit rate limits)
```

### Custom Prompts

Replace the `PROMPTS` array in `/api/generate.ts` with your own coloring book prompts:

```typescript
const PROMPTS = [
  { page: 1, title: "Your Title", prompt: "Your custom prompt..." },
  { page: 2, title: "Another Title", prompt: "Another custom prompt..." },
  // ... more prompts
]
```

---

## Monitoring & Debugging

### Check Vercel Logs

1. Go to Vercel Dashboard
2. Select your project
3. Go to "Deployments" → select latest → "View Logs"
4. Watch real-time logs as generations happen

### Common Issues

**Issue: "FAL_API_KEY not configured"**
- Solution: Add FAL_API_KEY to Environment Variables in Vercel settings

**Issue: "Rate limit exceeded"**
- Solution: Increase delay in `/api/generate.ts` from 500ms to 1000ms

**Issue: Blob storage errors**
- Solution: Ensure Vercel Blob is created in Storage tab

**Issue: UI not updating**
- Solution: Check browser console for errors (F12)
- Verify API endpoint is accessible

---

## Customizing the UI

### Change Colors

Edit `/pages/index.tsx`:

Replace color classes:
- `purple-600` → `blue-600` (for blue theme)
- `from-purple-100 to-blue-100` → choose your gradient

### Change Layout

The UI uses Tailwind CSS responsive design:
- Desktop: 3-column layout (controls, grid)
- Tablet: Adjusted spacing
- Mobile: Stacked layout

### Add More Features

Possible enhancements:
- User authentication
- Generate PDF from all images
- Email results
- History/previous generations
- Bulk download as ZIP
- Custom prompt input
- Batch scheduling

---

## Production Deployment Checklist

Before going live:

- [ ] FAL_API_KEY configured in Vercel
- [ ] Vercel Blob storage created
- [ ] Test generation with sample pages
- [ ] Monitor first 24 hours of usage
- [ ] Set up usage alerts in Vercel dashboard
- [ ] Document any custom changes
- [ ] Backup prompts and generated images

---

## Scale & Performance

### Concurrent Generations

Currently supports single generation session. To support multiple:
1. Use Vercel KV (Redis) for session storage
2. Modify `/api/generate.ts` to use KV instead of memory
3. Add user authentication

### Optimize for Speed

Currently: 10-15 minutes for 30 pages

To speed up:
1. Use fal-ai/stable-diffusion-3 (2-3x faster)
2. Reduce `num_inference_steps` from 28 to 20
3. Increase `MAX_CONCURRENT_GENERATIONS` (if using KV)

---

## Support & Troubleshooting

**Vercel Support:** https://vercel.com/support
**fal.ai Docs:** https://fal.ai/docs
**Next.js Docs:** https://nextjs.org/docs

---

## Next Steps

1. **Deploy to Vercel** using steps above
2. **Generate your coloring book** using the web UI
3. **Download images** or create PDF
4. **Customize** as needed
5. **Share** with others!

---

## Questions?

Check these files for more info:
- `coloring-book-generator-SKILL.md` - Detailed generation guide
- `Image_Generation_Guide.txt` - Quality standards
- `Quick_Reference_Checklist.txt` - Quality checklist

Good luck! 🎨
