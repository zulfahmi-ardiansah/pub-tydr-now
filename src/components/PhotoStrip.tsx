import { useRef, useState } from 'react'
import type { PhotoItem } from '../types/recap'
import { CloseIcon, PlusIcon, RotateIcon } from './Icons'

const REORDER_MIME = 'application/x-recap-photo-index'

interface PhotoStripProps {
  photos: PhotoItem[]
  activeIndex: number
  selectedPhotoIndex: number
  uploadError: string | null
  canUndoClear: boolean
  variant?: 'desktop' | 'mobile'
  onAddFiles: (files: FileList | File[]) => void
  onSelectPhoto: (index: number) => void
  onMovePhoto: (index: number, direction: -1 | 1) => void
  onReorderPhoto: (fromIndex: number, toIndex: number) => void
  onRotatePhoto: (id: string) => void
  onDeletePhoto: (id: string) => void
  onClearAll: () => void
  onUndoClear: () => void
}

export function PhotoStrip({
  photos,
  activeIndex,
  selectedPhotoIndex,
  uploadError,
  canUndoClear,
  variant = 'desktop',
  onAddFiles,
  onSelectPhoto,
  onMovePhoto,
  onReorderPhoto,
  onRotatePhoto,
  onDeletePhoto,
  onClearAll,
  onUndoClear,
}: PhotoStripProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDraggingFiles, setIsDraggingFiles] = useState(false)
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const isMobile = variant === 'mobile'
  const safeSelectedIdx =
    photos.length > 0
      ? Math.max(0, Math.min(selectedPhotoIndex, photos.length - 1))
      : -1
  const selectedPhoto = safeSelectedIdx >= 0 ? photos[safeSelectedIdx] : null

  const handleStripDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.dataTransfer.types.includes(REORDER_MIME)) return
    e.preventDefault()
    setIsDraggingFiles(true)
  }

  const handleStripDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.dataTransfer.types.includes(REORDER_MIME)) return
    e.preventDefault()
    setIsDraggingFiles(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(e.dataTransfer.files)
    }
  }

  return (
    <section
      data-tour={isMobile ? undefined : 'photos'}
      aria-label="Photo sequence"
      onDragOver={handleStripDragOver}
      onDragLeave={() => setIsDraggingFiles(false)}
      onDrop={handleStripDrop}
      className={`${
        isMobile
          ? 'px-3.5 py-2.5 flex flex-col gap-2'
          : 'border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 py-3 shrink-0'
      } transition-colors ${isDraggingFiles ? 'bg-[var(--bg-subtle)]' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        id={isMobile ? 'mobile-filmstrip-file-input' : 'filmstrip-file-input'}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddFiles(e.target.files)
            e.target.value = ''
          }
        }}
      />

      {/* Minimal strip header */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
          <span className="font-semibold text-[var(--ink-primary)] tabular-nums">
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
          </span>
          {photos.length > 1 && (
            <span className="hidden sm:inline text-[11px] text-[var(--ink-muted)]">
              · Drag to reorder
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs">
          {canUndoClear && (
            <button
              type="button"
              onClick={onUndoClear}
              className="font-semibold text-[var(--ink-primary)] underline underline-offset-2"
            >
              Undo clear
            </button>
          )}
          {photos.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-[var(--ink-muted)] hover:text-[var(--danger)] transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs text-[var(--danger)] mb-2">
          {uploadError}
        </p>
      )}

      {/* Horizontal filmstrip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="Add photos"
          className="w-16 h-16 shrink-0 rounded-lg border border-dashed border-[var(--border-strong)] hover:border-[var(--ink-primary)] bg-[var(--bg-page)] flex flex-col items-center justify-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          <span className="text-[10px] font-semibold">Add</span>
        </button>

        {photos.map((photo, idx) => {
          const isCurrent = idx === activeIndex || idx === selectedPhotoIndex
          const isBeingDragged = draggedIdx === idx
          const isDropTarget =
            dragOverIdx === idx && draggedIdx !== null && draggedIdx !== idx

          return (
            <div
              key={photo.id}
              draggable
              onDragStart={(e) => {
                setDraggedIdx(idx)
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData(REORDER_MIME, String(idx))
              }}
              onDragOver={(e) => {
                if (!e.dataTransfer.types.includes(REORDER_MIME)) return
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (dragOverIdx !== idx) setDragOverIdx(idx)
              }}
              onDragLeave={() => {
                if (dragOverIdx === idx) setDragOverIdx(null)
              }}
              onDrop={(e) => {
                if (!e.dataTransfer.types.includes(REORDER_MIME)) return
                e.preventDefault()
                e.stopPropagation()
                const fromRaw = e.dataTransfer.getData(REORDER_MIME)
                const fromIdx = Number(fromRaw)
                if (Number.isInteger(fromIdx) && fromIdx !== idx) {
                  onReorderPhoto(fromIdx, idx)
                }
                setDraggedIdx(null)
                setDragOverIdx(null)
              }}
              onDragEnd={() => {
                setDraggedIdx(null)
                setDragOverIdx(null)
              }}
              className={`group relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border transition-all bg-[var(--stage-bg)] cursor-grab active:cursor-grabbing ${
                isBeingDragged
                  ? 'opacity-40 scale-95 border-[var(--border-strong)]'
                  : isDropTarget
                    ? 'border-[var(--ink-primary)] ring-2 ring-[var(--ink-primary)] scale-105'
                    : isCurrent
                      ? 'border-[var(--ink-primary)] ring-1 ring-[var(--ink-primary)]'
                      : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPhoto(idx)}
                aria-label={`Select photo ${idx + 1}: ${photo.name}`}
                className="w-full h-full flex items-center justify-center p-0.5"
              >
                <img
                  src={photo.url}
                  alt={photo.label || photo.name}
                  width={64}
                  height={64}
                  draggable={false}
                  className="max-w-full max-h-full object-contain pointer-events-none"
                  style={{
                    transform: photo.rotation
                      ? `rotate(${photo.rotation}deg)`
                      : undefined,
                  }}
                />
              </button>

              {/* Index number */}
              <span className="pointer-events-none absolute bottom-1 left-1 px-1 rounded bg-[var(--ink-primary)] text-[var(--bg-surface)] text-[10px] font-semibold leading-tight tabular-nums">
                {idx + 1}
              </span>

              {/* Quick hover/focus actions */}
              <div className="absolute top-0.5 right-0.5 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => onRotatePhoto(photo.id)}
                  aria-label={`Rotate photo ${idx + 1}`}
                  className="w-5 h-5 rounded bg-[var(--ink-primary)] text-[var(--bg-surface)] flex items-center justify-center"
                >
                  <RotateIcon className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePhoto(photo.id)}
                  aria-label={`Remove photo ${idx + 1}`}
                  className="w-5 h-5 rounded bg-[var(--ink-primary)] text-[var(--bg-surface)] flex items-center justify-center"
                >
                  <CloseIcon className="w-3 h-3" />
                </button>
              </div>

              {/* Fallback keyboard/button reorder on hover */}
              {photos.length > 1 && (
                <div className="absolute bottom-0.5 right-0.5 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => onMovePhoto(idx, -1)}
                      aria-label={`Move photo ${idx + 1} earlier`}
                      className="px-1 h-4 rounded bg-[var(--ink-primary)] text-[var(--bg-surface)] text-[9px] font-bold leading-none"
                    >
                      ‹
                    </button>
                  )}
                  {idx < photos.length - 1 && (
                    <button
                      type="button"
                      onClick={() => onMovePhoto(idx, 1)}
                      aria-label={`Move photo ${idx + 1} later`}
                      className="px-1 h-4 rounded bg-[var(--ink-primary)] text-[var(--bg-surface)] text-[9px] font-bold leading-none"
                    >
                      ›
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
      {/* Touch-friendly selected photo actions on mobile */}
      {isMobile && selectedPhoto && (
        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
            #{safeSelectedIdx + 1} {selectedPhoto.name}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={safeSelectedIdx <= 0}
              onClick={() => onMovePhoto(safeSelectedIdx, -1)}
              aria-label="Move selected photo left"
              className="px-2.5 min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-xs font-semibold text-[var(--ink-primary)] disabled:opacity-35"
            >
              ‹
            </button>
            <button
              type="button"
              disabled={safeSelectedIdx >= photos.length - 1}
              onClick={() => onMovePhoto(safeSelectedIdx, 1)}
              aria-label="Move selected photo right"
              className="px-2.5 min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-xs font-semibold text-[var(--ink-primary)] disabled:opacity-35"
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => onRotatePhoto(selectedPhoto.id)}
              aria-label="Rotate selected photo"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--ink-primary)]"
            >
              <RotateIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDeletePhoto(selectedPhoto.id)}
              aria-label="Remove selected photo"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--danger)]"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
