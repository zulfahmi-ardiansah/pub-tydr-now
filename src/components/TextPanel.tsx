import type { RecapSettings, TextFont, TextLayout } from '../types/recap'

interface TextPanelProps {
  settings: RecapSettings
  onChange: (patch: Partial<RecapSettings>) => void
}

const TEXT_LAYOUTS: Array<{ id: TextLayout; label: string }> = [
  { id: 'flanked', label: 'Flanked' },
  { id: 'top-bottom', label: 'Top/Btm' },
  { id: 'bottom-caption', label: 'Bottom' },
  { id: 'none', label: 'Off' },
]

const TEXT_FONTS: Array<{ id: TextFont; label: string }> = [
  { id: 'sans', label: 'Sans' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
]

export function TextPanel({ settings, onChange }: TextPanelProps) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Layout
        </span>
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
          {TEXT_LAYOUTS.map((layout) => {
            const active = settings.textLayout === layout.id
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => onChange({ textLayout: layout.id })}
                aria-pressed={active}
                className={`px-1 min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {layout.label}
              </button>
            )
          })}
        </div>
      </div>

      {settings.textLayout !== 'none' && (
        <>
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-[var(--ink-primary)]">
              Copy
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                aria-label="Left title text"
                type="text"
                value={settings.leftText}
                placeholder="my 2026"
                onChange={(e) => onChange({ leftText: e.target.value })}
                className="w-full px-2.5 py-2 text-xs rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--ink-primary)]"
              />
              <input
                aria-label="Right title text"
                type="text"
                value={settings.rightText}
                placeholder="in pictures"
                onChange={(e) => onChange({ rightText: e.target.value })}
                className="w-full px-2.5 py-2 text-xs rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--ink-primary)]"
              />
            </div>
            <input
              aria-label="Bottom subtitle text"
              type="text"
              value={settings.subtitleText}
              placeholder="Bottom subtitle (optional)"
              onChange={(e) => onChange({ subtitleText: e.target.value })}
              className="w-full px-2.5 py-2 text-xs rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
              Typeface
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
              {TEXT_FONTS.map((f) => {
                const active = settings.textFont === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChange({ textFont: f.id })}
                    aria-pressed={active}
                    className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="text-size-slider"
                  className="font-semibold text-[var(--ink-primary)]"
                >
                  Font Size
                </label>
                <span className="tabular-nums text-[var(--ink-muted)]">
                  {Math.round(settings.textSize * 100)}%
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)] mb-2.5">
                {[
                  { label: 'S', value: 0.65 },
                  { label: 'M', value: 0.85 },
                  { label: 'L', value: 1.15 },
                  { label: 'XL', value: 1.5 },
                ].map((preset) => {
                  const active = Math.abs(settings.textSize - preset.value) < 0.04
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChange({ textSize: preset.value })}
                      aria-pressed={active}
                      className={`min-h-[30px] rounded-md text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
              <input
                id="text-size-slider"
                type="range"
                min={0.4}
                max={2.2}
                step={0.05}
                value={settings.textSize}
                onChange={(e) =>
                  onChange({ textSize: Number(e.target.value) })
                }
                className="studio-slider"
              />
            </div>

            <div className="flex items-center justify-between">
              <label
                htmlFor="text-color-picker"
                className="text-xs font-semibold text-[var(--ink-primary)]"
              >
                Color
              </label>
              <input
                id="text-color-picker"
                type="color"
                value={settings.textColor}
                onChange={(e) => onChange({ textColor: e.target.value })}
                className="w-8 h-7 rounded border border-[var(--border-strong)] bg-transparent"
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
