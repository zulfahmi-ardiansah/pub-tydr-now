import type {
  MotionStyle,
  RecapSettings,
  TextFont,
  TextLayout,
  ZoomDirection,
  ZoomOrigin,
} from '../types/recap'

interface MotionTextPanelProps {
  settings: RecapSettings
  onChange: (patch: Partial<RecapSettings>) => void
}

const MOTION_STYLES: Array<{
  id: MotionStyle
  label: string
  hint: string
}> = [
  { id: 'smooth', label: 'Smooth Zoom', hint: 'Continuous glide' },
  { id: 'stop-motion', label: 'Stop-Motion', hint: 'Stepped analog snap' },
  { id: 'slideshow', label: 'Slideshow', hint: 'Clean crossfade' },
]

const ZOOM_DIRECTIONS: Array<{
  id: ZoomDirection
  label: string
  hint: string
}> = [
  { id: 'out', label: 'Zoom Out', hint: 'Shrinks into next' },
  { id: 'in', label: 'Zoom In', hint: 'Expands from inside' },
  { id: 'bounce', label: 'Out & In', hint: 'Reverses smoothly' },
]

const ZOOM_ORIGINS: Array<{
  id: ZoomOrigin
  label: string
  hint: string
}> = [
  { id: 'center', label: 'Center', hint: 'Classic center' },
  { id: 'random', label: 'Random', hint: 'Top-right, bottom-left...' },
  { id: 'orbit', label: 'Corners', hint: 'Cycles 4 corners' },
  { id: 'custom', label: 'Custom', hint: 'Pick exact point' },
]

