import { useRef, useState } from 'react'
import type { PhotoItem } from '../types/recap'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  RotateIcon,
  TrashIcon,
  UploadIcon,
} from './Icons'

interface PhotosPanelProps {
  photos: PhotoItem[]
  activeIndex: number
  isLoadingSamples: boolean
  uploadError: string | null
  onAddFiles: (files: FileList | File[]) => void
  onLoadSamples: () => void
  onMovePhoto: (index: number, direction: -1 | 1) => void
  onRotatePhoto: (id: string) => void
  onUpdateLabel: (id: string, label: string) => void
  onDeletePhoto: (id: string) => void
  onReverseOrder: () => void
  onClearAll: () => void
  onJumpToPhoto: (index: number) => void
}

function formatRatio(w: number, h: number): string {
  if (!w || !h) return ''
  const r = w / h
  if (Math.abs(r - 1) < 0.03) return '1:1'
  if (Math.abs(r - 16 / 9) < 0.05) return '16:9'
  if (Math.abs(r - 9 / 16) < 0.05) return '9:16'
  if (Math.abs(r - 4 / 3) < 0.04) return '4:3'
  if (Math.abs(r - 3 / 4) < 0.04) return '3:4'
  if (Math.abs(r - 3 / 2) < 0.04) return '3:2'
  if (Math.abs(r - 2 / 3) < 0.04) return '2:3'
  if (Math.abs(r - 4 / 5) < 0.04) return '4:5'
  return `${r.toFixed(2)}:1`
}

export function PhotosPanel({
  photos,
  activeIndex,
  isLoadingSamples,
  uploadError,
  onAddFiles,
  onLoadSamples,
  onMovePhoto,
  onRotatePhoto,
  onUpdateLabel,
  onDeletePhoto,
  onReverseOrder,
  onClearAll,
  onJumpToPhoto,
}: PhotosPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(e.dataTransfer.files)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border border-dashed p-4 text-center transition-colors ${
          isDragging
            ? 'border-[var(--accent)] bg-[var(--bg-subtle)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          id="photo-file-input"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onAddFiles(e.target.files)
              e.target.value = ''
            }
          }}
        />
        <p className="text-sm font-medium text-[var(--ink-primary)] mb-1">
          Drop photos here or browse
        </p>
        <p className="text-xs text-[var(--ink-muted)] mb-3">
          Processed locally in your browser. Nothing is uploaded.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 min-h-[44px] rounded-lg bg-[var(--ink-primary)] text-[var(--bg-page)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <UploadIcon className="w-4 h-4" />
            Add Photos
          </button>
          <button
            type="button"
            onClick={onLoadSamples}
            disabled={isLoadingSamples}
            className="inline-flex items-center px-3.5 min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-medium transition-colors disabled:opacity-50"
          >
            {isLoadingSamples ? 'Loading...' : 'Load Samples'}
          </button>
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="rounded-lg border border-[var(--danger)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--danger)]"
        >
          {uploadError}
        </div>
      )}

      {photos.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--ink-secondary)] tabular-nums">
              {photos.length} {photos.length === 1 ? 'photo' : 'photos'} in sequence
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReverseOrder}
                className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] px-2 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              >
                Reverse
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-medium text-[var(--danger)] hover:opacity-80 px-2 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              >
                Clear all
              </button>
            </div>
          </div>

          <ul className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
            {photos.map((photo, idx) => {
              const isCurrent = idx === activeIndex
              const rotW =
                photo.rotation === 90 || photo.rotation === 270
                  ? photo.height
                  : photo.width
              const rotH =
                photo.rotation === 90 || photo.rotation === 270
                  ? photo.width
                  : photo.height
              return (
                <li
                  key={photo.id}
                  className={`flex items-center gap-2.5 p-2 rounded-lg border transition-colors ${
                    isCurrent
                      ? 'border-[var(--accent)] bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onJumpToPhoto(idx)}
                    aria-label={`Jump to photo ${idx + 1}: ${photo.name}`}
                    className="relative w-12 h-12 shrink-0 rounded-md overflow-hidden border border-[var(--border-subtle)] bg-[var(--stage-bg)] flex items-center justify-center"
                  >
                    <img
                      src={photo.url}
                      alt={photo.label || photo.name}
                      width={48}
                      height={48}
                      className="max-w-full max-h-full object-contain"
                      style={{
                        transform: photo.rotation
                          ? `rotate(${photo.rotation}deg)`
                          : undefined,
                      }}
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-medium text-[var(--ink-primary)] truncate">
                        {idx + 1}. {photo.name}
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)] shrink-0 tabular-nums">
                        {formatRatio(rotW, rotH)}
                      </span>
                    </div>
                    <label htmlFor={`label-${photo.id}`} className="sr-only">
                      Caption or month label for photo {idx + 1}
                    </label>
                    <input
                      id={`label-${photo.id}`}
                      type="text"
                      value={photo.label}
                      placeholder="Month or caption (optional)"
                      onChange={(e) => onUpdateLabel(photo.id, e.target.value)}
                      className="w-full px-2 py-1 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMovePhoto(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move photo ${idx + 1} up`}
                      className="p-2 rounded hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] disabled:opacity-30"
                    >
                      <ArrowUpIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMovePhoto(idx, 1)}
                      disabled={idx === photos.length - 1}
                      aria-label={`Move photo ${idx + 1} down`}
                      className="p-2 rounded hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] disabled:opacity-30"
                    >
                      <ArrowDownIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRotatePhoto(photo.id)}
                      aria-label={`Rotate photo ${idx + 1} by 90 degrees`}
                      className="p-2 rounded hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
                    >
                      <RotateIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePhoto(photo.id)}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="p-2 rounded hover:bg-[var(--bg-subtle)] text-[var(--danger)]"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
