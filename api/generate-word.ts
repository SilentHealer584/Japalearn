import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return response.status(503).json({ error: 'AI generation is not configured' })
  }

  const word = typeof request.body?.word === 'string' ? request.body.word.trim().slice(0, 80) : ''
  if (!word) {
    return response.status(400).json({ error: 'A word is required' })
  }

  try {
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Return only JSON for the Japanese word or romaji "${word}" with string fields: display (romaji), japanese, meaning, group, example (romaji sentence), exampleMeaning (English).`,
            }],
          }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      },
    )

    if (!geminiResponse.ok) {
      return response.status(502).json({ error: 'The language service rejected the request' })
    }

    const payload = await geminiResponse.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) return response.status(502).json({ error: 'No content was generated' })
    return response.status(200).json(JSON.parse(text))
  } catch {
    return response.status(502).json({ error: 'Could not generate word details' })
  }
}
