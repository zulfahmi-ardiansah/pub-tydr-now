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
      <rect x="4.5" y="3.75" width="4" height="12.5" rx="0.75" />
      <rect x="11.5" y="3.75" width="4" height="12.5" rx="0.75" />
    </svg>
  )
}

export function UploadIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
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
      strokeWidth="1.75"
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
      strokeWidth="1.65"
      aria-hidden="true"
      {...props}
    >
      <path d="M15.5 10a5.5 5.5 0 1 1-1.6-3.9L16 8.2" />
      <path d="M16 4v4.2h-4.2" />
    </svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 5.5h12M8 5.5V4h4v1.5M5.5 5.5l.7 10.5h7.6l.7-10.5" />
    </svg>
  )
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 15V5M6 9l4-4 4 4" />
    </svg>
  )
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 5v10M6 11l4 4 4-4" />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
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
      strokeWidth="1.65"
      aria-hidden="true"
      {...props}
    >
      <path d="M15.5 12.2A6 6 0 0 1 7.8 4.5a6 6 0 1 0 7.7 7.7Z" />
    </svg>
  )
}
