import type { ComponentType, CSSProperties } from 'react'

type ChromaItem = {
  image?: string
  title?: string
  subtitle?: string
  accent?: string
  borderColor?: string
  url?: string
  alt?: string
}

declare const ChromaGrid: ComponentType<{
  items?: ChromaItem[]
  columns?: number
  minCardWidth?: number
  gap?: number
  radius?: number
  softness?: number
  damping?: number
  fadeOut?: number
  grayscale?: number
  dim?: number
  glow?: number
  borderGlow?: number
  reveal?: 'spotlight' | 'card'
  aspectRatio?: string
  cardRadius?: number
  showInfo?: boolean
  frame?: boolean
  theme?: 'dark' | 'light'
  className?: string
  style?: CSSProperties
}>

export default ChromaGrid
