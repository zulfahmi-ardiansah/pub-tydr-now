import {
  ASPECT_PRESETS,
  type PhotoItem,
  type RecapSettings,
} from '../types/recap'

export interface CanvasSize {
  width: number
  height: number
  ratio: number
  ratioLabel: string
}

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export function getAspectRatioValues(settings: RecapSettings): {
  w: number
  h: number
  label: string
} {
  if (settings.aspectPreset === 'custom') {
    const w = Math.max(1, Math.min(50, Number(settings.customRatioW) || 1))
    const h = Math.max(1, Math.min(50, Number(settings.customRatioH) || 1))
    return { w, h, label: `${w}:${h}` }
  }
  const found = ASPECT_PRESETS.find((p) => p.id === settings.aspectPreset)
  if (found) {
    return { w: found.w, h: found.h, label: found.label }
  }
  return { w: 9, h: 16, label: '9:16' }
}

export function getExportDimensions(settings: RecapSettings): CanvasSize {
  const { w, h, label } = getAspectRatioValues(settings)
  const ratio = w / h
  const baseShort = Number(settings.exportQuality) || 1080
  const maxLong = baseShort === 1440 ? 2560 : baseShort === 1080 ? 1920 : 1280

  let width: number
  let height: number

  if (ratio >= 1) {
    height = baseShort
    width = Math.round(height * ratio)
    if (width > maxLong) {
      width = maxLong
      height = Math.round(width / ratio)
    }
  } else {
    width = baseShort
    height = Math.round(width / ratio)
    if (height > maxLong) {
      height = maxLong
      width = Math.round(height * ratio)
    }
  }

  // Video codecs (H.264/VP9) require even dimensions
  width = Math.max(2, Math.round(width / 2) * 2)
  height = Math.max(2, Math.round(height / 2) * 2)

  return { width, height, ratio, ratioLabel: label }
}

export function getTotalDuration(
  photoCount: number,
  settings: RecapSettings,
): number {
  if (photoCount <= 0) return 0
  const multiplier =
    settings.motionStyle !== 'slideshow' && settings.zoomDirection === 'bounce'
      ? 2
      : 1
  return photoCount * settings.secondsPerPhoto * multiplier
}

