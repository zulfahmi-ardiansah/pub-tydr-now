import { useCallback, useEffect, useRef, useState } from 'react'
import { ExportPanel } from './components/ExportPanel'
import { FramingPanel } from './components/FramingPanel'
import { DownloadIcon, MoonIcon, SunIcon } from './components/Icons'
import { MotionTextPanel } from './components/MotionTextPanel'
import { PhotosPanel } from './components/PhotosPanel'
import { PreviewStage } from './components/PreviewStage'
import {
  exportRecapVideo,
  exportStillFrame,
  triggerBlobDownload,
} from './lib/exporter'
import {
  createSamplePhotos,
  extractDominantColor,
  loadImageElement,
} from './lib/samplePhotos'
import {
  DEFAULT_SETTINGS,
  type PhotoItem,
  type RecapSettings,
} from './types/recap'

type InspectorTab = 'photos' | 'framing' | 'motion' | 'export'

const TABS: Array<{ id: InspectorTab; label: string }> = [
  { id: 'photos', label: 'Photos' },
  { id: 'framing', label: 'Ratio & Crop' },
  { id: 'motion', label: 'Motion & Text' },
  { id: 'export', label: 'Export' },
]

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'dark'
    const saved = window.localStorage.getItem('recap-studio-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  })

  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [isUsingSamples, setIsUsingSamples] = useState(false)
  const [isLoadingSamples, setIsLoadingSamples] = useState(true)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [settings, setSettings] = useState<RecapSettings>(DEFAULT_SETTINGS)
  const [activeTab, setActiveTab] = useState<InspectorTab>('framing')

  const [isPlaying, setIsPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)

  const [isExporting, setIsExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [exportError, setExportError] = useState<string | null>(null)
  const [exportNotice, setExportNotice] = useState<string | null>(null)

  const exportAbortRef = useRef<AbortController | null>(null)
  const quickFileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('recap-studio-theme', theme)
  }, [theme])

  // Load 6 mixed-ratio sample photos on initial mount so the uncropped effect is immediately visible
  useEffect(() => {
    let cancelled = false
    createSamplePhotos()
      .then((items) => {
        if (cancelled) return
        setPhotos(items)
        setIsUsingSamples(true)
      })
      .catch(() => {
        if (cancelled) return
        setUploadError('Could not generate sample preview photos.')
      })
      .finally(() => {
        if (!cancelled) setIsLoadingSamples(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Playback animation loop
  useEffect(() => {
    if (!isPlaying || photos.length === 0) return

    let rafId = 0
    let lastNow = performance.now()
    const multiplier =
      settings.motionStyle !== 'slideshow' &&
      settings.zoomDirection === 'bounce'
        ? 2
        : 1
    const total = photos.length * settings.secondsPerPhoto * multiplier

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastNow) / 1000)
      lastNow = now
      setCurrentTime((prev) => {
        const next = prev + dt
        if (total <= 0) return 0
        if (settings.seamlessLoop) {
          return next % total
        }
        if (next >= total) {
          setIsPlaying(false)
          return total
        }
        return next
      })
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [
    isPlaying,
    photos.length,
    settings.secondsPerPhoto,
    settings.seamlessLoop,
    settings.motionStyle,
    settings.zoomDirection,
  ])

  // Spacebar toggles play/pause when not typing in a form field
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON'
      ) {
        return
      }
      if (photos.length > 0) {
        e.preventDefault()
        setIsPlaying((p) => !p)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [photos.length])

  const updateSettings = useCallback((patch: Partial<RecapSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleAddFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setUploadError(null)
      const files = Array.from(fileList).filter((f) =>
        f.type.startsWith('image/'),
      )
      if (files.length === 0) {
        setUploadError('Please select image files (JPG, PNG, WebP, or AVIF).')
        return
      }

      const loaded: PhotoItem[] = []
      let failedCount = 0

      for (const file of files) {
        try {
          const objectUrl = URL.createObjectURL(file)
          const image = await loadImageElement(objectUrl)
          const cleanName = file.name.replace(/\.[^.]+$/, '')
          loaded.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: cleanName || 'Photo',
            url: objectUrl,
            image,
            width: image.naturalWidth || image.width,
            height: image.naturalHeight || image.height,
            rotation: 0,
            label: '',
            dominantColor: extractDominantColor(image),
          })
        } catch {
          failedCount++
        }
      }

      if (failedCount > 0) {
        setUploadError(
          `Skipped ${failedCount} unsupported or unreadable image ${failedCount === 1 ? 'file' : 'files'}.`,
        )
      }

      if (loaded.length > 0) {
        setPhotos((prev) => {
          // Automatically replace sample placeholders when the user adds their own photos
          if (isUsingSamples) {
            return loaded
          }
          return [...prev, ...loaded]
        })
        setIsUsingSamples(false)
        setCurrentTime(0)
        setIsPlaying(true)
      }
    },
    [isUsingSamples],
  )

  const handleLoadSamples = useCallback(async () => {
    setUploadError(null)
    setIsLoadingSamples(true)
    try {
      const items = await createSamplePhotos()
      setPhotos(items)
      setIsUsingSamples(true)
      setCurrentTime(0)
      setIsPlaying(true)
    } catch {
      setUploadError('Failed to create sample photos.')
    } finally {
      setIsLoadingSamples(false)
    }
  }, [])

  const handleMovePhoto = useCallback((index: number, direction: -1 | 1) => {
    setPhotos((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [item] = copy.splice(index, 1)
      copy.splice(target, 0, item)
      return copy
    })
  }, [])

  const handleRotatePhoto = useCallback((id: string) => {
    setPhotos((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, rotation: ((p.rotation + 90) % 360) as 0 | 90 | 180 | 270 }
          : p,
      ),
    )
  }, [])

  const handleUpdateLabel = useCallback((id: string, label: string) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, label } : p)))
  }, [])

  const handleDeletePhoto = useCallback((id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id)
      if (target && target.url.startsWith('blob:')) {
        URL.revokeObjectURL(target.url)
      }
      const next = prev.filter((p) => p.id !== id)
      if (next.length === 0) {
        setIsUsingSamples(false)
        setCurrentTime(0)
      }
      return next
    })
  }, [])

  const handleReverseOrder = useCallback(() => {
    setPhotos((prev) => [...prev].reverse())
  }, [])

  const handleClearAll = useCallback(() => {
    setPhotos((prev) => {
      prev.forEach((p) => {
        if (p.url.startsWith('blob:')) URL.revokeObjectURL(p.url)
      })
      return []
    })
    setIsUsingSamples(false)
    setCurrentTime(0)
    setIsPlaying(false)
  }, [])

  const handleJumpToPhoto = useCallback(
    (index: number) => {
      setCurrentTime(index * settings.secondsPerPhoto)
    },
    [settings.secondsPerPhoto],
  )

  const handleExportVideo = useCallback(
    async (loops: number) => {
      if (photos.length === 0 || isExporting) return
      setExportError(null)
      setExportNotice(null)
      setIsExporting(true)
      setExportProgress(0)

      const controller = new AbortController()
      exportAbortRef.current = controller

      try {
        const result = await exportRecapVideo({
          photos,
          settings,
          loops,
          onProgress: setExportProgress,
          signal: controller.signal,
        })
        const stamp = new Date().toISOString().slice(0, 10)
        const filename = `my-2026-in-pictures-${result.width}x${result.height}-${stamp}.${result.extension}`
        triggerBlobDownload(result.blob, filename)
        setExportNotice(
          `Saved ${filename} (${result.width}×${result.height}, ${result.durationSeconds.toFixed(1)}s).`,
        )
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Export failed.'
        setExportError(msg)
      } finally {
        setIsExporting(false)
        exportAbortRef.current = null
      }
    },
    [photos, settings, isExporting],
  )

  const handleCancelExport = useCallback(() => {
    exportAbortRef.current?.abort()
  }, [])

  const handleExportStill = useCallback(async () => {
    if (photos.length === 0) return
    setExportError(null)
    setExportNotice(null)
    try {
      const blob = await exportStillFrame(photos, settings, currentTime)
      const stamp = new Date().toISOString().slice(0, 10)
      const filename = `my-2026-frame-${stamp}.png`
      triggerBlobDownload(blob, filename)
      setExportNotice(`Saved still frame as ${filename}.`)
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Failed to export still frame.',
      )
    }
  }, [photos, settings, currentTime])

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--ink-primary)]">
      {/* Hidden input for quick upload from empty stage */}
      <input
        ref={quickFileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        aria-label="Upload photos"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleAddFiles(e.target.files)
            e.target.value = ''
          }
        }}
      />

      {/* Top Studio Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl leading-none tracking-tight text-[var(--ink-primary)] truncate">
              My 2026 in Pictures
            </h1>
            <span className="hidden md:inline text-xs text-[var(--ink-muted)]">
              Uncropped infinite-zoom recap studio · Local only
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] transition-colors"
            >
              {theme === 'dark' ? (
                <SunIcon className="w-4 h-4" />
              ) : (
                <MoonIcon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('export')}
              disabled={photos.length === 0}
              className="inline-flex items-center gap-2 px-3.5 min-h-[44px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold transition-colors disabled:opacity-45"
            >
              <DownloadIcon className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Live Canvas Stage */}
          <div className="lg:col-span-7 xl:col-span-8">
            <PreviewStage
              photos={photos}
              settings={settings}
              isPlaying={isPlaying}
              currentTime={currentTime}
              isLoadingSamples={isLoadingSamples}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onSeek={(time) => {
                setIsPlaying(false)
                setCurrentTime(time)
              }}
              onUploadClick={() => quickFileInputRef.current?.click()}
              onLoadSamples={handleLoadSamples}
              onActiveIndexChange={setActiveIndex}
            />
          </div>

          {/* Right Inspector Panel */}
          <aside
            aria-label="Recap customization controls"
            className="lg:col-span-5 xl:col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
          >
            {/* Tabs */}
            <nav
              aria-label="Inspector sections"
              role="tablist"
              className="grid grid-cols-4 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]"
            >
              {TABS.map((tab) => {
                const selected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-2 py-3 min-h-[44px] text-xs font-semibold border-b-2 transition-colors ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                        : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </nav>

            <div
              role="tabpanel"
              id={`panel-${activeTab}`}
              aria-labelledby={`tab-${activeTab}`}
              className="p-4"
            >
              {isUsingSamples && activeTab === 'photos' && (
                <div className="mb-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
                  Showing 6 mixed-ratio sample frames (16:9, 3:4, 1:1, 9:16,
                  3:2, 4:3) with corner crop marks. Adding your own photos will
                  automatically replace them.
                </div>
              )}

              {activeTab === 'photos' && (
                <PhotosPanel
                  photos={photos}
                  activeIndex={activeIndex}
                  isLoadingSamples={isLoadingSamples}
                  uploadError={uploadError}
                  onAddFiles={handleAddFiles}
                  onLoadSamples={handleLoadSamples}
                  onMovePhoto={handleMovePhoto}
                  onRotatePhoto={handleRotatePhoto}
                  onUpdateLabel={handleUpdateLabel}
                  onDeletePhoto={handleDeletePhoto}
                  onReverseOrder={handleReverseOrder}
                  onClearAll={handleClearAll}
                  onJumpToPhoto={handleJumpToPhoto}
                />
              )}

              {activeTab === 'framing' && (
                <FramingPanel settings={settings} onChange={updateSettings} />
              )}

              {activeTab === 'motion' && (
                <MotionTextPanel
                  settings={settings}
                  onChange={updateSettings}
                />
              )}

              {activeTab === 'export' && (
                <ExportPanel
                  photoCount={photos.length}
                  settings={settings}
                  isExporting={isExporting}
                  exportProgress={exportProgress}
                  exportError={exportError}
                  exportNotice={exportNotice}
                  onChange={updateSettings}
                  onExportVideo={handleExportVideo}
                  onCancelExport={handleCancelExport}
                  onExportStill={handleExportStill}
                />
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Minimal grounded footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>
            100% in-browser processing. No account, no watermark, no server
            uploads.
          </span>
          <span>Space to play or pause</span>
        </div>
      </footer>
    </div>
  )
}

export default App
