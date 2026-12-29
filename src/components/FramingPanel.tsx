import {
  ASPECT_PRESETS,
  type FramingMode,
  type RecapSettings,
} from '../types/recap'

interface FramingPanelProps {
  settings: RecapSettings
  onChange: (patch: Partial<RecapSettings>) => void
}

const FRAMING_MODES: Array<{
  id: FramingMode
  label: string
  description: string
}> = [
  {
    id: 'natural',
    label: 'Natural Frame',
    description: 'Zero crop. Keeps each photo at its exact original ratio.',
  },
  {
    id: 'blur-backdrop',
    label: 'Blurred Backdrop',
    description: 'Zero crop. Full photo over a soft blurred background fill.',
  },
  {
    id: 'solid-mat',
    label: 'Solid Mat',
    description: 'Zero crop. Full photo centered inside a clean color mat.',
  },
  {
    id: 'cover',
    label: 'Fill / Crop',
    description: 'Original cropped look (trims edges to fill the frame).',
  },
]

const BG_SWATCHES = [
  { label: 'Darkroom Black', value: '#121210' },
  { label: 'Warm Charcoal', value: '#22201d' },
  { label: 'Archival Cream', value: '#f4efe6' },
  { label: 'Paper White', value: '#ffffff' },
  { label: 'Deep Pine', value: '#16211c' },
  { label: 'Midnight Ink', value: '#141926' },
]

