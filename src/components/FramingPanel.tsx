import {
  ASPECT_PRESETS,
  type FramingMode,
  type RecapSettings,
} from '../types/recap'
import {
  FrameBlurIcon,
  FrameCropIcon,
  FrameMatIcon,
  FrameNaturalIcon,
  RatioBoxIcon,
} from './Icons'

interface FramingPanelProps {
  settings: RecapSettings
  onChange: (patch: Partial<RecapSettings>) => void
}

const FRAMING_MODES: Array<{
  id: FramingMode
  label: string
  Icon: typeof FrameNaturalIcon
}> = [
  { id: 'natural', label: 'Natural', Icon: FrameNaturalIcon },
  { id: 'blur-backdrop', label: 'Blur', Icon: FrameBlurIcon },
  { id: 'solid-mat', label: 'Mat', Icon: FrameMatIcon },
  { id: 'cover', label: 'Crop', Icon: FrameCropIcon },
]

const BG_SWATCHES = [
  { label: 'Pure Black', value: '#090909' },
  { label: 'Charcoal', value: '#1f1f1f' },
  { label: 'Neutral Gray', value: '#737373' },
  { label: 'Off White', value: '#f5f5f4' },
  { label: 'Pure White', value: '#ffffff' },
]

export function FramingPanel({ settings, onChange }: FramingPanelProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Aspect Ratio Presets */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[var(--ink-primary)]">
            Aspect Ratio
          </span>
          {settings.aspectPreset === 'custom' && (
            <button
              type="button"
              onClick={() =>
                onChange({
                  customRatioW: settings.customRatioH,
                  customRatioH: settings.customRatioW,
                })
              }
              className="text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline underline-offset-2"
            >
              Swap W / H
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ASPECT_PRESETS.map((preset) => {
            const active = settings.aspectPreset === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ aspectPreset: preset.id })}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 px-2.5 min-h-[34px] rounded-md border transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <RatioBoxIcon
                  w={preset.id === 'custom' ? settings.customRatioW : preset.w}
                  h={preset.id === 'custom' ? settings.customRatioH : preset.h}
                  className="w-3.5 h-3.5 shrink-0"
                />
                <span className="text-xs font-semibold tabular-nums">
                  {preset.label}
                </span>
              </button>
            )
          })}
        </div>

        {settings.aspectPreset === 'custom' && (
          <div className="mt-2.5 flex items-center gap-2">
            <label htmlFor="adv-ratio-w" className="sr-only">
              Custom width
            </label>
            <input
              id="adv-ratio-w"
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
              className="w-full px-2.5 py-1.5 text-xs tabular-nums rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--ink-primary)]"
            />
            <span className="text-xs font-semibold text-[var(--ink-muted)]">:</span>
            <label htmlFor="adv-ratio-h" className="sr-only">
              Custom height
            </label>
            <input
              id="adv-ratio-h"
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
              className="w-full px-2.5 py-1.5 text-xs tabular-nums rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--ink-primary)]"
            />
          </div>
        )}
      </div>

      {/* Framing Mode */}
      <div>
        <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Framing
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {FRAMING_MODES.map(({ id, label, Icon }) => {
            const active = settings.framingMode === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange({ framingMode: id })}
                aria-pressed={active}
                className={`flex flex-col items-center justify-center gap-1 py-2 min-h-[50px] rounded-lg border transition-colors ${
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

      {/* Mode-specific controls */}
      {settings.framingMode === 'solid-mat' && (
        <div className="p-3 rounded-lg bg-[var(--bg-subtle)] flex flex-col gap-2.5">
          <label className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-primary)]">
            <span>Auto-match mat to photo</span>
            <input
              type="checkbox"
              checked={settings.useAutoMatColor}
              onChange={(e) => onChange({ useAutoMatColor: e.target.checked })}
              className="w-4 h-4 accent-[var(--ink-primary)]"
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
                className="w-8 h-6 rounded border border-[var(--border-strong)] bg-transparent"
              />
            </div>
          )}
        </div>
      )}

      {settings.framingMode === 'blur-backdrop' && (
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label
              htmlFor="blur-slider"
              className="font-medium text-[var(--ink-secondary)]"
            >
              Blur softness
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
            onChange={(e) =>
              onChange({ blurIntensity: Number(e.target.value) })
            }
            className="studio-slider"
          />
        </div>
      )}

      {/* Geometry sliders */}
      <div className="flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label
              htmlFor="padding-slider"
              className="font-medium text-[var(--ink-secondary)]"
            >
              Margin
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
            <label
              htmlFor="radius-slider"
              className="font-medium text-[var(--ink-secondary)]"
            >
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

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--ink-primary)]">
            <input
              type="checkbox"
              checked={settings.showBorder}
              onChange={(e) => onChange({ showBorder: e.target.checked })}
              className="w-4 h-4 accent-[var(--ink-primary)]"
            />
            Frame border
          </label>
          {settings.showBorder && (
            <>
              <label htmlFor="border-color" className="sr-only">
                Border color
              </label>
              <input
                id="border-color"
                type="color"
                value={settings.borderColor}
                onChange={(e) => onChange({ borderColor: e.target.value })}
                className="w-8 h-6 rounded border border-[var(--border-strong)] bg-transparent"
              />
            </>
          )}
        </div>
      </div>

      {/* Canvas Background */}
      <div className="pt-3 border-t border-[var(--border-subtle)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[var(--ink-primary)]">
            Background
          </span>
          <label htmlFor="canvas-bg-picker" className="sr-only">
            Custom background color
          </label>
          <input
            id="canvas-bg-picker"
            type="color"
            value={settings.backgroundColor}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="w-7 h-6 rounded border border-[var(--border-strong)] bg-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          {BG_SWATCHES.map((sw) => {
            const active =
              settings.backgroundColor.toLowerCase() === sw.value.toLowerCase()
            return (
              <button
                key={sw.value}
                type="button"
                title={sw.label}
                aria-label={`Set background to ${sw.label}`}
                aria-pressed={active}
                onClick={() => {
                  const isLight =
                    sw.value === '#f5f5f4' || sw.value === '#ffffff'
                  onChange({
                    backgroundColor: sw.value,
                    textColor: isLight ? '#0a0a0a' : '#ffffff',
                    borderColor: isLight ? '#0a0a0a' : '#ffffff',
                  })
                }}
                className={`w-7 h-7 rounded-md border transition-transform ${
                  active
                    ? 'border-[var(--ink-primary)] scale-105 ring-2 ring-[var(--ink-primary)]'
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
