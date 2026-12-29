import { useState } from 'react'
import type { PhotoItem, RecapSettings } from '../types/recap'
import { ExportPanel } from './ExportPanel'
import { FramingPanel } from './FramingPanel'
import { MotionTextPanel } from './MotionTextPanel'
import { TextPanel } from './TextPanel'

type AdvancedTab = 'framing' | 'motion' | 'text' | 'export'

interface AdvancedPanelProps {
  photos: PhotoItem[]
  settings: RecapSettings
  selectedPhotoIndex: number
  isExporting: boolean
  exportProgress: number
  exportError: string | null
  exportNotice: string | null
  onSelectPhotoIndex: (index: number) => void
  onChange: (patch: Partial<RecapSettings>) => void
  onUpdatePhotoOrigin: (photoId: string, x: number, y: number) => void
  onApplyOriginToAll: (x: number, y: number) => void
  onClearAllCustomOrigins: () => void
  onExportVideo: (loops: number) => void
  onCancelExport: () => void
  onExportStill: () => void
}

const TABS: Array<{ id: AdvancedTab; label: string }> = [
  { id: 'framing', label: 'Frame' },
  { id: 'motion', label: 'Motion' },
  { id: 'text', label: 'Text' },
  { id: 'export', label: 'Export' },
]

export function AdvancedPanel({
  photos,
  settings,
  selectedPhotoIndex,
  isExporting,
  exportProgress,
  exportError,
  exportNotice,
  onSelectPhotoIndex,
  onChange,
  onUpdatePhotoOrigin,
  onApplyOriginToAll,
  onClearAllCustomOrigins,
  onExportVideo,
  onCancelExport,
  onExportStill,
}: AdvancedPanelProps) {
  const [tab, setTab] = useState<AdvancedTab>('framing')

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="shrink-0 px-5 pt-4 pb-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div
          role="tablist"
          aria-label="Advanced settings"
          className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]"
        >
          {TABS.map((t) => {
            const selected = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(t.id)}
                className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                  selected
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-5">
        {tab === 'framing' && (
          <FramingPanel settings={settings} onChange={onChange} />
        )}

        {tab === 'motion' && (
          <MotionTextPanel
            photos={photos}
            settings={settings}
            selectedPhotoIndex={selectedPhotoIndex}
            onSelectPhotoIndex={onSelectPhotoIndex}
            onChange={onChange}
            onUpdatePhotoOrigin={onUpdatePhotoOrigin}
            onApplyOriginToAll={onApplyOriginToAll}
            onClearAllCustomOrigins={onClearAllCustomOrigins}
          />
        )}

        {tab === 'text' && <TextPanel settings={settings} onChange={onChange} />}

        {tab === 'export' && (
          <ExportPanel
            photoCount={photos.length}
            settings={settings}
            isExporting={isExporting}
            exportProgress={exportProgress}
            exportError={exportError}
            exportNotice={exportNotice}
            onChange={onChange}
            onExportVideo={onExportVideo}
            onCancelExport={onCancelExport}
            onExportStill={onExportStill}
          />
        )}
      </div>
    </div>
  )
}