export function FramingPanel({ settings, onChange }: FramingPanelProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Aspect Ratio Presets */}
      <div>
        <h3 className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Canvas Aspect Ratio
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {ASPECT_PRESETS.map((preset) => {
            const active = settings.aspectPreset === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ aspectPreset: preset.id })}
                aria-pressed={active}
                className={`flex flex-col items-start px-2.5 py-2 min-h-[48px] rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="text-xs font-semibold tabular-nums">
                  {preset.label}
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">
                  {preset.hint}
                </span>
              </button>
            )
          })}
        </div>

        {/* Custom W:H inputs */}
        <div className="mt-3 p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--ink-secondary)]">
              Custom Ratio (Width : Height)
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  aspectPreset: 'custom',
                  customRatioW: settings.customRatioH,
                  customRatioH: settings.customRatioW,
                })
              }
              className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-2"
            >
              Swap W / H
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <label htmlFor="custom-ratio-w" className="sr-only">
                Custom ratio width
              </label>
              <input
                id="custom-ratio-w"
                type="number"
                min={1}
                max={50}
                step={0.1}
                value={settings.customRatioW}
                onChange={(e) =>
                  onChange({
                    aspectPreset: 'custom',
                    customRatioW: Math.max(0.5, Number(e.target.value) || 1),
                  })
                }
                className="w-full px-2.5 py-2 text-sm tabular-nums rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
              />
            </div>
            <span className="text-sm font-semibold text-[var(--ink-muted)]">:</span>
            <div className="flex-1">
              <label htmlFor="custom-ratio-h" className="sr-only">
                Custom ratio height
              </label>
              <input
                id="custom-ratio-h"
                type="number"
                min={1}
                max={50}
                step={0.1}
                value={settings.customRatioH}
                onChange={(e) =>
                  onChange({
                    aspectPreset: 'custom',
                    customRatioH: Math.max(0.5, Number(e.target.value) || 1),
                  })
                }
                className="w-full px-2.5 py-2 text-sm tabular-nums rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Framing Mode Switcher */}
      <div>
        <h3 className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Photo Framing (Uncropped vs Cropped)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {FRAMING_MODES.map((mode) => {
            const active = settings.framingMode === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChange({ framingMode: mode.id })}
                aria-pressed={active}
                className={`p-2.5 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--ink-primary)] mb-0.5">
                  {mode.label}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] leading-snug">
                  {mode.description}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Mode-specific controls */}
      {settings.framingMode === 'solid-mat' && (
        <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-col gap-3">
          <label className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-primary)]">
            <span>Auto-match mat to each photo</span>
            <input
              type="checkbox"
              checked={settings.useAutoMatColor}
              onChange={(e) => onChange({ useAutoMatColor: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)]"
            />
          </label>
          {!settings.useAutoMatColor && (
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mat-color"
                className="text-xs text-[var(--ink-secondary)]"
              >
                Mat color
              </label>
              <input
                id="mat-color"
                type="color"
                value={settings.matColor}
                onChange={(e) => onChange({ matColor: e.target.value })}
                className="w-9 h-7 rounded border border-[var(--border-subtle)] bg-transparent"
              />
            </div>
          )}
        </div>
      )}

      {settings.framingMode === 'blur-backdrop' && (
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="blur-slider" className="font-medium text-[var(--ink-secondary)]">
              Backdrop blur softness
            </label>
            <span className="tabular-nums text-[var(--ink-muted)]">
              {settings.blurIntensity}px
            </span>
          </div>
          <input
            id="blur-slider"
            type="range"
            min={10}
            max={48}
            step={2}
            value={settings.blurIntensity}
            onChange={(e) => onChange({ blurIntensity: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>
      )}

      {/* Frame geometry sliders */}
      <div className="flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="padding-slider" className="font-medium text-[var(--ink-secondary)]">
              Frame margin
            </label>
            <span className="tabular-nums text-[var(--ink-muted)]">
              {settings.framePadding}%
            </span>
          </div>
          <input
            id="padding-slider"
            type="range"
            min={0}
            max={24}
            step={1}
            value={settings.framePadding}
            onChange={(e) => onChange({ framePadding: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="radius-slider" className="font-medium text-[var(--ink-secondary)]">
              Corner radius
            </label>
            <span className="tabular-nums text-[var(--ink-muted)]">
              {settings.cornerRadius}px
            </span>
          </div>
          <input
            id="radius-slider"
            type="range"
            min={0}
            max={40}
            step={2}
            value={settings.cornerRadius}
            onChange={(e) => onChange({ cornerRadius: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--ink-primary)]">
            <input
              type="checkbox"
              checked={settings.showBorder}
              onChange={(e) => onChange({ showBorder: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            Show frame border
          </label>
          {settings.showBorder && (
            <div className="flex items-center gap-2">
              <label htmlFor="border-color" className="sr-only">
                Border color
              </label>
              <input
                id="border-color"
                type="color"
                value={settings.borderColor}
                onChange={(e) => onChange({ borderColor: e.target.value })}
                className="w-8 h-7 rounded border border-[var(--border-subtle)] bg-transparent"
              />
            </div>
          )}
        </div>
      </div>

      {/* Canvas Background */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
            Canvas Background
          </h3>
          <label htmlFor="canvas-bg-picker" className="sr-only">
            Custom canvas background color
          </label>
          <input
            id="canvas-bg-picker"
            type="color"
            value={settings.backgroundColor}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="w-8 h-7 rounded border border-[var(--border-subtle)] bg-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {BG_SWATCHES.map((sw) => {
            const active =
              settings.backgroundColor.toLowerCase() === sw.value.toLowerCase()
            return (
              <button
                key={sw.value}
                type="button"
                title={sw.label}
                aria-label={`Set canvas background to ${sw.label}`}
                aria-pressed={active}
                onClick={() => {
                  const isLight =
                    sw.value === '#f4efe6' || sw.value === '#ffffff'
                  onChange({
                    backgroundColor: sw.value,
                    textColor: isLight ? '#171614' : '#f4f1ea',
                    borderColor: isLight ? '#171614' : '#f4f1ea',
                  })
                }}
                className={`w-8 h-8 rounded-md border transition-transform ${
                  active
                    ? 'border-[var(--accent)] scale-105 ring-2 ring-[var(--accent)]'
                    : 'border-[var(--border-strong)]'
                }`}
                style={{ backgroundColor: sw.value }}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
