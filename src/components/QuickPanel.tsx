import { getBestSupportedVideoFormat } from '../lib/exporter'
import { getExportDimensions, getPhotoAnchor } from '../lib/renderer'
import type {
  AspectRatioPreset,
  FramingMode,
  PhotoItem,
  RecapSettings,
} from '../types/recap'
import {
  DownloadIcon,
  FrameBlurIcon,
  FrameCropIcon,
  FrameMatIcon,
  FrameNaturalIcon,
  RatioBoxIcon,
  ShuffleIcon,
} from './Icons'

interface QuickPanelProps {
  photos: PhotoItem[]
  settings: RecapSettings
  selectedPhotoIndex: number
  isExporting: boolean
  exportProgress: number
  exportError: string | null
  exportNotice: string | null
  onChange: (patch: Partial<RecapSettings>) => void
  onUpdatePhotoOrigin: (photoId: string, x: number, y: number) => void
  onExportVideo: (loops: number) => void
  onCancelExport: () => void
  onExportStill: () => void
}

const QUICK_RATIOS: Array<{
  id: AspectRatioPreset
  label: string
  w: number
  h: number
}> = [
  { id: '9:16', label: '9:16', w: 9, h: 16 },
  { id: '4:5', label: '4:5', w: 4, h: 5 },
  { id: '1:1', label: '1:1', w: 1, h: 1 },
  { id: '16:9', label: '16:9', w: 16, h: 9 },
  { id: 'custom', label: 'Custom', w: 5, h: 7 },
]

const QUICK_FRAMING: Array<{
  id: FramingMode
  label: string
  Icon: typeof FrameNaturalIcon
}> = [
  { id: 'natural', label: 'Natural', Icon: FrameNaturalIcon },
  { id: 'blur-backdrop', label: 'Blur', Icon: FrameBlurIcon },
  { id: 'solid-mat', label: 'Mat', Icon: FrameMatIcon },
  { id: 'cover', label: 'Crop', Icon: FrameCropIcon },
]

const ANCHOR_GRID: Array<{ label: string; x: number; y: number }> = [
  { label: 'Top Left', x: -0.7, y: -0.7 },
  { label: 'Top', x: 0, y: -0.7 },
  { label: 'Top Right', x: 0.7, y: -0.7 },
  { label: 'Left', x: -0.7, y: 0 },
  { label: 'Center', x: 0, y: 0 },
  { label: 'Right', x: 0.7, y: 0 },
  { label: 'Bottom Left', x: -0.7, y: 0.7 },
  { label: 'Bottom', x: 0, y: 0.7 },
  { label: 'Bottom Right', x: 0.7, y: 0.7 },
]

