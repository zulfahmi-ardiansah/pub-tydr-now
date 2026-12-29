import { useEffect, useRef } from 'react'
import {
  getExportDimensions,
  getTotalDuration,
  renderRecapFrame,
} from '../lib/renderer'
import type { PhotoItem, RecapSettings } from '../types/recap'
import { PauseIcon, PlayIcon, UploadIcon } from './Icons'

interface PreviewStageProps {
  photos: PhotoItem[]
  settings: RecapSettings
  isPlaying: boolean
  currentTime: number
  isLoadingSamples: boolean
  selectedPhotoIndex: number
  onTogglePlay: () => void
  onSeek: (time: number) => void
  onUploadClick: () => void
  onLoadSamples: () => void
  onActiveIndexChange?: (index: number) => void
  onCanvasPlaceOrigin?: (x: number, y: number) => void
}

function formatTime(sec: number): string {
  const safe = Math.max(0, sec)
  const mins = Math.floor(safe / 60)
  const rem = (safe % 60).toFixed(1).padStart(4, '0')
  return `${mins}:${rem}`
}

export function PreviewStage({
  photos,
  settings,
  isPlaying,
  currentTime,
  isLoadingSamples,
  selectedPhotoIndex,
  onTogglePlay,
  onSeek,
  onUploadClick,
  onLoadSamples,
  onActiveIndexChange,
  onCanvasPlaceOrigin,
}: PreviewStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dims = getExportDimensions(settings)
  const totalDuration = getTotalDuration(photos.length, settings)

  const previewScale = Math.min(1, 960 / Math.max(dims.width, dims.height))
  const canvasW = Math.max(2, Math.round((dims.width * previewScale) / 2) * 2)
  const canvasH = Math.max(2, Math.round((dims.height * previewScale) / 2) * 2)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const activeIdx = renderRecapFrame(
      ctx,
      photos,
      settings,
      currentTime,
      canvasW,
      canvasH,
    )
    if (onActiveIndexChange && activeIdx >= 0) {
      onActiveIndexChange(activeIdx)
    }
  }, [photos, settings, currentTime, canvasW, canvasH, onActiveIndexChange])

  const canClickPlace =
    settings.motionStyle !== 'slideshow' &&
    settings.zoomOrigin === 'custom' &&
    photos.length > 0 &&
    Boolean(onCanvasPlaceOrigin)

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canClickPlace || !onCanvasPlaceOrigin) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    const clampedX = Math.round(Math.max(-0.85, Math.min(0.85, nx)) * 20) / 20
    const clampedY = Math.round(Math.max(-0.85, Math.min(0.85, ny)) * 20) / 20
    onCanvasPlaceOrigin(clampedX, clampedY)
  }

  return (
    <section
      aria-label="Preview canvas"
      className="flex-1 min-h-0 flex flex-col items-center justify-between px-3 py-2.5 sm:px-8 sm:py-4 min-w-0"
    >
      {/* Canvas fits dynamically inside available viewport height */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
        {photos.length === 0 ? (
          <div className="max-w-xs text-center">
            <h2 className="text-base font-semibold tracking-tight text-[var(--ink-primary)] mb-1.5">
              Add photos to start
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mb-5 leading-relaxed">
              Every photo stays uncropped at your chosen ratio. Everything runs
              locally in your browser.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onUploadClick}
                className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors"
              >
                <UploadIcon className="w-4 h-4" />
                Add Photos
              </button>
              <button
                type="button"
                onClick={onLoadSamples}
                disabled={isLoadingSamples}
                className="inline-flex items-center px-3.5 min-h-[44px] rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-medium transition-colors disabled:opacity-50"
              >
                {isLoadingSamples ? 'Loading...' : 'Samples'}
              </button>
            </div>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={canvasW}
            height={canvasH}
            onClick={handleCanvasClick}
            aria-label={`Live ${dims.ratioLabel} recap preview`}
            className={`max-w-full max-h-full w-auto h-auto rounded shadow-sm border border-[var(--border-subtle)] ${
              canClickPlace ? 'cursor-crosshair' : ''
            }`}
            style={{
              aspectRatio: `${dims.width} / ${dims.height}`,
            }}
          />
        )}
      </div>

      {/* Minimal transport controls */}
      <div className="w-full max-w-xl pt-2 sm:pt-3 flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={photos.length === 0}
          aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
          className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] transition-colors disabled:opacity-35"
        >
          {isPlaying ? (
            <PauseIcon className="w-3.5 h-3.5" />
          ) : (
            <PlayIcon className="w-3.5 h-3.5" />
          )}
        </button>

        <div className="flex-1 flex items-center gap-3 min-w-0">
          <label htmlFor="timeline-scrubber" className="sr-only">
            Timeline position
          </label>
          <input
            id="timeline-scrubber"
            type="range"
            min={0}
            max={Math.max(0.01, totalDuration)}
            step={0.01}
            value={Math.min(currentTime, Math.max(0.01, totalDuration))}
            disabled={photos.length === 0}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="studio-slider"
          />
          <span className="text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
            {formatTime(currentTime)} / {formatTime(totalDuration)}
          </span>
        </div>

        <span className="hidden sm:inline text-[11px] font-medium text-[var(--ink-muted)] tabular-nums shrink-0">
          {canClickPlace
            ? `Click canvas: #${selectedPhotoIndex + 1}`
            : `${dims.ratioLabel} · ${dims.width}×${dims.height}`}
        </span>
      </div>
    </section>
  )
}
