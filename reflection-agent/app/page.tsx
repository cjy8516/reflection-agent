'use client'

import { FormEvent, useState } from 'react'

type Step = {
  role: string
  content: unknown
}

const metrics = [
  {
    value: '3',
    label: 'Reasoning passes',
    detail: 'Draft, critique, and refinement happen in one continuous thread.',
  },
  {
    value: '2',
    label: 'Analysis modes',
    detail: 'Switch between a fast scan and a deeper self-review loop.',
  },
  {
    value: '1',
    label: 'Single workspace',
    detail: 'Prompt, output, and feedback stay together instead of scattering across tabs.',
  },
]

const featureCards = [
  {
    title: 'Editorial clarity',
    copy: 'A clean white canvas keeps attention on the argument, not on noisy controls.',
  },
  {
    title: 'Structured critique',
    copy: 'Every run preserves both the report and the review loop so you can inspect the reasoning.',
  },
  {
    title: 'Context-preserving flow',
    copy: 'Move from idea to draft to revision without copying content between separate tools.',
  },
  {
    title: 'Built for long-form thinking',
    copy: 'The interface is designed for briefs, research notes, market scans, and technical explainers.',
  },
]

const workflow = [
  {
    heading: 'Frame the question',
    body: 'Start with a messy topic, a briefing prompt, or a research angle that still needs shape.',
  },
  {
    heading: 'Review the draft',
    body: 'The agent produces an initial brief, then exposes its own critique so weak spots are visible.',
  },
  {
    heading: 'Refine the argument',
    body: 'Use the improved draft as a tighter handoff for writing, research, or presentation work.',
  },
]

const useCases = [
  {
    title: 'Market brief',
    body: 'Compress a trend, company, or category into something sharp enough to circulate internally.',
  },
  {
    title: 'Research digest',
    body: 'Turn a dense topic into a structured explanation before you write notes or slides.',
  },
  {
    title: 'Executive prep',
    body: 'Generate a first-pass memo, then keep the critique visible before sharing it upward.',
  },
]

const previewNotes = [
  'Signal extraction over summary spam',
  'Draft and critique shown side by side in sequence',
  'White-first reading surface with soft contrast',
]

const samplePrompt =
  'Compare how AI is changing healthcare economics over the next five years.'

function formatStepContent(content: unknown): string {
  if (typeof content === 'string') {
    return content
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === 'string') {
          return item
        }

        if (
          item &&
          typeof item === 'object' &&
          'text' in item &&
          typeof item.text === 'string'
        ) {
          return item.text
        }

        return JSON.stringify(item, null, 2)
      })
      .join('\n\n')
  }

  if (content && typeof content === 'object') {
    return JSON.stringify(content, null, 2)
  }

  return String(content ?? '')
}

function getStepTitle(step: Step, index: number): string {
  if (step.role === 'ai') {
    return index <= 1 ? 'Draft brief' : 'Refined brief'
  }

  return index === 0 ? 'Topic framing' : 'Critical review'
}

function getStepMeta(step: Step): string {
  return step.role === 'ai' ? 'Agent output' : 'Review layer'
}

