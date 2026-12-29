import { getPhotoAnchor } from '../lib/renderer'
import type {
  MotionStyle,
  PhotoItem,
  RecapSettings,
  ZoomDirection,
  ZoomOrigin,
} from '../types/recap'
import { ShuffleIcon } from './Icons'

interface MotionTextPanelProps {
  photos: PhotoItem[]
  settings: RecapSettings
  selectedPhotoIndex: number
  onSelectPhotoIndex: (index: number) => void
  onChange: (patch: Partial<RecapSettings>) => void
  onUpdatePhotoOrigin: (photoId: string, x: number, y: number) => void
  onApplyOriginToAll: (x: number, y: number) => void
  onClearAllCustomOrigins: () => void
}

const MOTION_STYLES: Array<{ id: MotionStyle; label: string }> = [
  { id: 'stop-motion', label: 'Stop-Motion' },
  { id: 'smooth', label: 'Smooth' },
  { id: 'slideshow', label: 'Slideshow' },
]

const ZOOM_DIRECTIONS: Array<{ id: ZoomDirection; label: string }> = [
  { id: 'out', label: 'Zoom Out' },
  { id: 'in', label: 'Zoom In' },
  { id: 'bounce', label: 'Out & In' },
]

const ZOOM_ORIGINS: Array<{ id: ZoomOrigin; label: string }> = [
  { id: 'random', label: 'Random' },
  { id: 'custom', label: 'Per Photo' },
  { id: 'orbit', label: 'Corners' },
  { id: 'center', label: 'Center' },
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

export function MotionTextPanel({
  photos,
  settings,
  selectedPhotoIndex,
  onSelectPhotoIndex,
  onChange,
  onUpdatePhotoOrigin,
  onApplyOriginToAll,
  onClearAllCustomOrigins,
}: MotionTextPanelProps) {
  const isZoom = settings.motionStyle !== 'slideshow'
  const safeIdx =
    photos.length > 0
      ? Math.max(0, Math.min(selectedPhotoIndex, photos.length - 1))
      : 0
  const selectedPhoto = photos[safeIdx]
  const [curX, curY] = selectedPhoto
    ? getPhotoAnchor(safeIdx, settings, selectedPhoto)
    : [settings.customOriginX, settings.customOriginY]

  const setActivePoint = (x: number, y: number) => {
    if (selectedPhoto) {
      onUpdatePhotoOrigin(selectedPhoto.id, x, y)
    } else {
      onChange({ customOriginX: x, customOriginY: y })
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Motion Style */}
      <div>
        <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
          Style
        </span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
          {MOTION_STYLES.map((mode) => {
            const active = settings.motionStyle === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChange({ motionStyle: mode.id })}
                aria-pressed={active}
                className={`px-2 min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {mode.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Source Point */}
      {isZoom && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[var(--ink-primary)]">
              Source Point
            </span>
            {settings.zoomOrigin === 'random' && (
              <button
                type="button"
                onClick={() =>
                  onChange({ randomSeed: settings.randomSeed + 1 })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <ShuffleIcon className="w-3.5 h-3.5" />
                Shuffle
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
            {ZOOM_ORIGINS.map((origin) => {
              const active = settings.zoomOrigin === origin.id
              return (
                <button
                  key={origin.id}
                  type="button"
                  onClick={() => onChange({ zoomOrigin: origin.id })}
                  aria-pressed={active}
                  className={`px-1.5 min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {origin.label}
                </button>
              )
            })}
          </div>

          {settings.zoomOrigin === 'custom' && (
            <div className="mt-3 p-3 rounded-lg bg-[var(--bg-subtle)] flex flex-col gap-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--ink-primary)]">
                  Editing Photo {safeIdx + 1} of {Math.max(1, photos.length)}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onApplyOriginToAll(curX, curY)}
                    className="font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-2"
                  >
                    Apply all
                  </button>
                  <button
                    type="button"
                    onClick={onClearAllCustomOrigins}
                    className="font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline underline-offset-2"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Per-image source list for every uploaded photo */}
              {photos.length > 0 && (
                <div className="flex flex-col gap-1 max-h-[144px] overflow-y-auto pr-0.5">
                  {photos.map((photo, idx) => {
                    const [px, py] = getPhotoAnchor(idx, settings, photo)
                    const isSelected = idx === safeIdx
                    const pctX = Math.round((px + 1) * 50)
                    const pctY = Math.round((py + 1) * 50)
                    return (
                      <div
                        key={photo.id}
                        className={`flex items-center gap-2 p-1.5 rounded-md border transition-colors ${
                          isSelected
                            ? 'border-[var(--ink-primary)] bg-[var(--bg-surface)]'
                            : 'border-transparent hover:bg-[var(--bg-surface)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectPhotoIndex(idx)}
                          className="flex items-center gap-2 flex-1 min-w-0 text-left"
                        >
                          <img
                            src={photo.url}
                            alt=""
                            width={28}
                            height={28}
                            className="w-7 h-7 rounded object-cover bg-[var(--stage-bg)] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-semibold text-[var(--ink-primary)] truncate">
                              #{idx + 1} {photo.name}
                            </div>
                            <div className="text-[10px] text-[var(--ink-muted)] tabular-nums">
                              {pctX}% · {pctY}%
                            </div>
                          </div>
                        </button>

                        <label htmlFor={`origin-preset-${photo.id}`} className="sr-only">
                          Source preset for photo {idx + 1}
                        </label>
                        <select
                          id={`origin-preset-${photo.id}`}
                          value={
                            CUSTOM_ANCHOR_GRID.find(
                              (g) =>
                                Math.abs(g.x - px) < 0.08 &&
                                Math.abs(g.y - py) < 0.08,
                            )?.label ?? 'Custom'
                          }
                          onChange={(e) => {
                            const found = CUSTOM_ANCHOR_GRID.find(
                              (g) => g.label === e.target.value,
                            )
                            if (found) {
                              onSelectPhotoIndex(idx)
                              onUpdatePhotoOrigin(photo.id, found.x, found.y)
                            }
                          }}
                          className="text-[11px] px-1.5 py-1 rounded border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--ink-primary)] shrink-0"
                        >
                          {CUSTOM_ANCHOR_GRID.map((g) => (
                            <option key={g.label} value={g.label}>
                              {g.label}
                            </option>
                          ))}
                          <option value="Custom" disabled>
                            Custom
                          </option>
                        </select>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="flex items-start gap-3">
                <div
                  role="group"
                  aria-label="Quick anchor position"
                  className="grid grid-cols-3 gap-1 shrink-0"
                >
                  {CUSTOM_ANCHOR_GRID.map((pt) => {
                    const isSelected =
                      Math.abs(curX - pt.x) < 0.08 &&
                      Math.abs(curY - pt.y) < 0.08
                    return (
                      <button
                        key={pt.label}
                        type="button"
                        title={pt.label}
                        aria-label={`Set Photo ${safeIdx + 1} to ${pt.label}`}
                        aria-pressed={isSelected}
                        onClick={() => setActivePoint(pt.x, pt.y)}
                        className={`w-7 h-7 rounded border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-page)]'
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
                        X
                      </label>
                      <span className="tabular-nums text-[var(--ink-muted)]">
                        {Math.round((curX + 1) * 50)}%
                      </span>
                    </div>
                    <input
                      id="origin-x-slider"
                      type="range"
                      min={-0.85}
                      max={0.85}
                      step={0.05}
                      value={curX}
                      onChange={(e) =>
                        setActivePoint(Number(e.target.value), curY)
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
                        Y
                      </label>
                      <span className="tabular-nums text-[var(--ink-muted)]">
                        {Math.round((curY + 1) * 50)}%
                      </span>
                    </div>
                    <input
                      id="origin-y-slider"
                      type="range"
                      min={-0.85}
                      max={0.85}
                      step={0.05}
                      value={curY}
                      onChange={(e) =>
                        setActivePoint(curX, Number(e.target.value))
                      }
                      className="studio-slider"
                    />
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[var(--ink-muted)]">
                Select a photo in the bottom strip, then click the preview to
                place it.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Direction */}
      {isZoom && (
        <div>
          <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
            Direction
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
            {ZOOM_DIRECTIONS.map((dir) => {
              const active = settings.zoomDirection === dir.id
              return (
                <button
                  key={dir.id}
                  type="button"
                  onClick={() => onChange({ zoomDirection: dir.id })}
                  aria-pressed={active}
                  className={`px-2 min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {dir.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Timing & Dynamics */}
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
                  Nested scale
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
                  {settings.nestDepth + 1}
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
                  Shake &amp; micro-zoom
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

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="grain-slider"
                  className="font-medium text-[var(--ink-secondary)]"
                >
                  Film grain
                </label>
                <span className="tabular-nums text-[var(--ink-muted)]">
                  {settings.filmGrain === 0 ? 'Off' : `${settings.filmGrain}%`}
                </span>
              </div>
              <input
                id="grain-slider"
                type="range"
                min={0}
                max={100}
                step={2}
                value={settings.filmGrain}
                onChange={(e) =>
                  onChange({ filmGrain: Number(e.target.value) })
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
                {settings.stopMotionSteps}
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
          <span>Seamless loop</span>
          <input
            type="checkbox"
            checked={settings.seamlessLoop}
            onChange={(e) => onChange({ seamlessLoop: e.target.checked })}
            className="w-4 h-4 accent-[var(--ink-primary)]"
          />
        </label>
      </div>
    </div>
  )
}
