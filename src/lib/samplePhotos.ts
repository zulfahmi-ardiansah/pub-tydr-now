import type { PhotoItem } from '../types/recap'

interface SampleSpec {
  label: string
  title: string
  w: number
  h: number
  palette: [string, string, string]
  shape: 'horizon' | 'arch' | 'sun' | 'stripes' | 'frame' | 'peaks'
}

const SAMPLE_SPECS: SampleSpec[] = [
  {
    label: 'Jan',
    title: 'Winter Coast (16:9)',
    w: 1280,
    h: 720,
    palette: ['#1e3246', '#4a6b82', '#d9c5a3'],
    shape: 'horizon',
  },
  {
    label: 'Mar',
    title: 'Morning Courtyard (3:4)',
    w: 900,
    h: 1200,
    palette: ['#3d2b1f', '#a65c37', '#ecd8bd'],
    shape: 'arch',
  },
  {
    label: 'May',
    title: 'Botanical Square (1:1)',
    w: 1000,
    h: 1000,
    palette: ['#1f3327', '#4f7356', '#dbe3c8'],
    shape: 'sun',
  },
  {
    label: 'Jul',
    title: 'Tall Alleyway (9:16)',
    w: 720,
    h: 1280,
    palette: ['#2b2338', '#7a4e68', '#f2cbb6'],
    shape: 'stripes',
  },
  {
    label: 'Sep',
    title: 'Film Frame (3:2)',
    w: 1200,
    h: 800,
    palette: ['#2c2824', '#8c6b48', '#e6d7be'],
    shape: 'frame',
  },
  {
    label: 'Nov',
    title: 'Alpine Ridge (4:3)',
    w: 1120,
    h: 840,
    palette: ['#1b242c', '#4a6274', '#d8dee2'],
    shape: 'peaks',
  },
]