export default function Home() {
  const [input, setInput] = useState('')
  const [steps, setSteps] = useState<Step[]>([])
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'fast' | 'deep'>('deep')
  const [error, setError] = useState<string | null>(null)

  const runAgent = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault()

    if (!input.trim()) {
      setError('Enter a topic before running the agent.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, mode }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error ?? 'The agent request failed.')
      }

      setSteps(Array.isArray(data.steps) ? data.steps : [])
    } catch (err) {
      setSteps([])
      setError(err instanceof Error ? err.message : 'The agent request failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="landing-shell">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <header className="site-header">
        <a className="brand-lockup" href="#top">
          <span className="brand-mark" />
          <span className="brand-copy">
            <span className="brand-name">Reflection Agent</span>
            <span className="brand-tag">Whitepaper-grade analysis</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <a href="#features">Features</a>
          <a href="#workflow">Workflow</a>
          <a href="#workspace">Workspace</a>
        </nav>

        <a className="header-cta" href="#workspace">
          Open workspace
        </a>
      </header>

      <section className="hero-section" id="top">
        <div className="hero-copy">
          <p className="section-kicker">A quieter interface for sharper thinking</p>
          <h1 className="hero-title">
            Turn a rough topic into a polished point of view.
          </h1>
          <p className="hero-lead">
            Inspired by premium reading products, this version of Reflection Agent
            uses a white editorial layout to make long-form analysis feel calm,
            legible, and deliberate.
          </p>

          <div className="hero-actions">
            <a className="primary-button" href="#workspace">
              Run the analyst
            </a>
            <a className="secondary-button" href="#features">
              Explore the interface
            </a>
          </div>

          <ul className="hero-notes">
            {previewNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>

        <div className="hero-preview">
          <div className="preview-frame">
            <div className="preview-toolbar">
              <span className="preview-pill">Live workspace</span>
              <span className="preview-caption">Draft / critique / refine</span>
            </div>

            <div className="preview-sheet">
              <div className="preview-column">
                <p className="preview-eyebrow">Prompt</p>
                <h2 className="preview-headline">
                  AI in healthcare economics over the next five years
                </h2>
                <p className="preview-text">
                  Build an analyst-ready brief with downside risks, timing, and
                  second-order effects.
                </p>
              </div>

              <div className="preview-stack">
                <article className="preview-card">
                  <p className="preview-card-label">Draft</p>
                  <p>
                    Reimbursement shifts, automation gains, and pricing pressure
                    reshape margins across payers and providers.
                  </p>
                </article>
                <article className="preview-card preview-card-muted">
                  <p className="preview-card-label">Critique</p>
                  <p>
                    Add timing assumptions, policy friction, and who captures the
                    economic upside first.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Product summary">
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.label}>
            <p className="metric-value">{metric.value}</p>
            <h2>{metric.label}</h2>
            <p>{metric.detail}</p>
          </article>
        ))}
      </section>

      <section className="feature-section" id="features">
        <div className="section-heading">
          <p className="section-kicker">Designed like a product, not a placeholder</p>
          <h2>Everything visible enough to trust, restrained enough to read.</h2>
          <p>
            The layout borrows the premium, airy rhythm of modern research tools
            but stays focused on your actual output.
          </p>
        </div>

        <div className="feature-grid">
          {featureCards.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-mark" aria-hidden="true" />
              <h3>{feature.title}</h3>
              <p>{feature.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="workflow-section" id="workflow">
        <div className="section-heading">
          <p className="section-kicker">Simple workflow</p>
          <h2>A landing page look up front, a working analyst station underneath.</h2>
        </div>

        <div className="workflow-grid">
          {workflow.map((item, index) => (
            <article className="workflow-card" key={item.heading}>
              <p className="workflow-index">0{index + 1}</p>
              <h3>{item.heading}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="workspace-section" id="workspace">
        <div className="section-heading workspace-heading">
          <p className="section-kicker">Workspace</p>
          <h2>Drop in a topic and let the interface do the heavy lifting.</h2>
          <p>
            The controls stay compact while the reading surface expands as the
            analysis grows.
          </p>
        </div>

        <div className="workspace-grid">
          <form className="control-panel" onSubmit={runAgent}>
            <div className="panel-copy">
              <p className="panel-kicker">Briefing prompt</p>
              <h3>What should the analyst investigate?</h3>
            </div>

            <label className="field-label" htmlFor="topic">
              Topic
            </label>
            <textarea
              id="topic"
              className="prompt-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Enter a topic, thesis, or research question."
            />

            <button
              className="text-link"
              type="button"
              onClick={() => setInput(samplePrompt)}
            >
              Load sample topic
            </button>

            <div className="mode-group" role="group" aria-label="Analysis depth">
              <button
                className={mode === 'fast' ? 'mode-chip active' : 'mode-chip'}
                type="button"
                onClick={() => setMode('fast')}
              >
                Fast scan
              </button>
              <button
                className={mode === 'deep' ? 'mode-chip active' : 'mode-chip'}
                type="button"
                onClick={() => setMode('deep')}
              >
                Deep review
              </button>
            </div>

            <div className="panel-actions">
              <button className="primary-button submit-button" disabled={loading} type="submit">
                {loading ? 'Analyzing...' : 'Run analysis'}
              </button>
              <p className="panel-hint">
                {mode === 'fast'
                  ? 'Single pass for quick orientation.'
                  : 'Includes self-critique before the final brief.'}
              </p>
            </div>

            {error ? (
              <p className="error-banner" role="alert">
                {error}
              </p>
            ) : null}
          </form>

          <section className="result-panel" aria-live="polite">
            <div className="result-header">
              <div>
                <p className="panel-kicker">Analysis output</p>
                <h3>{steps.length ? 'Reading surface' : 'No run yet'}</h3>
              </div>
              <p className="result-meta">
                {loading
                  ? 'The agent is generating the next pass.'
                  : steps.length
                    ? `${steps.length} turns captured`
                    : 'Results will appear here in sequence.'}
              </p>
            </div>

            {steps.length ? (
              <div className="step-list">
                {steps.map((step, index) => (
                  <article
                    className={step.role === 'ai' ? 'step-card ai-step' : 'step-card human-step'}
                    key={`${step.role}-${index}`}
                  >
                    <div className="step-header">
                      <div>
                        <p className="step-kicker">{getStepMeta(step)}</p>
                        <h4>{getStepTitle(step, index)}</h4>
                      </div>
                      <span className="step-badge">{step.role}</span>
                    </div>
                    <pre className="step-copy">{formatStepContent(step.content)}</pre>
                  </article>
                ))}
              </div>
            ) : (
              <div className="placeholder-grid">
                {useCases.map((useCase) => (
                  <article className="placeholder-card" key={useCase.title}>
                    <p className="placeholder-kicker">Use case</p>
                    <h4>{useCase.title}</h4>
                    <p>{useCase.body}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  )
}
