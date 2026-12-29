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

  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E', extension: 'mp4' },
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
): Promise<Blob> {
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
        resolve(blob)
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
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      reject(new Error('Could not initialize export canvas.'))
      return
    }

    const stream = canvas.captureStream(settings.exportFps)
    const chunks: BlobPart[] = []

    // Scale bitrate cleanly to resolution
    const pixels = width * height
    const bitsPerSecond = pixels > 1_800_000 ? 12_000_000 : pixels > 900_000 ? 8_000_000 : 5_000_000

    let recorder: MediaRecorder
    try {
      recorder = new MediaRecorder(stream, {
        mimeType: format.mimeType,
        videoBitsPerSecond: bitsPerSecond,
      })
    } catch {
      recorder = new MediaRecorder(stream)
    }

    let rafId = 0
    let finished = false

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId)
      stream.getTracks().forEach((t) => t.stop())
    }

    const handleAbort = () => {
      if (finished) return
      finished = true
      cleanup()
      if (recorder.state !== 'inactive') {
        recorder.stop()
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
      reject(new Error('Video encoding failed in the browser.'))
    }

    recorder.onstop = () => {
      if (finished) return
      finished = true
      cleanup()
      if (signal) {
        signal.removeEventListener('abort', handleAbort)
      }
      const blob = new Blob(chunks, { type: format.mimeType })
      onProgress(100)
      resolve({
        blob,
        extension: format.extension,
        mimeType: format.mimeType,
        width,
        height,
        durationSeconds: totalDuration,
      })
    }

    // Draw frame 0 before starting capture so initial frame is never blank
    renderRecapFrame(ctx, photos, settings, 0, width, height)
    recorder.start(100)

    const startTime = performance.now()
    const totalMs = totalDuration * 1000

    const step = (now: number) => {
      if (finished) return
      const elapsedMs = now - startTime
      const elapsedSec = Math.min(elapsedMs / 1000, totalDuration)

      renderRecapFrame(ctx, photos, settings, elapsedSec, width, height)
      onProgress(Math.min(99, Math.round((elapsedMs / totalMs) * 100)))

      if (elapsedMs >= totalMs) {
        if (recorder.state !== 'inactive') {
          recorder.stop()
        }
        return
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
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
