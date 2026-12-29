import { useCallback, useEffect, useRef, useState } from 'react'
import { AdvancedPanel } from './components/AdvancedPanel'
import {
  DownloadIcon,
  MoonIcon,
  PhotosIcon,
  QuickIcon,
  SlidersIcon,
  SunIcon,
} from './components/Icons'
import { OnboardingWizard } from './components/OnboardingWizard'
import { PhotoStrip } from './components/PhotoStrip'
import { PreviewStage } from './components/PreviewStage'
import { QuickPanel } from './components/QuickPanel'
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

type StudioMode = 'quick' | 'advanced'
type MobileDockTab = 'photos' | 'edit' | null

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'dark'
    const saved = window.localStorage.getItem('recap-studio-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  })

  const [mode, setMode] = useState<StudioMode>('quick')
  const [mobileDock, setMobileDock] = useState<MobileDockTab>('photos')
  const [showGuide, setShowGuide] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.localStorage.getItem('recap-studio-onboarded') !== '1'
  })
  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [clearedBackup, setClearedBackup] = useState<PhotoItem[] | null>(null)
  const [isUsingSamples, setIsUsingSamples] = useState(false)
  const [isLoadingSamples, setIsLoadingSamples] = useState(true)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [settings, setSettings] = useState<RecapSettings>(DEFAULT_SETTINGS)

  const [isPlaying, setIsPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0)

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showGuide) return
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
  }, [photos.length, showGuide])

  const updateSettings = useCallback((patch: Partial<RecapSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleAddFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setUploadError(null)
      setClearedBackup(null)
      const files = Array.from(fileList).filter((f) =>
        f.type.startsWith('image/'),
      )
      if (files.length === 0) {
        setUploadError('Select image files (JPG, PNG, WebP, or AVIF).')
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
          `Skipped ${failedCount} unreadable ${failedCount === 1 ? 'file' : 'files'}.`,
        )
      }

      if (loaded.length > 0) {
        setPhotos((prev) => (isUsingSamples ? loaded : [...prev, ...loaded]))
        setIsUsingSamples(false)
        setSelectedPhotoIndex(0)
        setCurrentTime(0)
        setIsPlaying(true)
      }
    },
    [isUsingSamples],
  )

  const handleLoadSamples = useCallback(async () => {
    setUploadError(null)
    setClearedBackup(null)
    setIsLoadingSamples(true)
    try {
      const items = await createSamplePhotos()
      setPhotos(items)
      setIsUsingSamples(true)
      setSelectedPhotoIndex(0)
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

  const handleReorderPhoto = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return
    setPhotos((prev) => {
      if (
        fromIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex < 0 ||
        toIndex >= prev.length
      ) {
        return prev
      }
      const copy = [...prev]
      const [moved] = copy.splice(fromIndex, 1)
      copy.splice(toIndex, 0, moved)
      return copy
    })
    setSelectedPhotoIndex(toIndex)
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

  const handleClearAll = useCallback(() => {
    setPhotos((prev) => {
      if (prev.length > 0) {
        setClearedBackup(prev)
      }
      return []
    })
    setIsUsingSamples(false)
    setCurrentTime(0)
    setIsPlaying(false)
  }, [])

  const handleUndoClear = useCallback(() => {
    if (!clearedBackup) return
    setPhotos(clearedBackup)
    setClearedBackup(null)
    setCurrentTime(0)
    setIsPlaying(true)
  }, [clearedBackup])

  const handleSelectPhoto = useCallback(
    (index: number) => {
      setSelectedPhotoIndex(index)
      if (settings.zoomOrigin === 'custom') {
        setIsPlaying(false)
        setCurrentTime((index + 0.72) * settings.secondsPerPhoto)
      } else {
        setCurrentTime(index * settings.secondsPerPhoto)
      }
    },
    [settings.secondsPerPhoto, settings.zoomOrigin],
  )

  const handleUpdatePhotoOrigin = useCallback(
    (photoId: string, x: number, y: number) => {
      setPhotos((prev) =>
        prev.map((p) => (p.id === photoId ? { ...p, origin: { x, y } } : p)),
      )
    },
    [],
  )

  const handleApplyOriginToAll = useCallback((x: number, y: number) => {
    setPhotos((prev) => prev.map((p) => ({ ...p, origin: { x, y } })))
    setSettings((prev) => ({ ...prev, customOriginX: x, customOriginY: y }))
  }, [])

  const handleClearAllCustomOrigins = useCallback(() => {
    setPhotos((prev) => prev.map((p) => ({ ...p, origin: undefined })))
  }, [])

  const handleCanvasPlaceOrigin = useCallback(
    (x: number, y: number) => {
      if (photos.length === 0) return
      const idx = Math.max(0, Math.min(selectedPhotoIndex, photos.length - 1))
      const target = photos[idx]
      if (!target) return
      handleUpdatePhotoOrigin(target.id, x, y)
      setIsPlaying(false)
      setCurrentTime((idx + 0.72) * settings.secondsPerPhoto)
    },
    [
      photos,
      selectedPhotoIndex,
      handleUpdatePhotoOrigin,
      settings.secondsPerPhoto,
    ],
  )

  const handleExportVideo = useCallback(
    async (loops: number) => {
      if (photos.length === 0 || isExporting) return
      const wasPlaying = isPlaying
      setIsPlaying(false)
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
        const filename = `2026-tydr-${result.width}x${result.height}-${stamp}.${result.extension}`
        triggerBlobDownload(result.blob, filename)
        setExportNotice(
          `Video ready! Downloaded ${result.width}×${result.height} ${result.extension.toUpperCase()} (${result.durationSeconds.toFixed(1)}s).`,
        )
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Export failed.'
        setExportError(msg)
      } finally {
        setIsExporting(false)
        exportAbortRef.current = null
        if (wasPlaying) setIsPlaying(true)
      }
    },
    [photos, settings, isExporting, isPlaying],
  )

  const handleCancelExport = useCallback(() => {
    exportAbortRef.current?.abort()
  }, [])

  const handleExportStill = useCallback(async () => {
    if (photos.length === 0) return
    setExportError(null)
    setExportNotice(null)
    try {
      const { blob, width, height } = await exportStillFrame(
        photos,
        settings,
        currentTime,
      )
      const stamp = new Date().toISOString().slice(0, 10)
      const filename = `2026-tydr-frame-${stamp}.png`
      triggerBlobDownload(blob, filename)
      setExportNotice(`Frame saved! Downloaded ${width}×${height} PNG.`)
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Failed to export still frame.',
      )
    }
  }, [photos, settings, currentTime])

  return (
    <div className="fixed inset-0 h-dvh w-full overflow-hidden flex flex-col bg-[var(--bg-page)] text-[var(--ink-primary)]">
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

      {/* Minimal Top Bar */}
      <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
        <h1 className="hidden lg:block text-base font-bold tracking-tight text-[var(--ink-primary)] truncate">
          2026 TYDR
        </h1>

        {/* Quick / Advanced Mode Switcher */}
        <div
          role="group"
          aria-label="Studio mode"
          className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-subtle)] shrink-0"
        >
          <button
            type="button"
            onClick={() => setMode('quick')}
            aria-pressed={mode === 'quick'}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[32px] rounded-md text-xs font-semibold transition-colors ${
              mode === 'quick'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <QuickIcon className="hidden sm:block w-3.5 h-3.5" />
            <span>Quick</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            aria-pressed={mode === 'advanced'}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[32px] rounded-md text-xs font-semibold transition-colors ${
              mode === 'advanced'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <SlidersIcon className="hidden sm:block w-3.5 h-3.5" />
            <span>Advanced</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowGuide(true)}
            aria-label="How to use"
            title="How to use"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-bold transition-colors"
          >
            ?
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] transition-colors"
          >
            {theme === 'dark' ? (
              <SunIcon className="w-4 h-4" />
            ) : (
              <MoonIcon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            data-tour="export"
            aria-label="Export video"
            disabled={photos.length === 0 || isExporting}
            onClick={() => handleExportVideo(1)}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 min-h-[36px] rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors disabled:opacity-40"
          >
            <DownloadIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isExporting ? `${exportProgress}%` : 'Export'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left / Top: Frameless Preview */}
        <div
          data-tour="stage"
          className="flex-1 flex flex-col min-w-0 min-h-0 bg-[var(--stage-bg)]"
        >
          <PreviewStage
            photos={photos}
            settings={settings}
            isPlaying={isPlaying}
            currentTime={currentTime}
            isLoadingSamples={isLoadingSamples}
            selectedPhotoIndex={selectedPhotoIndex}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onSeek={(time) => {
              setIsPlaying(false)
              setCurrentTime(time)
            }}
            onUploadClick={() => quickFileInputRef.current?.click()}
            onLoadSamples={handleLoadSamples}
            onActiveIndexChange={setActiveIndex}
            onCanvasPlaceOrigin={handleCanvasPlaceOrigin}
          />
        </div>

        {/* Desktop Right Control Rail (unchanged on lg+) */}
        <aside
          data-tour="controls"
          aria-label="Controls"
          className="hidden lg:flex w-[348px] xl:w-[372px] shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] flex-col min-h-0 overflow-hidden"
        >
          {mode === 'quick' ? (
            <QuickPanel
              photos={photos}
              settings={settings}
              selectedPhotoIndex={selectedPhotoIndex}
              isExporting={isExporting}
              exportProgress={exportProgress}
              exportError={exportError}
              exportNotice={exportNotice}
              onChange={updateSettings}
              onUpdatePhotoOrigin={handleUpdatePhotoOrigin}
              onExportVideo={handleExportVideo}
              onCancelExport={handleCancelExport}
              onExportStill={handleExportStill}
            />
          ) : (
            <AdvancedPanel
              photos={photos}
              settings={settings}
              selectedPhotoIndex={selectedPhotoIndex}
              isExporting={isExporting}
              exportProgress={exportProgress}
              exportError={exportError}
              exportNotice={exportNotice}
              onSelectPhotoIndex={handleSelectPhoto}
              onChange={updateSettings}
              onUpdatePhotoOrigin={handleUpdatePhotoOrigin}
              onApplyOriginToAll={handleApplyOriginToAll}
              onClearAllCustomOrigins={handleClearAllCustomOrigins}
              onExportVideo={handleExportVideo}
              onCancelExport={handleCancelExport}
              onExportStill={handleExportStill}
            />
          )}
        </aside>

        {/* Mobile App Bottom Sheet (< lg only, collapsible by tapping active icon) */}
        {mobileDock !== null && (
          <div
            className={`lg:hidden shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col overflow-hidden ${
              mobileDock === 'edit'
                ? 'h-[38dvh] min-h-[210px] max-h-[340px]'
                : 'h-auto'
            }`}
          >
            {mobileDock === 'photos' ? (
              <PhotoStrip
                variant="mobile"
                photos={photos}
                activeIndex={activeIndex}
                selectedPhotoIndex={selectedPhotoIndex}
                uploadError={uploadError}
                canUndoClear={Boolean(clearedBackup && photos.length === 0)}
                onAddFiles={handleAddFiles}
                onSelectPhoto={handleSelectPhoto}
                onMovePhoto={handleMovePhoto}
                onReorderPhoto={handleReorderPhoto}
                onRotatePhoto={handleRotatePhoto}
                onDeletePhoto={handleDeletePhoto}
                onClearAll={handleClearAll}
                onUndoClear={handleUndoClear}
              />
            ) : mode === 'quick' ? (
              <QuickPanel
                photos={photos}
                settings={settings}
                selectedPhotoIndex={selectedPhotoIndex}
                isExporting={isExporting}
                exportProgress={exportProgress}
                exportError={exportError}
                exportNotice={exportNotice}
                onChange={updateSettings}
                onUpdatePhotoOrigin={handleUpdatePhotoOrigin}
                onExportVideo={handleExportVideo}
                onCancelExport={handleCancelExport}
                onExportStill={handleExportStill}
              />
            ) : (
              <AdvancedPanel
                photos={photos}
                settings={settings}
                selectedPhotoIndex={selectedPhotoIndex}
                isExporting={isExporting}
                exportProgress={exportProgress}
                exportError={exportError}
                exportNotice={exportNotice}
                onSelectPhotoIndex={handleSelectPhoto}
                onChange={updateSettings}
                onUpdatePhotoOrigin={handleUpdatePhotoOrigin}
                onApplyOriginToAll={handleApplyOriginToAll}
                onClearAllCustomOrigins={handleClearAllCustomOrigins}
                onExportVideo={handleExportVideo}
                onCancelExport={handleCancelExport}
                onExportStill={handleExportStill}
              />
            )}
          </div>
        )}
      </main>

      {/* Desktop Full-Width Bottom Photo Filmstrip (unchanged on lg+) */}
      <div className="hidden lg:block shrink-0">
        <PhotoStrip
          photos={photos}
          activeIndex={activeIndex}
          selectedPhotoIndex={selectedPhotoIndex}
          uploadError={uploadError}
          canUndoClear={Boolean(clearedBackup && photos.length === 0)}
          onAddFiles={handleAddFiles}
          onSelectPhoto={handleSelectPhoto}
          onMovePhoto={handleMovePhoto}
          onReorderPhoto={handleReorderPhoto}
          onRotatePhoto={handleRotatePhoto}
          onDeletePhoto={handleDeletePhoto}
          onClearAll={handleClearAll}
          onUndoClear={handleUndoClear}
        />
      </div>

      {/* Mobile Native App Bottom Navigation Bar (< lg only, icon-only, toggleable) */}
      <nav
        aria-label="Mobile workspace navigation"
        className="lg:hidden shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] grid grid-cols-2 gap-1.5 px-2 py-1.5"
        style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={() =>
            setMobileDock((curr) => (curr === 'photos' ? null : 'photos'))
          }
          aria-label="Photos"
          aria-pressed={mobileDock === 'photos'}
          className={`flex items-center justify-center min-h-[44px] rounded-lg transition-colors ${
            mobileDock === 'photos'
              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <PhotosIcon className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() =>
            setMobileDock((curr) => (curr === 'edit' ? null : 'edit'))
          }
          aria-label="Settings"
          aria-pressed={mobileDock === 'edit'}
          className={`flex items-center justify-center min-h-[44px] rounded-lg transition-colors ${
            mobileDock === 'edit'
              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <SlidersIcon className="w-5 h-5" />
        </button>
      </nav>

      {/* First-Run & Help Walkthrough Wizard */}
      <OnboardingWizard
        open={showGuide}
        onComplete={() => {
          window.localStorage.setItem('recap-studio-onboarded', '1')
          setShowGuide(false)
        }}
        onClose={() => setShowGuide(false)}
      />
    </div>
  )
}

export default App
