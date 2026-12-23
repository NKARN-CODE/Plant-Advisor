// Vercel serverless function for photo analysis using Nemotron 3.5 Super VL
// Uses OpenAI-compatible API (NVIDIA API or self-hosted vLLM/NIM)

import OpenAI from 'openai'

// Configuration via environment variables
const NEMI_API_KEY = process.env.NVIDIA_API_KEY || process.env.NEMI_API_KEY
const NEMI_BASE_URL = process.env.NEMI_BASE_URL || 'https://integrate.api.nvidia.com/v1'
const NEMI_MODEL = process.env.NEMI_MODEL || 'nvidia/nemotron-3-5-super-vl-120b'

const client = NEMI_API_KEY ? new OpenAI({
  apiKey: NEMI_API_KEY,
  baseURL: NEMI_BASE_URL,
}) : null

// Allowed image types and max size
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024 // 5 MB

// Vision prompt for spot detection - optimized for Nemotron VL
const SPOT_PROMPT = `You are a vision model analyzing Mumbai street photos for planting spots.
Return ONLY valid JSON with this exact structure:
{
  "spots": [{"x": 0-100, "y": 0-100, "note": "brief description"}],
  "hazards": "string"
}

Rules:
- Maximum 3 spots
- x and y are percentages (0-100, left-to-right, top-to-bottom)
- note: short description like "Gap beside wall", "Empty tree pit", "Wide pavement"
- hazards: any visible risks (overhead wires, traffic, utilities) or empty string
- No extra text, no markdown, no explanation`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!client) {
    console.error('NVIDIA/NEMI API key not configured')
    return res.status(500).json({ error: 'AI service not configured. Set NVIDIA_API_KEY or NEMI_API_KEY.' })
  }

  try {
    // Parse multipart form data
    const contentType = req.headers['content-type'] || ''
    if (!contentType.includes('multipart/form-data')) {
      return res.status(400).json({ error: 'Expected multipart/form-data' })
    }

    const buffers = []
    for await (const chunk of req) {
      buffers.push(chunk)
    }
    const body = Buffer.concat(buffers)

    const boundary = contentType.match(/boundary=([^;]+)/)
    if (!boundary) {
      return res.status(400).json({ error: 'Missing boundary' })
    }

    const parts = body.toString('binary').split(`--${boundary[1]}`)
    let imageBuffer = null
    let imageType = null

    for (const part of parts) {
      if (part.includes('name="photo"')) {
        const headerEnd = part.indexOf('\r\n\r\n')
        if (headerEnd !== -1) {
          const headers = part.substring(0, headerEnd)
          const content = part.substring(headerEnd + 4, part.length - 2)

          const typeMatch = headers.match(/Content-Type:\s*([^\r\n]+)/i)
          if (typeMatch) {
            imageType = typeMatch[1].trim()
          }

          if (ALLOWED_TYPES.includes(imageType)) {
            imageBuffer = Buffer.from(content, 'binary')
          }
        }
      }
    }

    if (!imageBuffer) {
      return res.status(400).json({ error: 'No valid image provided' })
    }

    if (imageBuffer.length > MAX_SIZE) {
      return res.status(400).json({ error: 'Image too large (max 5 MB)' })
    }

    // Convert to base64
    const base64Image = imageBuffer.toString('base64')
    const mediaType = imageType

    // Call Nemotron VL via OpenAI-compatible API
    const response = await client.chat.completions.create({
      model: NEMI_MODEL,
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: SPOT_PROMPT },
          {
            type: 'image_url',
            image_url: { url: `data:${mediaType};base64,${base64Image}` }
          }
        ]
      }],
      max_tokens: 1024,
      temperature: 0.1,
      top_p: 0.9,
    })

    const text = response.choices[0]?.message?.content?.trim()

    if (!text) {
      return res.status(502).json({ error: 'Empty response from model' })
    }

    // Parse and validate response
    let parsed
    try {
      // Handle potential markdown code fences
      const jsonText = text.replace(/^```json\s*|\s*```$/g, '').trim()
      parsed = JSON.parse(jsonText)
    } catch (e) {
      console.error('Failed to parse Nemotron response:', text)
      return res.status(502).json({ error: 'Model returned invalid JSON' })
    }

    // Validate structure
    if (!parsed.spots || !Array.isArray(parsed.spots)) {
      return res.status(502).json({ error: 'Response missing spots array' })
    }

    if (parsed.spots.length > 3) {
      parsed.spots = parsed.spots.slice(0, 3)
    }

    for (const spot of parsed.spots) {
      if (
        typeof spot.x !== 'number' ||
        typeof spot.y !== 'number' ||
        spot.x < 0 || spot.x > 100 ||
        spot.y < 0 || spot.y > 100
      ) {
        return res.status(502).json({ error: 'Invalid coordinates in response' })
      }
      spot.x = Math.round(spot.x)
      spot.y = Math.round(spot.y)
    }

    if (typeof parsed.hazards !== 'string') {
      parsed.hazards = ''
    }

    return res.status(200).json(parsed)

  } catch (error) {
    console.error('Nemotron analysis error:', error)

    if (error.status === 429 || error.code === 'rate_limit_exceeded') {
      return res.status(429).json({ error: 'Rate limited, please wait' })
    }

    if (error.status === 401) {
      return res.status(500).json({ error: 'Invalid API key' })
    }

    return res.status(500).json({ error: 'Analysis failed, please try again' })
  }
}