export function QuickPanel({
  photos,
  settings,
  selectedPhotoIndex,
  isExporting,
  exportProgress,
  exportError,
  exportNotice,
  onChange,
  onUpdatePhotoOrigin,
  onExportVideo,
  onCancelExport,
  onExportStill,
}: QuickPanelProps) {
  const dims = getExportDimensions(settings)
  const detected = getBestSupportedVideoFormat()
  const safeIdx =
    photos.length > 0
      ? Math.max(0, Math.min(selectedPhotoIndex, photos.length - 1))
      : 0
  const selectedPhoto = photos[safeIdx]
  const [curX, curY] = selectedPhoto
    ? getPhotoAnchor(safeIdx, settings, selectedPhoto)
    : [settings.customOriginX, settings.customOriginY]

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-5 flex flex-col gap-5">
      {/* Ratio */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[var(--ink-primary)]">
            Ratio
          </span>
          <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">
            {dims.width} × {dims.height}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {QUICK_RATIOS.map((r) => {
            const active = settings.aspectPreset === r.id
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onChange({ aspectPreset: r.id })}
                aria-pressed={active}
                className={`flex flex-col items-center justify-center gap-1 py-2 min-h-[52px] rounded-lg border transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <RatioBoxIcon
                  w={r.id === 'custom' ? settings.customRatioW : r.w}
                  h={r.id === 'custom' ? settings.customRatioH : r.h}
                  className="w-4 h-4"
                />
                <span className="text-[11px] font-semibold tabular-nums">
                  {r.label}
                </span>
              </button>
            )
          })}
        </div>

        {settings.aspectPreset === 'custom' && (
          <div className="mt-2.5 flex items-center gap-2">
            <label htmlFor="quick-ratio-w" className="sr-only">
              Custom width
            </label>
            <input
              id="quick-ratio-w"
              type="number"
              min={1}
              max={50}
              step={0.1}
              value={settings.customRatioW}
              onChange={(e) =>
                onChange({
                  customRatioW: Math.max(0.5, Number(e.target.value) || 1),
                })
              }
              className="w-full px-2.5 py-1.5 text-xs tabular-nums rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
            />
            <span className="text-xs font-semibold text-[var(--ink-muted)]">:</span>
            <label htmlFor="quick-ratio-h" className="sr-only">
              Custom height
            </label>
            <input
              id="quick-ratio-h"
              type="number"
              min={1}
              max={50}
              step={0.1}
              value={settings.customRatioH}
              onChange={(e) =>
                onChange({
                  customRatioH: Math.max(0.5, Number(e.target.value) || 1),
                })
              }
              className="w-full px-2.5 py-1.5 text-xs tabular-nums rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
            />
          </div>
        )}
      </div>

      {/* Framing */}
      <div>
        <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Framing
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {QUICK_FRAMING.map(({ id, label, Icon }) => {
            const active = settings.framingMode === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange({ framingMode: id })}
                aria-pressed={active}
                className={`flex flex-col items-center justify-center gap-1 py-2 min-h-[52px] rounded-lg border transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-semibold">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Motion & Source */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold text-[var(--ink-primary)]">
          Motion
        </span>
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
          {(['stop-motion', 'smooth'] as const).map((style) => {
            const active = settings.motionStyle === style
            return (
              <button
                key={style}
                type="button"
                onClick={() => onChange({ motionStyle: style })}
                aria-pressed={active}
                className={`min-h-[36px] rounded-md text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {style === 'stop-motion' ? 'Stop-Motion' : 'Smooth'}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex-1 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
            <button
              type="button"
              onClick={() => onChange({ zoomOrigin: 'random' })}
              aria-pressed={settings.zoomOrigin === 'random'}
              className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                settings.zoomOrigin === 'random'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Random Spot
            </button>
            <button
              type="button"
              onClick={() => onChange({ zoomOrigin: 'custom' })}
              aria-pressed={settings.zoomOrigin === 'custom'}
              className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                settings.zoomOrigin === 'custom'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Per Photo
            </button>
          </div>

          {settings.zoomOrigin === 'random' && (
            <button
              type="button"
              onClick={() => onChange({ randomSeed: settings.randomSeed + 1 })}
              aria-label="Shuffle random positions"
              title="Shuffle random positions"
              className="w-10 h-10 shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--ink-primary)] transition-colors"
            >
              <ShuffleIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        {settings.zoomOrigin === 'custom' && (
          <div className="flex items-center gap-3 pt-1">
            <div
              role="group"
              aria-label="Quick anchor position"
              className="grid grid-cols-3 gap-1 shrink-0"
            >
              {ANCHOR_GRID.map((pt) => {
                const isSelected =
                  Math.abs(curX - pt.x) < 0.08 && Math.abs(curY - pt.y) < 0.08
                return (
                  <button
                    key={pt.label}
                    type="button"
                    title={pt.label}
                    aria-label={`Set Photo ${safeIdx + 1} to ${pt.label}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (selectedPhoto) {
                        onUpdatePhotoOrigin(selectedPhoto.id, pt.x, pt.y)
                      } else {
                        onChange({ customOriginX: pt.x, customOriginY: pt.y })
                      }
                    }}
                    className={`w-7 h-7 rounded border flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected
                          ? 'bg-[var(--accent-ink)]'
                          : 'bg-[var(--ink-muted)]'
                      }`}
                    />
                  </button>
                )
              })}
            </div>
            <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
              Editing <strong className="text-[var(--ink-primary)]">Photo {safeIdx + 1}</strong>.
              Pick a photo below or click directly on the preview.
            </p>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label
              htmlFor="quick-speed"
              className="text-[var(--ink-secondary)] font-medium"
            >
              Speed
            </label>
            <span className="tabular-nums text-[var(--ink-muted)]">
              {settings.secondsPerPhoto.toFixed(2)}s
            </span>
          </div>
          <input
            id="quick-speed"
            type="range"
            min={0.4}
            max={2.6}
            step={0.05}
            value={settings.secondsPerPhoto}
            onChange={(e) =>
              onChange({ secondsPerPhoto: Number(e.target.value) })
            }
            className="studio-slider"
          />
        </div>
      </div>

      {/* Title */}
      <div>
        <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Title
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="quick-left-text" className="sr-only">
              Left text
            </label>
            <input
              id="quick-left-text"
              type="text"
              value={settings.leftText}
              placeholder="my 2026"
              onChange={(e) => onChange({ leftText: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <div>
            <label htmlFor="quick-right-text" className="sr-only">
              Right text
            </label>
            <input
              id="quick-right-text"
              type="text"
              value={settings.rightText}
              placeholder="in pictures"
              onChange={(e) => onChange({ rightText: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
        </div>
      </div>

      {/* Export Status + Actions */}
      <div className="flex flex-col gap-3">
        {isExporting && (
          <div
            aria-live="polite"
            className="p-3 rounded-lg bg-[var(--bg-subtle)] flex flex-col gap-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ink-primary)] tabular-nums">
                Rendering {exportProgress}%
              </span>
              <button
                type="button"
                onClick={onCancelExport}
                className="font-medium text-[var(--danger)] hover:underline underline-offset-2"
              >
                Cancel
              </button>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full bg-[var(--ink-primary)] transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          </div>
        )}

        {exportError && (
          <p role="alert" className="text-xs text-[var(--danger)] leading-relaxed">
            {exportError}
          </p>
        )}

        {exportNotice && (
          <p
            role="status"
            className="text-xs text-[var(--ink-secondary)] leading-relaxed"
          >
            {exportNotice}
          </p>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={photos.length === 0 || isExporting || !detected}
            onClick={() => onExportVideo(1)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors disabled:opacity-40"
          >
            <DownloadIcon className="w-4 h-4" />
            {isExporting
              ? `Exporting ${exportProgress}%`
              : `Export ${detected ? detected.extension.toUpperCase() : 'Video'}`}
          </button>

          <button
            type="button"
            disabled={photos.length === 0 || isExporting}
            onClick={onExportStill}
            aria-label="Save current frame as PNG"
            className="px-3.5 min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-semibold transition-colors disabled:opacity-40"
          >
            PNG
          </button>
        </div>
      </div>
    </div>
  )
}
