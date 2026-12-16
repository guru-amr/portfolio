import type { ComponentType, ReactNode } from 'react'

type RefineStatus = 'queued' | 'generating' | 'refining' | 'complete' | 'error'

declare const RefineFrame: ComponentType<{
  children: ReactNode
  status?: RefineStatus
  aspectRatio?: string
  width?: number
  radius?: number
  background?: string
  color?: string
  stageDuration?: number
  sweep?: boolean
  showStatus?: boolean
  hideAfter?: number
  labels?: Partial<Record<RefineStatus, string>>
  retryLabel?: string
  onRetry?: () => void
  className?: string
}>

export default RefineFrame