function getRotatedDimensions(photo: PhotoItem): { w: number; h: number } {
  if (photo.rotation === 90 || photo.rotation === 270) {
    return { w: photo.height, h: photo.width }
  }
  return { w: photo.width, h: photo.height }
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  if (radius <= 0.5) {
    ctx.rect(x, y, w, h)
    return
  }
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawRotatedImage(
  ctx: CanvasRenderingContext2D,
  photo: PhotoItem,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  ctx.save()
  ctx.translate(dx + dw / 2, dy + dh / 2)
  if (photo.rotation !== 0) {
    ctx.rotate((photo.rotation * Math.PI) / 180)
  }
  if (photo.rotation === 90 || photo.rotation === 270) {
    ctx.drawImage(photo.image, -dh / 2, -dw / 2, dh, dw)
  } else {
    ctx.drawImage(photo.image, -dw / 2, -dh / 2, dw, dh)
  }
  ctx.restore()
}

function fitContain(
  srcW: number,
  srcH: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
): Rect {
  const srcRatio = srcW / srcH
  const boxRatio = boxW / boxH
  let drawW: number
  let drawH: number
  if (srcRatio > boxRatio) {
    drawW = boxW
    drawH = boxW / srcRatio
  } else {
    drawH = boxH
    drawW = boxH * srcRatio
  }
  return {
    x: boxX + (boxW - drawW) / 2,
    y: boxY + (boxH - drawH) / 2,
    w: drawW,
    h: drawH,
  }
}

function fitCover(
  srcW: number,
  srcH: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
): Rect {
  const srcRatio = srcW / srcH
  const boxRatio = boxW / boxH
  let drawW: number
  let drawH: number
  if (srcRatio > boxRatio) {
    drawH = boxH
    drawW = boxH * srcRatio
  } else {
    drawW = boxW
    drawH = boxW / srcRatio
  }
  return {
    x: boxX + (boxW - drawW) / 2,
    y: boxY + (boxH - drawH) / 2,
    w: drawW,
    h: drawH,
  }
}

/**
 * Draws a single photo inside `slot` according to the chosen framing mode.
 * Returns the actual visual bounds of the rendered layer so nested child photos
 * stay anchored strictly inside the parent photo's frame.
 */
function drawPhotoLayer(
  ctx: CanvasRenderingContext2D,
  photo: PhotoItem,
  slot: Rect,
  settings: RecapSettings,
  refScale: number,
  alpha = 1,
  isBaseFullBleed = false,
): Rect {
  if (alpha <= 0.005 || slot.w < 2 || slot.h < 2) return slot

  const { w: natW, h: natH } = getRotatedDimensions(photo)
  const rawRadius = isBaseFullBleed
    ? 0
    : settings.cornerRadius * refScale * (slot.w / (600 * refScale))
  const clampedRadius = Math.max(
    0,
    Math.min(rawRadius, Math.min(slot.w, slot.h) * 0.16),
  )
  const borderWidth =
    settings.showBorder && !isBaseFullBleed ? Math.max(1.2, 2.5 * refScale) : 0

  ctx.save()
  ctx.globalAlpha = alpha

  let renderedBounds: Rect = slot

  if (settings.framingMode === 'natural') {
    const fitted = fitContain(natW, natH, slot.x, slot.y, slot.w, slot.h)
    renderedBounds = fitted

    if (!isBaseFullBleed && fitted.w > 18) {
      ctx.save()
      ctx.shadowColor = 'rgba(0, 0, 0, 0.24)'
      ctx.shadowBlur = Math.max(4, 16 * refScale)
      ctx.shadowOffsetY = Math.max(1, 4 * refScale)
      roundedRectPath(ctx, fitted.x, fitted.y, fitted.w, fitted.h, clampedRadius)
      ctx.fillStyle = settings.backgroundColor
      ctx.fill()
      ctx.restore()
    }

    ctx.save()
    roundedRectPath(ctx, fitted.x, fitted.y, fitted.w, fitted.h, clampedRadius)
    ctx.clip()
    drawRotatedImage(ctx, photo, fitted.x, fitted.y, fitted.w, fitted.h)
    ctx.restore()

    if (borderWidth > 0) {
      roundedRectPath(ctx, fitted.x, fitted.y, fitted.w, fitted.h, clampedRadius)
      ctx.strokeStyle = settings.borderColor
      ctx.lineWidth = borderWidth
      ctx.stroke()
    }
  } else if (settings.framingMode === 'solid-mat') {
    const matFill = settings.useAutoMatColor
      ? photo.dominantColor
      : settings.matColor

    ctx.save()
    roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, clampedRadius)
    ctx.clip()
    ctx.fillStyle = matFill
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h)

    const innerPad = Math.min(slot.w, slot.h) * 0.04
    const fitted = fitContain(
      natW,
      natH,
      slot.x + innerPad,
      slot.y + innerPad,
      slot.w - innerPad * 2,
      slot.h - innerPad * 2,
    )
    drawRotatedImage(ctx, photo, fitted.x, fitted.y, fitted.w, fitted.h)
    ctx.restore()

    if (borderWidth > 0) {
      roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, clampedRadius)
      ctx.strokeStyle = settings.borderColor
      ctx.lineWidth = borderWidth
      ctx.stroke()
    }
  } else if (settings.framingMode === 'blur-backdrop') {
    ctx.save()
    roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, clampedRadius)
    ctx.clip()

    const cover = fitCover(natW, natH, slot.x, slot.y, slot.w, slot.h)
    const blurPx = Math.max(
      2,
      Math.round(settings.blurIntensity * refScale * Math.min(1, slot.w / (400 * refScale))),
    )
    ctx.save()
    ctx.filter = `blur(${blurPx}px) brightness(0.72)`
    const bleed = blurPx * 1.8
    drawRotatedImage(
      ctx,
      photo,
      cover.x - bleed,
      cover.y - bleed,
      cover.w + bleed * 2,
      cover.h + bleed * 2,
    )
    ctx.restore()

    const innerPad = Math.min(slot.w, slot.h) * 0.02
    const fitted = fitContain(
      natW,
      natH,
      slot.x + innerPad,
      slot.y + innerPad,
      slot.w - innerPad * 2,
      slot.h - innerPad * 2,
    )
    drawRotatedImage(ctx, photo, fitted.x, fitted.y, fitted.w, fitted.h)
    ctx.restore()

    if (borderWidth > 0) {
      roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, clampedRadius)
      ctx.strokeStyle = settings.borderColor
      ctx.lineWidth = borderWidth
      ctx.stroke()
    }
  } else {
    // Classic cropped cover mode
    ctx.save()
    roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, clampedRadius)
    ctx.clip()
    const cover = fitCover(natW, natH, slot.x, slot.y, slot.w, slot.h)
    drawRotatedImage(ctx, photo, cover.x, cover.y, cover.w, cover.h)
    ctx.restore()

    if (borderWidth > 0) {
      roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, clampedRadius)
      ctx.strokeStyle = settings.borderColor
      ctx.lineWidth = borderWidth
      ctx.stroke()
    }
  }

  ctx.restore()
  return renderedBounds
}