const CUSTOM_ANCHOR_GRID: Array<{ label: string; x: number; y: number }> = [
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

const TEXT_LAYOUTS: Array<{ id: TextLayout; label: string }> = [
  { id: 'flanked', label: 'Flanked Sides' },
  { id: 'top-bottom', label: 'Top & Bottom' },
  { id: 'bottom-caption', label: 'Bottom Line' },
  { id: 'none', label: 'No Title' },
]

const TEXT_FONTS: Array<{ id: TextFont; label: string }> = [
  { id: 'serif', label: 'Editorial Serif' },
  { id: 'sans', label: 'Clean Sans' },
  { id: 'mono', label: 'Typewriter Mono' },
]

export function MotionTextPanel({ settings, onChange }: MotionTextPanelProps) {
  const isZoom = settings.motionStyle !== 'slideshow'

  return (
    <div className="flex flex-col gap-5">
      {/* Motion Style */}
      <div>
        <h3 className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Motion Style
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {MOTION_STYLES.map((mode) => {
            const active = settings.motionStyle === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() =>
                  onChange(
                    mode.id === 'stop-motion'
                      ? { motionStyle: mode.id, zoomOrigin: 'random' }
                      : { motionStyle: mode.id },
                  )
                }
                aria-pressed={active}
                className={`p-2 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--ink-primary)]">
                  {mode.label}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] leading-tight mt-0.5">
                  {mode.hint}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Zoom Source / Origin (Center, Random Corners, Orbit) */}
      {isZoom && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
              Zoom Source Point
            </h3>
            {settings.zoomOrigin === 'random' && (
              <button
                type="button"
                onClick={() =>
                  onChange({ randomSeed: settings.randomSeed + 1 })
                }
                className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-2"
              >
                Shuffle source
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ZOOM_ORIGINS.map((origin) => {
              const active = settings.zoomOrigin === origin.id
              return (
                <button
                  key={origin.id}
                  type="button"
                  onClick={() => onChange({ zoomOrigin: origin.id })}
                  aria-pressed={active}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[var(--ink-primary)]">
                    {origin.label}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] leading-tight mt-0.5">
                    {origin.hint}
                  </div>
                </button>
              )
            })}
          </div>

          {settings.zoomOrigin === 'custom' && (
            <div className="mt-2.5 p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div
                  role="group"
                  aria-label="Quick anchor position"
                  className="grid grid-cols-3 gap-1 shrink-0"
                >
                  {CUSTOM_ANCHOR_GRID.map((pt) => {
                    const isSelected =
                      Math.abs(settings.customOriginX - pt.x) < 0.08 &&
                      Math.abs(settings.customOriginY - pt.y) < 0.08
                    return (
                      <button
                        key={pt.label}
                        type="button"
                        title={pt.label}
                        aria-label={`Set source point to ${pt.label}`}
                        aria-pressed={isSelected}
                        onClick={() =>
                          onChange({
                            customOriginX: pt.x,
                            customOriginY: pt.y,
                          })
                        }
                        className={`w-7 h-7 rounded border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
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

                <div className="flex-1 flex flex-col gap-2 min-w-0">
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <label
                        htmlFor="origin-x-slider"
                        className="font-medium text-[var(--ink-secondary)]"
                      >
                        Horizontal (X)
                      </label>
                      <span className="tabular-nums text-[var(--ink-muted)]">
                        {Math.round((settings.customOriginX + 1) * 50)}%
                      </span>
                    </div>
                    <input
                      id="origin-x-slider"
                      type="range"
                      min={-0.85}
                      max={0.85}
                      step={0.05}
                      value={settings.customOriginX}
                      onChange={(e) =>
                        onChange({ customOriginX: Number(e.target.value) })
                      }
                      className="studio-slider"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <label
                        htmlFor="origin-y-slider"
                        className="font-medium text-[var(--ink-secondary)]"
                      >
                        Vertical (Y)
                      </label>
                      <span className="tabular-nums text-[var(--ink-muted)]">
                        {Math.round((settings.customOriginY + 1) * 50)}%
                      </span>
                    </div>
                    <input
                      id="origin-y-slider"
                      type="range"
                      min={-0.85}
                      max={0.85}
                      step={0.05}
                      value={settings.customOriginY}
                      onChange={(e) =>
                        onChange({ customOriginY: Number(e.target.value) })
                      }
                      className="studio-slider"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Direction (works for both Smooth Zoom and Stop-Motion) */}
      {isZoom && (
        <div>
          <h3 className="text-xs font-semibold text-[var(--ink-primary)] mb-2">
            Zoom Direction
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {ZOOM_DIRECTIONS.map((dir) => {
              const active = settings.zoomDirection === dir.id
              return (
                <button
                  key={dir.id}
                  type="button"
                  onClick={() => onChange({ zoomDirection: dir.id })}
                  aria-pressed={active}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[var(--ink-primary)]">
                    {dir.label}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] leading-tight mt-0.5">
                    {dir.hint}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Pacing sliders */}
      <div className="flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label
              htmlFor="speed-slider"
              className="font-medium text-[var(--ink-secondary)]"
            >
              Seconds per photo
            </label>
            <span className="tabular-nums text-[var(--ink-muted)]">
              {settings.secondsPerPhoto.toFixed(2)}s
            </span>
          </div>
          <input
            id="speed-slider"
            type="range"
            min={0.3}
            max={3.0}
            step={0.05}
            value={settings.secondsPerPhoto}
            onChange={(e) =>
              onChange({ secondsPerPhoto: Number(e.target.value) })
            }
            className="studio-slider"
          />
        </div>

        {isZoom && (
          <>
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="nest-slider"
                  className="font-medium text-[var(--ink-secondary)]"
                >
                  Nested photo scale
                </label>
                <span className="tabular-nums text-[var(--ink-muted)]">
                  {Math.round(settings.zoomNestRatio * 100)}%
                </span>
              </div>
              <input
                id="nest-slider"
                type="range"
                min={0.14}
                max={0.55}
                step={0.02}
                value={settings.zoomNestRatio}
                onChange={(e) =>
                  onChange({ zoomNestRatio: Number(e.target.value) })
                }
                className="studio-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="depth-slider"
                  className="font-medium text-[var(--ink-secondary)]"
                >
                  Visible photos
                </label>
                <span className="tabular-nums text-[var(--ink-muted)]">
                  {settings.nestDepth + 1} photos
                </span>
              </div>
              <input
                id="depth-slider"
                type="range"
                min={1}
                max={5}
                step={1}
                value={settings.nestDepth}
                onChange={(e) =>
                  onChange({ nestDepth: Number(e.target.value) })
                }
                className="studio-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="shake-slider"
                  className="font-medium text-[var(--ink-secondary)]"
                >
                  Subtle shake &amp; micro-zoom
                </label>
                <span className="tabular-nums text-[var(--ink-muted)]">
                  {settings.cameraMotion === 0
                    ? 'Off'
                    : `${settings.cameraMotion}%`}
                </span>
              </div>
              <input
                id="shake-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={settings.cameraMotion}
                onChange={(e) =>
                  onChange({ cameraMotion: Number(e.target.value) })
                }
                className="studio-slider"
              />
            </div>
          </>
        )}

        {settings.motionStyle === 'stop-motion' && (
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label
                htmlFor="steps-slider"
                className="font-medium text-[var(--ink-secondary)]"
              >
                Stop-motion steps
              </label>
              <span className="tabular-nums text-[var(--ink-muted)]">
                {settings.stopMotionSteps} steps
              </span>
            </div>
            <input
              id="steps-slider"
              type="range"
              min={2}
              max={12}
              step={1}
              value={settings.stopMotionSteps}
              onChange={(e) =>
                onChange({ stopMotionSteps: Number(e.target.value) })
              }
              className="studio-slider"
            />
          </div>
        )}

        <label className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-primary)] pt-1">
          <span>Seamless infinite loop</span>
          <input
            type="checkbox"
            checked={settings.seamlessLoop}
            onChange={(e) => onChange({ seamlessLoop: e.target.checked })}
            className="w-4 h-4 accent-[var(--accent)]"
          />
        </label>
      </div>

      {/* Text Overlay */}
      <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-3">
        <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
          Title & Captions
        </h3>

        <div className="grid grid-cols-2 gap-1.5">
          {TEXT_LAYOUTS.map((layout) => {
            const active = settings.textLayout === layout.id
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => onChange({ textLayout: layout.id })}
                aria-pressed={active}
                className={`px-2.5 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                }`}
              >
                {layout.label}
              </button>
            )
          })}
        </div>

        {settings.textLayout !== 'none' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="left-text-input"
                  className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1"
                >
                  Left / Prefix
                </label>
                <input
                  id="left-text-input"
                  type="text"
                  value={settings.leftText}
                  placeholder="my"
                  onChange={(e) => onChange({ leftText: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-sm rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                />
              </div>
              <div>
                <label
                  htmlFor="right-text-input"
                  className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1"
                >
                  Right / Year
                </label>
                <input
                  id="right-text-input"
                  type="text"
                  value={settings.rightText}
                  placeholder="2026"
                  onChange={(e) => onChange({ rightText: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-sm rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="subtitle-text-input"
                className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1"
              >
                Subtitle
              </label>
              <input
                id="subtitle-text-input"
                type="text"
                value={settings.subtitleText}
                placeholder="in pictures"
                onChange={(e) => onChange({ subtitleText: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {TEXT_FONTS.map((f) => {
                const active = settings.textFont === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChange({ textFont: f.id })}
                    aria-pressed={active}
                    className={`px-2 py-2 rounded-md border text-xs font-medium ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs mb-1">
                  <label
                    htmlFor="text-size-slider"
                    className="font-medium text-[var(--ink-secondary)]"
                  >
                    Text size
                  </label>
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    {Math.round(settings.textSize * 100)}%
                  </span>
                </div>
                <input
                  id="text-size-slider"
                  type="range"
                  min={0.6}
                  max={1.5}
                  step={0.05}
                  value={settings.textSize}
                  onChange={(e) =>
                    onChange({ textSize: Number(e.target.value) })
                  }
                  className="studio-slider"
                />
              </div>
              <div className="flex flex-col items-center">
                <label
                  htmlFor="text-color-picker"
                  className="text-[11px] font-medium text-[var(--ink-secondary)] mb-1"
                >
                  Color
                </label>
                <input
                  id="text-color-picker"
                  type="color"
                  value={settings.textColor}
                  onChange={(e) => onChange({ textColor: e.target.value })}
                  className="w-9 h-7 rounded border border-[var(--border-subtle)] bg-transparent"
                />
              </div>
            </div>
          </>
        )}

        <label className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-primary)] pt-1">
          <span>Show per-photo label (Jan, Feb...)</span>
          <input
            type="checkbox"
            checked={settings.showPhotoLabels}
            onChange={(e) => onChange({ showPhotoLabels: e.target.checked })}
            className="w-4 h-4 accent-[var(--accent)]"
          />
        </label>
      </div>
    </div>
  )
}
