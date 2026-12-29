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
  { id: '720', label: '720p HD' },
  { id: '1080', label: '1080p Full HD' },
  { id: '1440', label: '1440p Crisp' },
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
      {/* Output summary */}
      <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Export Specification
        </div>
        <dl className="grid grid-cols-2 gap-y-1.5 text-xs">
          <dt className="text-[var(--ink-muted)]">Dimensions</dt>
          <dd className="text-right font-medium text-[var(--ink-primary)] tabular-nums">
            {dims.width} × {dims.height} px
          </dd>
          <dt className="text-[var(--ink-muted)]">Aspect Ratio</dt>
          <dd className="text-right font-medium text-[var(--ink-primary)] tabular-nums">
            {dims.ratioLabel}
          </dd>
          <dt className="text-[var(--ink-muted)]">Duration</dt>
          <dd className="text-right font-medium text-[var(--ink-primary)] tabular-nums">
            {duration.toFixed(1)}s ({loops} {loops === 1 ? 'loop' : 'loops'})
          </dd>
          <dt className="text-[var(--ink-muted)]">Video Container</dt>
          <dd className="text-right font-medium text-[var(--ink-primary)] uppercase">
            {detected ? detected.extension : 'Unsupported'}
          </dd>
        </dl>
      </div>

      {/* Resolution */}
      <div>
        <h3 className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Resolution
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {QUALITIES.map((q) => {
            const active = settings.exportQuality === q.id
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onChange({ exportQuality: q.id })}
                aria-pressed={active}
                className={`px-2 py-2 min-h-[42px] rounded-lg border text-xs font-medium ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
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
          <h3 className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
            Frame Rate
          </h3>
          <div className="grid grid-cols-3 gap-1">
            {FPS_OPTIONS.map((fps) => {
              const active = settings.exportFps === fps
              return (
                <button
                  key={fps}
                  type="button"
                  onClick={() => onChange({ exportFps: fps })}
                  aria-pressed={active}
                  className={`py-2 min-h-[40px] rounded-md border text-xs font-medium tabular-nums ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {fps}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
            Loop Repeats
          </h3>
          <div className="grid grid-cols-3 gap-1">
            {[1, 2, 3].map((n) => {
              const active = loops === n
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setLoops(n)}
                  aria-pressed={active}
                  className={`py-2 min-h-[40px] rounded-md border text-xs font-medium tabular-nums ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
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
        <div
          aria-live="polite"
          className="p-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
        >
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-[var(--ink-primary)]">
              Recording video in browser...
            </span>
            <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
              {exportProgress}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-150"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onCancelExport}
            className="mt-2.5 text-xs font-medium text-[var(--danger)] underline underline-offset-2"
          >
            Cancel export
          </button>
        </div>
      )}

      {exportError && (
        <div
          role="alert"
          className="rounded-lg border border-[var(--danger)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--danger)]"
        >
          {exportError}
        </div>
      )}

      {exportNotice && (
        <div
          role="status"
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--ink-primary)]"
        >
          {exportNotice}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          disabled={photoCount === 0 || isExporting || !detected}
          onClick={() => onExportVideo(loops)}
          className="w-full inline-flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold transition-colors disabled:opacity-45"
        >
          <DownloadIcon className="w-4 h-4" />
          {isExporting
            ? `Rendering (${exportProgress}%)`
            : `Export Video (${detected ? detected.extension.toUpperCase() : 'Video'})`}
        </button>

        <button
          type="button"
          disabled={photoCount === 0 || isExporting}
          onClick={onExportStill}
          className="w-full inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-medium transition-colors disabled:opacity-45"
        >
          Save Current Frame (PNG)
        </button>
      </div>

      <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
        All rendering runs directly on your device using HTML5 Canvas. Your
        photos never leave your browser.
      </p>
    </div>
  )
}
