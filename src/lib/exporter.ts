import type { PhotoItem, RecapSettings } from '../types/recap'
import {
  getExportDimensions,
  getTotalDuration,
  renderRecapFrame,
} from './renderer'

export interface ExportResult {
  blob: Blob
  extension: 'mp4' | 'webm'
  mimeType: string
  width: number
  height: number
  durationSeconds: number
}

export function getBestSupportedVideoFormat(): {
  mimeType: string
  extension: 'mp4' | 'webm'
} | null {
  if (typeof MediaRecorder === 'undefined') return null

  // Avoid avc1.42E01E (H.264 Level 3.0) which caps out below 1080p/1440p and can freeze hardware encoders
  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1.640033', extension: 'mp4' },
    { mimeType: 'video/mp4;codecs=avc1', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ]

  for (const item of candidates) {
    if (MediaRecorder.isTypeSupported(item.mimeType)) {
      return item
    }
  }
  return null
}

export function exportStillFrame(
  photos: PhotoItem[],
  settings: RecapSettings,
  timeSeconds: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const { width, height } = getExportDimensions(settings)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      reject(new Error('Could not initialize 2D canvas context.'))
      return
    }

    renderRecapFrame(ctx, photos, settings, timeSeconds, width, height)
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode PNG image.'))
          return
        }
        resolve({ blob, width, height })
      },
      'image/png',
      1,
    )
  })
}

export function exportRecapVideo(options: {
  photos: PhotoItem[]
  settings: RecapSettings
  loops?: number
  onProgress: (percent: number) => void
  signal?: AbortSignal
}): Promise<ExportResult> {
  const { photos, settings, loops = 1, onProgress, signal } = options

  return new Promise((resolve, reject) => {
    if (photos.length === 0) {
      reject(new Error('Add at least one photo before exporting.'))
      return
    }

    const format = getBestSupportedVideoFormat()
    if (!format) {
      reject(
        new Error(
          'Your browser does not support client-side video recording (MediaRecorder). Try Chrome, Edge, or Safari.',
        ),
      )
      return
    }

    const { width, height } = getExportDimensions(settings)
    const totalDuration = getTotalDuration(photos.length, settings) * loops
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { alpha: false })

    if (!ctx) {
      reject(new Error('Could not initialize export canvas.'))
      return
    }

    const stream = canvas.captureStream(settings.exportFps)
    const videoTrack = stream.getVideoTracks()[0] as
      | (MediaStreamTrack & { requestFrame?: () => void })
      | undefined
    const chunks: BlobPart[] = []

    const pixels = width * height
    const bitsPerSecond =
      pixels > 1_800_000
        ? 10_000_000
        : pixels > 900_000
          ? 7_000_000
          : 4_500_000

    let recorder: MediaRecorder
    try {
      recorder = new MediaRecorder(stream, {
        mimeType: format.mimeType,
        videoBitsPerSecond: bitsPerSecond,
      })
    } catch {
      recorder = new MediaRecorder(stream)
    }

    let timerId: number | null = null
    let stopFallbackId: number | null = null
    let finished = false
    let stopping = false

    const cleanup = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId)
        timerId = null
      }
      if (stopFallbackId !== null) {
        window.clearTimeout(stopFallbackId)
        stopFallbackId = null
      }
      stream.getTracks().forEach((t) => t.stop())
    }

    const finalize = () => {
      if (finished) return
      finished = true
      cleanup()
      if (signal) {
        signal.removeEventListener('abort', handleAbort)
      }
      const blob = new Blob(chunks, { type: recorder.mimeType || format.mimeType })
      if (blob.size === 0) {
        reject(
          new Error(
            'No video data was captured. Try 1080p or 30 fps if 1440p is unsupported by your GPU encoder.',
          ),
        )
        return
      }
      onProgress(100)
      resolve({
        blob,
        extension: format.extension,
        mimeType: recorder.mimeType || format.mimeType,
        width,
        height,
        durationSeconds: totalDuration,
      })
    }

    const handleAbort = () => {
      if (finished) return
      finished = true
      cleanup()
      if (recorder.state !== 'inactive') {
        try {
          recorder.stop()
        } catch {
          // Ignore stop errors during abort
        }
      }
      reject(new Error('Export cancelled.'))
    }

    if (signal) {
      if (signal.aborted) {
        handleAbort()
        return
      }
      signal.addEventListener('abort', handleAbort, { once: true })
    }

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunks.push(ev.data)
      }
    }

    recorder.onerror = () => {
      if (finished) return
      finished = true
      cleanup()
      reject(
        new Error(
          'Video encoding failed. Try lowering resolution to 1080p or 30 fps.',
        ),
      )
    }

    recorder.onstop = finalize

    // Draw frame 0 before starting capture so initial frame is never blank
    renderRecapFrame(ctx, photos, settings, 0, width, height)
    videoTrack?.requestFrame?.()
    recorder.start(250)

    const startTime = performance.now()
    const totalMs = totalDuration * 1000
    const frameIntervalMs = Math.max(16, Math.round(1000 / settings.exportFps))

    // Use setTimeout instead of requestAnimationFrame so recording never freezes if the tab loses focus
    const tick = () => {
      if (finished || stopping) return
      const now = performance.now()
      const elapsedMs = now - startTime
      const elapsedSec = Math.min(elapsedMs / 1000, totalDuration)

      renderRecapFrame(ctx, photos, settings, elapsedSec, width, height)
      videoTrack?.requestFrame?.()
      onProgress(Math.min(99, Math.round((elapsedMs / totalMs) * 100)))

      if (elapsedMs >= totalMs) {
        stopping = true
        if (recorder.state !== 'inactive') {
          try {
            recorder.requestData()
          } catch {
            // Ignore if browser does not support requestData right before stop
          }
          recorder.stop()
          // Safety net in case the browser encoder stalls on stop()
          stopFallbackId = window.setTimeout(finalize, 2500)
        } else {
          finalize()
        }
        return
      }

      timerId = window.setTimeout(tick, frameIntervalMs)
    }

    timerId = window.setTimeout(tick, frameIntervalMs)
  })
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
