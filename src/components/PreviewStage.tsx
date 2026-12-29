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
  onTogglePlay: () => void
  onSeek: (time: number) => void
  onUploadClick: () => void
  onLoadSamples: () => void
  onActiveIndexChange?: (index: number) => void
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
  onTogglePlay,
  onSeek,
  onUploadClick,
  onLoadSamples,
  onActiveIndexChange,
}: PreviewStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dims = getExportDimensions(settings)
  const totalDuration = getTotalDuration(photos.length, settings)

  // Render preview at crisp internal resolution capped for smooth 60fps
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

  const activeIndex =
    photos.length > 0
      ? Math.floor(
          ((currentTime % Math.max(0.01, totalDuration)) /
            Math.max(0.1, settings.secondsPerPhoto)) %
            photos.length,
        )
      : -1
  const activePhoto = activeIndex >= 0 ? photos[activeIndex] : undefined
  const isUncropped = settings.framingMode !== 'cover'

  return (
    <section
      aria-label="Recap preview stage"
      className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
    >
      {/* Stage header metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]">
        <div className="flex items-center gap-3 tabular-nums">
          <span className="font-semibold text-[var(--ink-primary)]">
            {dims.ratioLabel}
          </span>
          <span>
            {dims.width} × {dims.height} px
          </span>
          <span className="hidden sm:inline text-[var(--ink-muted)]">
            {isUncropped ? 'Uncropped' : 'Cropped (Cover)'}
          </span>
        </div>
        <div className="tabular-nums text-[var(--ink-muted)]">
          {activePhoto
            ? `Photo ${activeIndex + 1}/${photos.length}${activePhoto.label ? ` · ${activePhoto.label}` : ''}`
            : 'No photos loaded'}
        </div>
      </div>

      {/* Viewport */}
      <div
        className="relative flex items-center justify-center p-4 sm:p-6 min-h-[380px] lg:min-h-[540px]"
        style={{ backgroundColor: 'var(--stage-bg)' }}
      >
        {photos.length === 0 ? (
          <div className="max-w-sm text-center p-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]">
            <h2 className="font-display text-2xl text-[var(--ink-primary)] mb-2">
              Start your 2026 recap
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] mb-5 leading-relaxed">
              Add your photos to preview the infinite zoom loop. Mixed portrait,
              square, and landscape shots stay completely uncropped.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onUploadClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold transition-colors"
              >
                <UploadIcon className="w-4 h-4" />
                Upload Photos
              </button>
              <button
                type="button"
                onClick={onLoadSamples}
                disabled={isLoadingSamples}
                className="w-full sm:w-auto inline-flex items-center justify-center px-4 min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-medium transition-colors disabled:opacity-60"
              >
                {isLoadingSamples ? 'Creating samples...' : 'Load 6 Sample Ratios'}
              </button>
            </div>
          </div>
        ) : (
          <div
            className="relative flex items-center justify-center w-full"
            style={{ height: 'clamp(340px, 60vh, 600px)' }}
          >
            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              aria-label={`Live ${dims.ratioLabel} recap preview`}
              className="max-w-full max-h-full w-auto h-auto rounded-md shadow-lg border border-[var(--border-subtle)]"
              style={{
                aspectRatio: `${dims.width} / ${dims.height}`,
              }}
            />
          </div>
        )}
      </div>

      {/* Transport bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={photos.length === 0}
          aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
          className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] transition-colors disabled:opacity-40"
        >
          {isPlaying ? (
            <PauseIcon className="w-4 h-4" />
          ) : (
            <PlayIcon className="w-4 h-4" />
          )}
        </button>

        <div className="flex-1 flex flex-col gap-1 min-w-0">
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
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(totalDuration)}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