function getFontFamily(font: RecapSettings['textFont']): string {
  if (font === 'serif') return "'Instrument Serif', Georgia, 'Times New Roman', serif"
  if (font === 'mono') return "ui-monospace, 'Cascadia Code', Consolas, monospace"
  return "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
}

let cachedGrainTile: HTMLCanvasElement | null = null

function getGrainTile(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  if (cachedGrainTile) return cachedGrainTile
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const gctx = canvas.getContext('2d')
  if (!gctx) return null

  const imgData = gctx.createImageData(size, size)
  const data = imgData.data
  // Deterministic monochrome film grain texture (neutral 128 midpoint for overlay blending)
  let seed = 0x12345678
  for (let i = 0; i < data.length; i += 4) {
    seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b1
    const v = (seed >>> 24) & 0xff
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
    data[i + 3] = 255
  }
  gctx.putImageData(imgData, 0, 0)
  cachedGrainTile = canvas
  return canvas
}

function drawFilmGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number,
  stepKey: number,
  seed: number,
) {
  if (intensity <= 0.005) return
  const tile = getGrainTile()
  if (!tile) return
  const pattern = ctx.createPattern(tile, 'repeat')
  if (!pattern) return

  // Hash stepKey so grain stays static during each hold and jumps position/flip on every stop
  let hx = Math.imul(stepKey + 13, 0x9e3779b1) ^ Math.imul(seed + 5, 0x85ebca6b)
  hx = Math.imul(hx ^ (hx >>> 15), 0x2c1b3c6d)
  let hy = Math.imul(stepKey + 37, 0x7feb352d) ^ Math.imul(seed + 23, 0x846ca68b)
  hy = Math.imul(hy ^ (hy >>> 15), 0x2c1b3c6d)

  const ox = (hx >>> 0) % tile.width
  const oy = (hy >>> 0) % tile.height
  const flipX = (hx & 1) === 0 ? 1 : -1
  const flipY = (hy & 1) === 0 ? 1 : -1
  const tileScale = Math.max(1, Math.min(width, height) / 720)

  ctx.save()
  ctx.globalCompositeOperation = 'overlay'
  ctx.globalAlpha = Math.min(0.65, intensity * 0.45)
  ctx.fillStyle = pattern
  ctx.translate(width / 2, height / 2)
  ctx.scale(flipX * tileScale, flipY * tileScale)
  ctx.translate(-width / (2 * tileScale) - ox, -height / (2 * tileScale) - oy)
  ctx.fillRect(
    ox,
    oy,
    width / tileScale + tile.width,
    height / tileScale + tile.height,
  )
  ctx.restore()
}

