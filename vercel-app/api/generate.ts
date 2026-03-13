import type { NextApiRequest, NextApiResponse } from 'next'
import { put } from '@vercel/blob'

// Store generation state in memory (for production, use database)
const generationState: {
  [key: string]: {
    status: 'idle' | 'generating' | 'completed' | 'failed'
    progress: number
    total: number
    results: Array<any>
    errors: string[]
    startTime: number
  }
} = {}

const PROMPTS = [
  { page: 1, title: "Butterfly on a Flower", prompt: "A cute, friendly cartoon butterfly with simple patterned wings landing on a large sunflower. The butterfly has a smiling face with antennae. Add a thick stem and leaves. Simple line art, no shading." },
  { page: 2, title: "Butterfly Garden", prompt: "Three different cute butterflies flying among 4-5 blooming flowers of different sizes. Simple daisy-like flowers with circular centers. The butterflies have distinct wing patterns but all are cute and kid-friendly. Simple line art, thick outlines." },
  { page: 3, title: "Butterfly with Stripes", prompt: "One large, adorable butterfly in the center with striped, patterned wings. The wings have simple geometric patterns (stripes, dots). Add two small clouds and a simple sun in the background. Simple line art style." },
  { page: 4, title: "Butterfly and Friend", prompt: "A cute butterfly next to a smiling ladybug on a flower stem. Both insects have friendly facial expressions. The flower has large petals. Thick black outlines, no shading." },
  { page: 5, title: "Monarch Butterfly", prompt: "A beautiful monarch-style butterfly with wings showing simple but distinctive patterns. Include grass at the bottom and 2-3 flowers. Keep the style cute and simple for kids. Black line art only." },
  // ... (abbreviated for brevity - full list would be all 30 pages)
]

function enhancePrompt(basePrompt: string): string {
  return `${basePrompt}

CRITICAL STYLE REQUIREMENTS:
- ONLY black and white line art (absolutely no colors)
- THICK, bold black outlines (lines must be clearly visible)
- NO shading, gradients, or grayscale areas
- CENTERED composition with white space around subject
- SIMPLE, friendly design suitable for kids ages 4-8
- Clear, distinct coloring areas
- Friendly, smiling expression for any characters

Output format: Pure line art PNG image suitable for children's coloring book.`
}

async function generateImageWithFal(prompt: string): Promise<string | null> {
  try {
    const response = await fetch('https://fal.run/fal-ai/flux', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${process.env.FAL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: enhancePrompt(prompt),
        image_size: 'landscape_4_3',
        num_inference_steps: 28,
        guidance_scale: 7.5,
        num_images: 1,
      }),
    })

    if (!response.ok) {
      throw new Error(`fal.ai API error: ${response.statusText}`)
    }

    const result = await response.json()
    return result.images?.[0]?.url || null
  } catch (error) {
    console.error('Image generation error:', error)
    return null
  }
}

async function downloadAndStoreImage(imageUrl: string, pageNum: number, title: string): Promise<string | null> {
  try {
    const imageResponse = await fetch(imageUrl)
    const imageBuffer = await imageResponse.arrayBuffer()

    const blob = await put(
      `coloring-book/Page_${String(pageNum).padStart(2, '0')}_${title.replace(/\s+/g, '_')}.png`,
      imageBuffer,
      {
        access: 'public',
        contentType: 'image/png',
      }
    )

    return blob.url
  } catch (error) {
    console.error('Image storage error:', error)
    return null
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { action, sessionId, pageRange } = req.body

  if (!process.env.FAL_API_KEY) {
    return res.status(500).json({ error: 'FAL_API_KEY not configured' })
  }

  if (action === 'start') {
    const id = sessionId || `session-${Date.now()}`
    const [start, end] = pageRange || [1, 30]

    generationState[id] = {
      status: 'generating',
      progress: 0,
      total: end - start + 1,
      results: [],
      errors: [],
      startTime: Date.now(),
    }

    // Start generation in background
    generateBatch(id, start, end).catch((error) => {
      console.error('Batch generation error:', error)
      generationState[id].status = 'failed'
      generationState[id].errors.push(error.message)
    })

    return res.status(200).json({
      sessionId: id,
      message: 'Generation started',
    })
  }

  if (action === 'status') {
    const state = generationState[sessionId]
    if (!state) {
      return res.status(404).json({ error: 'Session not found' })
    }

    return res.status(200).json({
      status: state.status,
      progress: state.progress,
      total: state.total,
      results: state.results,
      errors: state.errors,
      elapsed: Math.round((Date.now() - state.startTime) / 1000),
    })
  }

  res.status(400).json({ error: 'Invalid action' })
}

async function generateBatch(sessionId: string, startPage: number, endPage: number) {
  const state = generationState[sessionId]
  if (!state) return

  for (let page = startPage; page <= endPage; page++) {
    const promptData = PROMPTS[page - 1]
    if (!promptData) break

    try {
      // Generate image
      const imageUrl = await generateImageWithFal(promptData.prompt)

      if (!imageUrl) {
        state.errors.push(`Page ${page}: Image generation failed`)
        state.progress++
        continue
      }

      // Store in Vercel Blob
      const blobUrl = await downloadAndStoreImage(imageUrl, page, promptData.title)

      state.results.push({
        page,
        title: promptData.title,
        status: 'success',
        url: blobUrl,
        generatedAt: new Date().toISOString(),
      })

      state.progress++
    } catch (error) {
      state.errors.push(`Page ${page}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      state.progress++
    }

    // Add small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  state.status = 'completed'
}
