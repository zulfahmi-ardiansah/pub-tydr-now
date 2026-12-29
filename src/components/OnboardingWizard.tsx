import { useEffect, useState } from 'react'
import { SmileIcon } from './Icons'

interface OnboardingWizardProps {
  open: boolean
  onComplete: () => void
  onClose: () => void
}

interface TourStep {
  target: string | null
  title: string
  text: string
  placement: 'top' | 'left' | 'bottom' | 'center'
  isWelcome?: boolean
}

const STEPS: TourStep[] = [
  {
    target: null,
    title: 'Welcome to 2026 TYDR',
    text: 'Inspired by the original tool, made by a fan! I put together this spin-off for my own use with uncropped framing and custom ratios.',
    placement: 'center',
    isWelcome: true,
  },
  {
    target: 'photos',
    title: '1. Add photos',
    text: 'Drop or click + Add below. Hover thumbnails to rotate or reorder.',
    placement: 'top',
  },
  {
    target: 'controls',
    title: '2. Ratio & framing',
    text: 'Pick any ratio and Natural, Blur, or Mat to avoid cropping.',
    placement: 'left',
  },
  {
    target: 'stage',
    title: '3. Live preview',
    text: 'Press Space to play. In Per Photo mode, click here to place a shot.',
    placement: 'center',
  },
  {
    target: 'export',
    title: '4. Export locally',
    text: 'Render video or PNG in your browser. Switch to Advanced for more.',
    placement: 'bottom',
  },
]

interface Box {
  top: number
  left: number
  width: number
  height: number
}

export function OnboardingWizard({
  open,
  onComplete,
  onClose,
}: OnboardingWizardProps) {
  const [step, setStep] = useState(0)
  const [rect, setRect] = useState<Box | null>(null)

  const current = STEPS[step]

  useEffect(() => {
    if (!open) return

    const measure = () => {
      if (!current.target) {
        setRect(null)
        return
      }
      const el = document.querySelector(`[data-tour="${current.target}"]`)
      if (!el) {
        setRect(null)
        return
      }
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) {
        setRect(null)
        return
      }
      const pad = 6
      setRect({
        top: Math.max(4, r.top - pad),
        left: Math.max(4, r.left - pad),
        width: Math.min(window.innerWidth - 8, r.width + pad * 2),
        height: Math.min(window.innerHeight - 8, r.height + pad * 2),
      })
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [open, current.target])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStep(0)
        onClose()
      } else if (e.key === 'ArrowRight') {
        setStep((s) => Math.min(STEPS.length - 1, s + 1))
      } else if (e.key === 'ArrowLeft') {
        setStep((s) => Math.max(0, s - 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const isFirst = step === 0
  const isLast = step === STEPS.length - 1

  const finish = () => {
    setStep(0)
    onComplete()
  }

  const cardWidth = current.isWelcome ? 360 : 280
  const cardHeight = current.isWelcome ? 210 : 148
  const gap = 14
  let cardStyle: React.CSSProperties = {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  }

  if (
    rect &&
    !current.isWelcome &&
    typeof window !== 'undefined' &&
    window.innerWidth >= 768
  ) {
    const vw = window.innerWidth
    const vh = window.innerHeight

    if (current.placement === 'top') {
      cardStyle = {
        top: Math.max(16, rect.top - cardHeight - gap),
        left: Math.min(vw - cardWidth - 16, Math.max(16, rect.left + 24)),
      }
    } else if (current.placement === 'left') {
      cardStyle = {
        top: Math.min(vh - cardHeight - 16, Math.max(72, rect.top + 24)),
        left: Math.max(16, rect.left - cardWidth - gap),
      }
    } else if (current.placement === 'bottom') {
      cardStyle = {
        top: Math.min(vh - cardHeight - 16, rect.top + rect.height + gap),
        left: Math.max(
          16,
          Math.min(vw - cardWidth - 16, rect.left + rect.width - cardWidth),
        ),
      }
    } else {
      cardStyle = {
        top: Math.min(vh - cardHeight - 16, Math.max(72, rect.top + 20)),
        left: Math.min(vw - cardWidth - 16, Math.max(16, rect.left + 20)),
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wizard-title"
      className="fixed inset-0 z-50"
    >
      {/* Clickable transparent backdrop */}
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      {/* Spotlight cutout around the active UI section */}
      {rect ? (
        <div
          aria-hidden="true"
          className="fixed rounded-xl pointer-events-none transition-all duration-200 border-2 border-[var(--ink-primary)]"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.62)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none bg-black/62"
        />
      )}

      {/* Minimal coachmark card */}
      <div
        className={`fixed z-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl transition-all duration-200 ${
          current.isWelcome
            ? 'w-[calc(100vw-32px)] max-w-[360px] p-5'
            : 'w-[280px] p-4'
        }`}
        style={cardStyle}
      >
        <div className="flex items-center justify-between mb-2">
          <h2
            id="wizard-title"
            className={`inline-flex items-center gap-2 font-bold text-[var(--ink-primary)] ${
              current.isWelcome ? 'text-sm' : 'text-xs'
            }`}
          >
            {current.isWelcome && <SmileIcon className="w-4 h-4 shrink-0" />}
            <span>{current.title}</span>
          </h2>
          <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">
            {step}/{STEPS.length - 1}
          </span>
        </div>

        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed mb-3">
          {current.text}
        </p>

        {current.isWelcome && (
          <p className="text-xs text-[var(--ink-secondary)] leading-relaxed mb-4">
            If you like it, show some love to the original creator{' '}
            <a
              href="https://www.instagram.com/visualsforanyone/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--ink-primary)] underline underline-offset-2 hover:opacity-80"
            >
              @visualsforanyone
            </a>{' '}
            on Instagram, and feel free to say hi to me at{' '}
            <a
              href="https://www.instagram.com/xxdev.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--ink-primary)] underline underline-offset-2 hover:opacity-80"
            >
              @xxdev.id
            </a>{' '}
            too.
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          {isFirst ? (
            <button
              type="button"
              onClick={finish}
              className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Skip
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Back
            </button>
          )}

          {isLast ? (
            <button
              type="button"
              onClick={finish}
              className="px-3.5 min-h-[34px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors"
            >
              I understand
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="px-3.5 min-h-[34px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors"
            >
              {isFirst ? 'Start tour' : 'Next'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
