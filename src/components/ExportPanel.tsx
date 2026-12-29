import { useState } from 'react'
import { getBestSupportedVideoFormat } from '../lib/exporter'
import { getExportDimensions, getTotalDuration } from '../lib/renderer'
import type { ExportQuality, RecapSettings } from '../types/recap'
import { DownloadIcon } from './Icons'

interface ExportPanelProps {
  photoCount: number
  settings: RecapSettings
  isExporting: boolean
  exportProgress: number
  exportError: string | null
  exportNotice: string | null
  onChange: (patch: Partial<RecapSettings>) => void
  onExportVideo: (loops: number) => void
  onCancelExport: () => void
  onExportStill: () => void
}

const QUALITIES: Array<{ id: ExportQuality; label: string }> = [
  { id: '720', label: '720p' },
  { id: '1080', label: '1080p' },
  { id: '1440', label: '1440p' },
]

const FPS_OPTIONS: Array<24 | 30 | 60> = [24, 30, 60]

export function ExportPanel({
  photoCount,
  settings,
  isExporting,
  exportProgress,
  exportError,
  exportNotice,
  onChange,
  onExportVideo,
  onCancelExport,
  onExportStill,
}: ExportPanelProps) {
  const [loops, setLoops] = useState(1)
  const dims = getExportDimensions(settings)
  const duration = getTotalDuration(photoCount, settings) * loops
  const detected = getBestSupportedVideoFormat()

  return (
    <div className="flex flex-col gap-5">
      {/* Compact spec summary */}
      <dl className="grid grid-cols-2 gap-y-2 p-3 rounded-lg bg-[var(--bg-subtle)] text-xs">
        <dt className="text-[var(--ink-muted)]">Dimensions</dt>
        <dd className="text-right font-semibold text-[var(--ink-primary)] tabular-nums">
          {dims.width} × {dims.height}
        </dd>
        <dt className="text-[var(--ink-muted)]">Ratio</dt>
        <dd className="text-right font-semibold text-[var(--ink-primary)] tabular-nums">
          {dims.ratioLabel}
        </dd>
        <dt className="text-[var(--ink-muted)]">Duration</dt>
        <dd className="text-right font-semibold text-[var(--ink-primary)] tabular-nums">
          {duration.toFixed(1)}s
        </dd>
        <dt className="text-[var(--ink-muted)]">Format</dt>
        <dd className="text-right font-semibold text-[var(--ink-primary)] uppercase">
          {detected ? detected.extension : 'Unsupported'}
        </dd>
      </dl>

      {/* Resolution */}
      <div>
        <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Resolution
        </span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
          {QUALITIES.map((q) => {
            const active = settings.exportQuality === q.id
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onChange({ exportQuality: q.id })}
                aria-pressed={active}
                className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {q.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* FPS & Loops */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
            FPS
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
            {FPS_OPTIONS.map((fps) => {
              const active = settings.exportFps === fps
              return (
                <button
                  key={fps}
                  type="button"
                  onClick={() => onChange({ exportFps: fps })}
                  aria-pressed={active}
                  className={`min-h-[34px] rounded-md text-xs font-semibold tabular-nums transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {fps}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
            Loops
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
            {[1, 2, 3].map((n) => {
              const active = loops === n
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setLoops(n)}
                  aria-pressed={active}
                  className={`min-h-[34px] rounded-md text-xs font-semibold tabular-nums transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {n}x
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Progress / Errors */}
      {isExporting && (
        <div aria-live="polite" className="p-3 rounded-lg bg-[var(--bg-subtle)]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-[var(--ink-primary)]">
              Recording...
            </span>
            <span className="tabular-nums font-semibold">{exportProgress}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--ink-primary)] transition-all duration-150"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onCancelExport}
            className="mt-2 text-xs font-medium text-[var(--danger)] underline underline-offset-2"
          >
            Cancel
          </button>
        </div>
      )}

      {exportError && (
        <p role="alert" className="text-xs text-[var(--danger)]">
          {exportError}
        </p>
      )}

      {exportNotice && (
        <p role="status" className="text-xs text-[var(--ink-secondary)]">
          {exportNotice}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={photoCount === 0 || isExporting || !detected}
          onClick={() => onExportVideo(loops)}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors disabled:opacity-40"
        >
          <DownloadIcon className="w-4 h-4" />
          {isExporting
            ? `${exportProgress}%`
            : `Export ${detected ? detected.extension.toUpperCase() : 'Video'}`}
        </button>

        <button
          type="button"
          disabled={photoCount === 0 || isExporting}
          onClick={onExportStill}
          className="px-3.5 min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-semibold transition-colors disabled:opacity-40"
        >
          PNG
        </button>
      </div>
    </div>
  )
}