function drawSampleArtwork(spec: SampleSpec): string {
  const canvas = document.createElement('canvas')
  canvas.width = spec.w
  canvas.height = spec.h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const [c1, c2, c3] = spec.palette
  const grad = ctx.createLinearGradient(0, 0, spec.w * 0.35, spec.h)
  grad.addColorStop(0, c1)
  grad.addColorStop(0.58, c2)
  grad.addColorStop(1, c3)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, spec.w, spec.h)

  ctx.save()
  if (spec.shape === 'horizon') {
    ctx.fillStyle = 'rgba(255,250,240,0.22)'
    ctx.beginPath()
    ctx.arc(spec.w * 0.72, spec.h * 0.36, spec.h * 0.16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(18,26,34,0.34)'
    ctx.fillRect(0, spec.h * 0.62, spec.w, spec.h * 0.38)
  } else if (spec.shape === 'arch') {
    ctx.fillStyle = 'rgba(255,244,228,0.24)'
    ctx.beginPath()
    ctx.arc(spec.w * 0.5, spec.h * 0.45, spec.w * 0.28, Math.PI, 0)
    ctx.lineTo(spec.w * 0.78, spec.h * 0.85)
    ctx.lineTo(spec.w * 0.22, spec.h * 0.85)
    ctx.closePath()
    ctx.fill()
  } else if (spec.shape === 'sun') {
    ctx.fillStyle = 'rgba(245,242,226,0.28)'
    ctx.beginPath()
    ctx.arc(spec.w * 0.5, spec.h * 0.44, spec.w * 0.24, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'
    ctx.lineWidth = 4
    ctx.strokeRect(spec.w * 0.14, spec.h * 0.14, spec.w * 0.72, spec.h * 0.72)
  } else if (spec.shape === 'stripes') {
    ctx.fillStyle = 'rgba(255,240,228,0.16)'
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(spec.w * (0.12 + i * 0.17), spec.h * 0.14, spec.w * 0.08, spec.h * 0.72)
    }
  } else if (spec.shape === 'frame') {
    ctx.strokeStyle = 'rgba(255,248,236,0.38)'
    ctx.lineWidth = 6
    ctx.strokeRect(spec.w * 0.1, spec.h * 0.12, spec.w * 0.8, spec.h * 0.76)
    ctx.fillStyle = 'rgba(255,248,236,0.18)'
    ctx.beginPath()
    ctx.arc(spec.w * 0.34, spec.h * 0.46, spec.h * 0.19, 0, Math.PI * 2)
    ctx.fill()
  } else if (spec.shape === 'peaks') {
    ctx.fillStyle = 'rgba(20,28,36,0.36)'
    ctx.beginPath()
    ctx.moveTo(0, spec.h)
    ctx.lineTo(spec.w * 0.28, spec.h * 0.44)
    ctx.lineTo(spec.w * 0.56, spec.h * 0.72)
    ctx.lineTo(spec.w * 0.8, spec.h * 0.38)
    ctx.lineTo(spec.w, spec.h * 0.66)
    ctx.lineTo(spec.w, spec.h)
    ctx.closePath()
    ctx.fill()
  }

  // Subtle corner crop-check ticks so users can verify zero cropping
  const inset = Math.round(Math.min(spec.w, spec.h) * 0.045)
  const tick = Math.round(Math.min(spec.w, spec.h) * 0.055)
  ctx.strokeStyle = 'rgba(255,255,255,0.68)'
  ctx.lineWidth = Math.max(2, Math.round(Math.min(spec.w, spec.h) * 0.004))

  const corners: Array<[number, number, number, number]> = [
    [inset, inset, 1, 1],
    [spec.w - inset, inset, -1, 1],
    [inset, spec.h - inset, 1, -1],
    [spec.w - inset, spec.h - inset, -1, -1],
  ]
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath()
    ctx.moveTo(cx, cy + dy * tick)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx + dx * tick, cy)
    ctx.stroke()
  }

  // Subtle ratio stamp in bottom-left
  ctx.fillStyle = 'rgba(255,255,255,0.84)'
  const fontSize = Math.round(Math.min(spec.w, spec.h) * 0.042)
  ctx.font = `600 ${fontSize}px system-ui, sans-serif`
  ctx.textBaseline = 'bottom'
  ctx.fillText(spec.title, inset * 1.4, spec.h - inset * 1.2)
  ctx.restore()

  return canvas.toDataURL('image/jpeg', 0.9)
}

export function extractDominantColor(image: HTMLImageElement): string {
  try {
    const c = document.createElement('canvas')
    c.width = 16
    c.height = 16
    const ctx = c.getContext('2d')
    if (!ctx) return '#1b1a17'
    ctx.drawImage(image, 0, 0, 16, 16)
    const data = ctx.getImageData(0, 0, 16, 16).data
    let r = 0
    let g = 0
    let b = 0
    const count = data.length / 4
    for (let i = 0; i < data.length; i += 4) {
      r += data[i]
      g += data[i + 1]
      b += data[i + 2]
    }
    // Slightly darken so photo pops against its own mat
    const rr = Math.round((r / count) * 0.55)
    const gg = Math.round((g / count) * 0.55)
    const bb = Math.round((b / count) * 0.55)
    return `rgb(${rr}, ${gg}, ${bb})`
  } catch {
    return '#1b1a17'
  }
}

export function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = url
  })
}

export async function createSamplePhotos(): Promise<PhotoItem[]> {
  const results: PhotoItem[] = []
  for (let i = 0; i < SAMPLE_SPECS.length; i++) {
    const spec = SAMPLE_SPECS[i]
    const url = drawSampleArtwork(spec)
    const image = await loadImageElement(url)
    results.push({
      id: `sample-${i}-${Date.now()}`,
      name: spec.title,
      url,
      image,
      width: spec.w,
      height: spec.h,
      rotation: 0,
      label: spec.label,
      dominantColor: extractDominantColor(image),
    })
  }
  return results
}
