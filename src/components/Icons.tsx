import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function PlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M5.5 3.75v12.5L16.25 10 5.5 3.75Z" />
    </svg>
  )
}

export function PauseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="4.5" y="3.75" width="3.75" height="12.5" rx="0.75" />
      <rect x="11.75" y="3.75" width="3.75" height="12.5" rx="0.75" />
    </svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 4v12M4 10h12" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      {...props}
    >
      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
    </svg>
  )
}

export function UploadIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="square"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 13V4M10 4L6.5 7.5M10 4l3.5 3.5" />
      <path d="M3.5 13.5V16h13v-2.5" />
    </svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="square"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 3.5v9M10 12.5 6.5 9M10 12.5 13.5 9" />
      <path d="M3.5 14v2.5h13V14" />
    </svg>
  )
}

export function RotateIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      {...props}
    >
      <path d="M15.5 10a5.5 5.5 0 1 1-1.6-3.9L16 8.2" />
      <path d="M16 4v4.2h-4.2" />
    </svg>
  )
}

export function ShuffleIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      {...props}
    >
      <path d="M3.5 6h3.2l6.6 8h3.2M14.5 12l2 2-2 2" />
      <path d="M3.5 14h3.2l2.1-2.5M11.2 8.5 13.3 6h3.2M14.5 4l2 2-2 2" />
    </svg>
  )
}

export function FrameNaturalIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="5" width="14" height="10" rx="1.5" />
    </svg>
  )
}

export function FrameBlurIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      {...props}
    >
      <rect x="2.5" y="3.5" width="15" height="13" rx="1.5" strokeDasharray="2 2" />
      <rect x="5.5" y="6" width="9" height="8" rx="1" />
    </svg>
  )
}

export function FrameMatIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      {...props}
    >
      <rect x="2.5" y="3.5" width="15" height="13" rx="1.5" />
      <rect x="6" y="6.5" width="8" height="7" rx="0.75" fill="currentColor" fillOpacity="0.2" />
    </svg>
  )
}

export function FrameCropIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 3v11h11M3 6h11v11" />
    </svg>
  )
}

export function RatioBoxIcon({
  w,
  h,
  className,
}: {
  w: number
  h: number
  className?: string
}) {
  const max = 14
  const ratio = w / h
  const rw = ratio >= 1 ? max : Math.max(5, Math.round(max * ratio))
  const rh = ratio >= 1 ? Math.max(5, Math.round(max / ratio)) : max
  const x = (20 - rw) / 2
  const y = (20 - rh) / 2
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <rect x={x} y={y} width={rw} height={rh} rx="1.2" />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      {...props}
    >
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
    </svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      {...props}
    >
      <path d="M15.5 12.2A6 6 0 0 1 7.8 4.5a6 6 0 1 0 7.7 7.7Z" />
    </svg>
  )
}

export function SmileIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="10" cy="10" r="7.5" />
      <circle cx="7.5" cy="8.5" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="12.5" cy="8.5" r="0.85" fill="currentColor" stroke="none" />
      <path d="M7 12.2c.8 1.2 1.8 1.8 3 1.8s2.2-.6 3-1.8" />
    </svg>
  )
}

export function QuickIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 5.5 9.5 10 4 14.5v-9Z" />
      <path d="M10.5 5.5 16 10l-5.5 4.5v-9Z" />
    </svg>
  )
}

export function SlidersIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3.5 6h3.5M10.5 6h6" />
      <circle cx="8.75" cy="6" r="1.75" />
      <path d="M3.5 14h6M13 14h3.5" />
      <circle cx="11.25" cy="14" r="1.75" />
    </svg>
  )
}

export function PhotosIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="4" width="14" height="12" rx="2" />
      <circle cx="7.5" cy="8.2" r="1.1" fill="currentColor" stroke="none" />
      <path d="M3.5 13.5 8 9.8l3 2.6 2-1.7 3.5 2.8" />
    </svg>
  )
}
