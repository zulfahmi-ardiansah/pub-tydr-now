export type AspectRatioPreset =
  | '9:16'
  | '4:5'
  | '3:4'
  | '1:1'
  | '4:3'
  | '3:2'
  | '16:9'
  | '21:9'
  | 'custom'

export type FramingMode = 'natural' | 'solid-mat' | 'blur-backdrop' | 'cover'

export type MotionStyle = 'smooth' | 'stop-motion' | 'slideshow'

export type ZoomDirection = 'out' | 'in' | 'bounce'

export type ZoomOrigin = 'center' | 'random' | 'orbit' | 'custom'

export type TextLayout = 'flanked' | 'top-bottom' | 'bottom-caption' | 'none'

export type TextFont = 'serif' | 'sans' | 'mono'

export type ExportQuality = '720' | '1080' | '1440'

export interface PhotoOrigin {
  x: number
  y: number
}

export interface PhotoItem {
  id: string
  name: string
  url: string
  image: HTMLImageElement
  width: number
  height: number
  rotation: 0 | 90 | 180 | 270
  label: string
  dominantColor: string
  origin?: PhotoOrigin
}

export interface RecapSettings {
  aspectPreset: AspectRatioPreset
  customRatioW: number
  customRatioH: number
  framingMode: FramingMode
  useAutoMatColor: boolean
  matColor: string
  backgroundColor: string
  framePadding: number
  cornerRadius: number
  showBorder: boolean
  borderColor: string
  blurIntensity: number
  motionStyle: MotionStyle
  zoomDirection: ZoomDirection
  zoomOrigin: ZoomOrigin
  customOriginX: number
  customOriginY: number
  randomSeed: number
  secondsPerPhoto: number
  zoomNestRatio: number
  nestDepth: number
  cameraMotion: number
  filmGrain: number
  stopMotionSteps: number
  seamlessLoop: boolean
  textLayout: TextLayout
  leftText: string
  rightText: string
  subtitleText: string
  showPhotoLabels: boolean
  textFont: TextFont
  textColor: string
  textSize: number
  exportQuality: ExportQuality
  exportFps: 24 | 30 | 60
}

export const ASPECT_PRESETS: Array<{
  id: AspectRatioPreset
  label: string
  hint: string
  w: number
  h: number
}> = [
  { id: '9:16', label: '9:16', hint: 'Reels / TikTok', w: 9, h: 16 },
  { id: '4:5', label: '4:5', hint: 'IG Portrait', w: 4, h: 5 },
  { id: '3:4', label: '3:4', hint: 'Editorial', w: 3, h: 4 },
  { id: '1:1', label: '1:1', hint: 'Square', w: 1, h: 1 },
  { id: '4:3', label: '4:3', hint: 'Classic', w: 4, h: 3 },
  { id: '3:2', label: '3:2', hint: '35mm Film', w: 3, h: 2 },
  { id: '16:9', label: '16:9', hint: 'Widescreen', w: 16, h: 9 },
  { id: '21:9', label: '21:9', hint: 'Cinema', w: 21, h: 9 },
  { id: 'custom', label: 'Custom', hint: 'Any W:H', w: 5, h: 7 },
]

export const DEFAULT_SETTINGS: RecapSettings = {
  aspectPreset: '9:16',
  customRatioW: 5,
  customRatioH: 7,
  framingMode: 'natural',
  useAutoMatColor: false,
  matColor: '#1b1a17',
  backgroundColor: '#121210',
  framePadding: 0,
  cornerRadius: 0,
  showBorder: false,
  borderColor: '#f4f1ea',
  blurIntensity: 26,
  motionStyle: 'stop-motion',
  zoomDirection: 'out',
  zoomOrigin: 'random',
  customOriginX: 0.68,
  customOriginY: -0.68,
  randomSeed: 1,
  secondsPerPhoto: 1.75,
  zoomNestRatio: 0.14,
  nestDepth: 2,
  cameraMotion: 55,
  filmGrain: 18,
  stopMotionSteps: 8,
  seamlessLoop: true,
  textLayout: 'flanked',
  leftText: 'my 2026',
  rightText: 'in pictures',
  subtitleText: '',
  showPhotoLabels: false,
  textFont: 'sans',
  textColor: '#ffffff',
  textSize: 0.85,
  exportQuality: '1080',
  exportFps: 30,
}