function drawTextOverlays(
  ctx: CanvasRenderingContext2D,
  settings: RecapSettings,
  width: number,
  height: number,
  activePhoto: PhotoItem | undefined,
) {
  if (settings.textLayout === 'none' && !settings.showPhotoLabels) return

  const minDim = Math.min(width, height)
  const fontFamily = getFontFamily(settings.textFont)
  const mainSize = Math.round(minDim * 0.068 * settings.textSize)
  const subSize = Math.round(minDim * 0.036 * settings.textSize)
  const labelSize = Math.round(minDim * 0.028 * settings.textSize)

  ctx.save()
  ctx.fillStyle = settings.textColor
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)'
  ctx.shadowBlur = Math.round(minDim * 0.018)
  ctx.shadowOffsetY = Math.round(minDim * 0.003)

  if (settings.textLayout === 'flanked') {
    ctx.font = `400 ${mainSize}px ${fontFamily}`
    ctx.textBaseline = 'middle'

    const centerX = width / 2
    const centerY = height / 2
    const marginX = width * 0.075

    if (settings.leftText.trim()) {
      ctx.textAlign = 'left'
      ctx.fillText(settings.leftText.trim(), marginX, centerY)
    }
    if (settings.rightText.trim()) {
      ctx.textAlign = 'right'
      ctx.fillText(settings.rightText.trim(), width - marginX, centerY)
    }
    if (settings.subtitleText.trim()) {
      ctx.font = `500 ${subSize}px ${fontFamily}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.globalAlpha = 0.92
      ctx.fillText(settings.subtitleText.trim(), centerX, height * 0.94)
      ctx.globalAlpha = 1
    }
  } else if (settings.textLayout === 'top-bottom') {
    ctx.font = `400 ${mainSize}px ${fontFamily}`
    ctx.textAlign = 'center'

    const topText = [settings.leftText.trim(), settings.rightText.trim()]
      .filter(Boolean)
      .join(' ')
    if (topText) {
      ctx.textBaseline = 'top'
      ctx.fillText(topText, width / 2, height * 0.055)
    }
    if (settings.subtitleText.trim()) {
      ctx.font = `500 ${subSize}px ${fontFamily}`
      ctx.textBaseline = 'bottom'
      ctx.globalAlpha = 0.92
      ctx.fillText(settings.subtitleText.trim(), width / 2, height * 0.945)
      ctx.globalAlpha = 1
    }
  } else if (settings.textLayout === 'bottom-caption') {
    const combined = [
      settings.leftText.trim(),
      settings.rightText.trim(),
      settings.subtitleText.trim(),
    ]
      .filter(Boolean)
      .join(' ')
    if (combined) {
      ctx.font = `400 ${Math.round(mainSize * 0.85)}px ${fontFamily}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(combined, width / 2, height * 0.945)
    }
  }

  if (settings.showPhotoLabels && activePhoto?.label.trim()) {
    ctx.font = `600 ${labelSize}px 'Plus Jakarta Sans', system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.globalAlpha = 0.85
    const topPos =
      settings.textLayout === 'top-bottom'
        ? height * 0.055 + mainSize * 1.25
        : height * 0.045
    ctx.fillText(activePhoto.label.trim().toUpperCase(), width / 2, topPos)
  }

  ctx.restore()
}

// Varied resting anchor spots inside the parent photo (matching the original stop-motion feel)
const ANCHOR_POOL: Array<[number, number]> = [
  [0.72, -0.72], // top-right
  [-0.58, 0.56], // bottom-left
  [0.52, -0.64], // upper-right
  [-0.68, -0.06], // mid-left
  [0.24, 0.62], // bottom-center-right
  [-0.28, -0.52], // upper-left
  [0.68, 0.14], // mid-right
  [-0.72, 0.72], // far bottom-left
  [-0.66, -0.66], // top-left
  [0.64, 0.66], // bottom-right
]

export function getPhotoAnchor(
  photoIdx: number,
  settings: RecapSettings,
  photo?: PhotoItem,
): [number, number] {
  if (settings.zoomOrigin === 'center') return [0, 0]
  if (settings.zoomOrigin === 'custom') {
    const ox = photo?.origin ? photo.origin.x : settings.customOriginX
    const oy = photo?.origin ? photo.origin.y : settings.customOriginY
    return [
      Math.max(-0.9, Math.min(0.9, ox)),
      Math.max(-0.9, Math.min(0.9, oy)),
    ]
  }
  if (settings.zoomOrigin === 'orbit') {
    const corners: Array<[number, number]> = [
      [0.68, -0.68],
      [-0.68, 0.68],
      [-0.68, -0.68],
      [0.68, 0.68],
    ]
    return corners[((photoIdx % corners.length) + corners.length) % corners.length]
  }
  const hashIndex = (idx: number) => {
    let h =
      Math.imul(idx + 3, 0x7feb352d) ^
      Math.imul(settings.randomSeed + 31, 0x846ca68b)
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
    return ((h ^ (h >>> 13)) >>> 0) % ANCHOR_POOL.length
  }
  let pick = hashIndex(photoIdx)
  const prevPick = hashIndex(photoIdx - 1)
  if (pick === prevPick) {
    pick = (pick + 1) % ANCHOR_POOL.length
  }
  return ANCHOR_POOL[pick]
}

/**
 * Computes a child rectangle nested inside `parent` at normalized progress `u` in [0, 1].
 * u = 0 -> fills parent (scale = 1.0, centered)
 * u = 1 -> rests at target scale `r` at anchor `(ax, ay)` inside parent
 */
function computeNestedRect(
  parent: Rect,
  u: number,
  r: number,
  ax: number,
  ay: number,
): Rect {
  const s = Math.pow(r, u)
  const w = parent.w * s
  const h = parent.h * s
  const cx = parent.x + parent.w / 2 + (ax * parent.w * (1 - s)) / 2
  const cy = parent.y + parent.h / 2 + (ay * parent.h * (1 - s)) / 2
  return {
    x: cx - w / 2,
    y: cy - h / 2,
    w,
    h,
  }
}

export function renderRecapFrame(
  ctx: CanvasRenderingContext2D,
  photos: PhotoItem[],
  settings: RecapSettings,
  timeSeconds: number,
  width: number,
  height: number,
): number {
  ctx.save()
  ctx.fillStyle = settings.backgroundColor
  ctx.fillRect(0, 0, width, height)

  if (photos.length === 0) {
    ctx.restore()
    return -1
  }

  const count = photos.length
  const duration = Math.max(0.1, settings.secondsPerPhoto)
  const totalDuration = getTotalDuration(count, settings)
  const clampedTime = settings.seamlessLoop
    ? ((timeSeconds % totalDuration) + totalDuration) % totalDuration
    : Math.min(Math.max(0, timeSeconds), totalDuration - 0.0001)

  const minDim = Math.min(width, height)
  const refScale = minDim / 1080
  const padPx = (settings.framePadding / 100) * minDim
  const baseRect: Rect = {
    x: padPx,
    y: padPx,
    w: Math.max(40, width - padPx * 2),
    h: Math.max(40, height - padPx * 2),
  }

  const getWrappedIndex = (idx: number) => ((idx % count) + count) % count

  if (settings.motionStyle === 'slideshow') {
    const rawStep = clampedTime / duration
    const baseIndex = Math.floor(rawStep) % count
    const frac = rawStep - Math.floor(rawStep)
    const currIdx = getWrappedIndex(baseIndex)
    const nextIdx = getWrappedIndex(baseIndex + 1)
    const fadeWindow = 0.22
    const isFullBleed = settings.framePadding === 0

    if (
      frac > 1 - fadeWindow &&
      (settings.seamlessLoop || baseIndex < count - 1)
    ) {
      const t = (frac - (1 - fadeWindow)) / fadeWindow
      drawPhotoLayer(ctx, photos[currIdx], baseRect, settings, refScale, 1 - t, isFullBleed)
      drawPhotoLayer(ctx, photos[nextIdx], baseRect, settings, refScale, t, isFullBleed)
    } else {
      drawPhotoLayer(ctx, photos[currIdx], baseRect, settings, refScale, 1, isFullBleed)
    }

    drawTextOverlays(ctx, settings, width, height, photos[currIdx])
    drawFilmGrain(
      ctx,
      width,
      height,
      settings.filmGrain / 100,
      Math.floor(clampedTime * 12),
      settings.randomSeed,
    )
    ctx.restore()
    return currIdx
  }

  // Continuous timeline progress in photo beats:
  // Increasing progressSteps = Zoom Out (previous photo shrinks into a spot inside the new full-screen photo)
  // Decreasing progressSteps = Zoom In (nested photo expands from its spot to fill the screen)
  let progressSteps: number
  if (settings.zoomDirection === 'out') {
    progressSteps = clampedTime / duration
  } else if (settings.zoomDirection === 'in') {
    progressSteps = count - clampedTime / duration
  } else {
    const halfDuration = count * duration
    if (clampedTime <= halfDuration) {
      progressSteps = clampedTime / duration
    } else {
      progressSteps = (totalDuration - clampedTime) / duration
    }
  }

  if (settings.motionStyle === 'stop-motion') {
    const steps = Math.max(2, settings.stopMotionSteps)
    progressSteps = Math.floor(progressSteps * steps) / steps
  }

  const baseIndex = Math.floor(progressSteps)
  const frac = progressSteps - baseIndex // in [0, 1)
  const r = Math.max(0.14, Math.min(0.55, settings.zoomNestRatio))
  const depth = Math.max(1, Math.min(5, Math.round(settings.nestDepth)))
  const motionAmt = Math.max(0, Math.min(1, settings.cameraMotion / 100))

  // Subtle camera breathe (micro zoom-in + few-pixel handheld shake) on the viewed background photo
  let bgRect: Rect = baseRect
  if (motionAmt > 0.001) {
    let jx = 0
    let jy = 0
    let microScale = 1 + 0.028 * motionAmt * frac

    if (settings.motionStyle === 'stop-motion') {
      const steps = Math.max(2, settings.stopMotionSteps)
      const stepKey = Math.round(progressSteps * steps)
      let hx = Math.imul(stepKey + 11, 0x9e3779b1) ^ Math.imul(settings.randomSeed + 7, 0x85ebca6b)
      hx = Math.imul(hx ^ (hx >>> 15), 0x2c1b3c6d)
      let hy = Math.imul(stepKey + 29, 0x7feb352d) ^ Math.imul(settings.randomSeed + 19, 0x846ca68b)
      hy = Math.imul(hy ^ (hy >>> 15), 0x2c1b3c6d)
      const nx = (((hx >>> 0) % 2001) / 1000) - 1 // [-1, 1]
      const ny = (((hy >>> 0) % 2001) / 1000) - 1 // [-1, 1]
      const maxShift = minDim * 0.007 * motionAmt
      jx = nx * maxShift
      jy = ny * maxShift
      microScale += 0.014 * motionAmt
    } else {
      const maxShift = minDim * 0.005 * motionAmt
      jx = Math.sin(clampedTime * 3.1) * maxShift
      jy = Math.cos(clampedTime * 2.4) * maxShift
      microScale += 0.012 * motionAmt
    }

    const scaledW = baseRect.w * microScale
    const scaledH = baseRect.h * microScale
    bgRect = {
      x: baseRect.x + (baseRect.w - scaledW) / 2 + jx,
      y: baseRect.y + (baseRect.h - scaledH) / 2 + jy,
      w: scaledW,
      h: scaledH,
    }
  }

  // Layer 0 (viewed background photo with subtle camera breathe): photo `baseIndex + 1`
  const bgRawIdx = baseIndex + 1
  const hasNextBg = settings.seamlessLoop || bgRawIdx < count
  let parentBounds: Rect = bgRect

  if (hasNextBg) {
    const bgIdx = getWrappedIndex(bgRawIdx)
    parentBounds = drawPhotoLayer(
      ctx,
      photos[bgIdx],
      bgRect,
      settings,
      refScale,
      1,
      settings.framePadding === 0,
    )
  }

  // Nested layers d = 0 (actively shrinking photo `baseIndex`), up to `depth` layers.
  // Never wrap negative indices (rawIdx < 0) so the first photo always starts completely clean.
  for (let d = 0; d < depth; d++) {
    const rawIdx = baseIndex - d
    if (rawIdx < 0 || rawIdx >= count) {
      break
    }

    const idx = getWrappedIndex(rawIdx)
    const [ax, ay] = getPhotoAnchor(idx, settings, photos[idx])
    // On the final beat when not looping, keep the last photo full-screen instead of shrinking into empty space
    const u = d === 0 ? (hasNextBg ? frac : 0) : 1
    const childSlot = computeNestedRect(parentBounds, u, r, ax, ay)

    if (childSlot.w < 3 || childSlot.h < 3) break

    const isFullScreen = d === 0 && u < 0.001 && settings.framePadding === 0
    parentBounds = drawPhotoLayer(
      ctx,
      photos[idx],
      childSlot,
      settings,
      refScale,
      1,
      isFullScreen,
    )
  }

  const activeIdx = getWrappedIndex(baseIndex)
  drawTextOverlays(ctx, settings, width, height, photos[activeIdx])

  const grainStepKey =
    settings.motionStyle === 'stop-motion'
      ? Math.round(progressSteps * Math.max(2, settings.stopMotionSteps))
      : Math.floor(clampedTime * 12)
  drawFilmGrain(
    ctx,
    width,
    height,
    settings.filmGrain / 100,
    grainStepKey,
    settings.randomSeed,
  )

  ctx.restore()
  return activeIdx
}
