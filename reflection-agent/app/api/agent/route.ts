export const maxDuration = 60

const backendBaseUrl = process.env.BACKEND_URL
const geminiApiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY
const geminiModel =
  process.env.GEMINI_MODEL ?? process.env.GOOGLE_MODEL ?? 'gemini-3-flash-preview'

type AgentMode = 'fast' | 'deep'

type AgentRequest = {
  message?: string
  mode?: AgentMode
}

type AgentStep = {
  role: 'human' | 'ai'
  content: string
}

const draftInstruction =
  'You are a professional analyst and report writer. Produce a crisp, structured brief with clear headings, concrete reasoning, and a practical point of view.'

const critiqueInstruction =
  'You are a rigorous editor. Critique the draft for logic gaps, missing assumptions, weak evidence, vague phrasing, and missing counterpoints. Be direct and actionable.'

const refineInstruction =
  'You are a senior editor rewriting a brief after critique. Keep what is strong, fix the weaknesses, tighten the structure, and produce the final polished version.'

export async function POST(req: Request) {
  const body = (await req.json()) as AgentRequest
  const message = body.message?.trim()
  const mode: AgentMode = body.mode === 'fast' ? 'fast' : 'deep'

  if (!message) {
    return Response.json({ error: 'A message is required.' }, { status: 400 })
  }

  try {
    if (geminiApiKey) {
      return Response.json(await runGeminiAgent(message, mode))
    }

    if (backendBaseUrl) {
      return await proxyToBackend({ message, mode })
    }

    return Response.json(
      {
        error:
          'No runtime configured. Set GEMINI_API_KEY (preferred) or BACKEND_URL before deploying.',
      },
      { status: 500 }
    )
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : 'The agent request failed.',
      },
      { status: 500 }
    )
  }
}

async function runGeminiAgent(message: string, mode: AgentMode) {
  const steps: AgentStep[] = [{ role: 'human', content: message }]

  const draft = await generateGeminiText({
    systemInstruction: draftInstruction,
    prompt: [
      'Write a substantive analyst brief about the topic below.',
      'Use clear sections, explain tradeoffs, and avoid filler.',
      '',
      `Topic: ${message}`,
    ].join('\n'),
    temperature: 0.8,
    maxOutputTokens: 1400,
  })

  steps.push({ role: 'ai', content: draft })

  if (mode === 'fast') {
    return { steps }
  }

  const critique = await generateGeminiText({
    systemInstruction: critiqueInstruction,
    prompt: [
      'Review the following analyst brief.',
      'Call out what is missing, weak, or insufficiently supported.',
      'Use a short bullet list and concrete rewrite guidance.',
      '',
      `Original topic: ${message}`,
      '',
      'Draft:',
      draft,
    ].join('\n'),
    temperature: 0.3,
    maxOutputTokens: 900,
  })

  steps.push({ role: 'human', content: critique })

  const refined = await generateGeminiText({
    systemInstruction: refineInstruction,
    prompt: [
      'Rewrite the draft using the critique below.',
      'Keep the strongest ideas, fix the weaknesses, and improve clarity and structure.',
      '',
      `Original topic: ${message}`,
      '',
      'Draft:',
      draft,
      '',
      'Critique:',
      critique,
    ].join('\n'),
    temperature: 0.65,
    maxOutputTokens: 1600,
  })

  steps.push({ role: 'ai', content: refined })

  return { steps }
}

async function generateGeminiText({
  systemInstruction,
  prompt,
  temperature,
  maxOutputTokens,
}: {
  systemInstruction: string
  prompt: string
  temperature: number
  maxOutputTokens: number
}) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': geminiApiKey!,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature,
          maxOutputTokens,
          responseMimeType: 'text/plain',
        },
      }),
      cache: 'no-store',
    }
  )

  const payload = (await response.json()) as GeminiResponse

  if (!response.ok) {
    throw new Error(
      payload.error?.message ??
        `Gemini request failed with status ${response.status}.`
    )
  }

  const text = payload.candidates
    ?.flatMap((candidate) => candidate.content?.parts ?? [])
    .map((part) => part.text ?? '')
    .join('\n')
    .trim()

  if (!text) {
    throw new Error('Gemini returned an empty response.')
  }

  return text
}

async function proxyToBackend(body: { message: string; mode: AgentMode }) {
  const backendUrl = new URL('/run', backendBaseUrl)
  const res = await fetch(backendUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  })

  const rawBody = await res.text()
  const data = rawBody ? parseJsonSafely(rawBody) : null

  if (!res.ok) {
    const detail =
      data &&
      typeof data === 'object' &&
      'detail' in data &&
      typeof data.detail === 'string'
        ? data.detail
        : `Backend request failed with status ${res.status}.`

    return Response.json({ error: detail }, { status: res.status })
  }

  return Response.json(data ?? { steps: [] })
}

function parseJsonSafely(value: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string
      }>
    }
  }>
  error?: {
    message?: string
  }
}
