import type { ComponentType, CSSProperties } from 'react'

export interface CarouselItem {
  src: string
  alt: string
  title?: string
  subtitle?: string
}

declare const FlexCarousel: ComponentType<{
  items?: CarouselItem[]
  preset?: 'liquid' | 'ribbon' | 'vortex' | 'arch'
  intro?: 'rise' | 'bloom' | 'spin' | 'deal' | 'fade' | 'none'
  cardHeight?: number
  gap?: number
  radius?: number
  fit?: 'natural' | 'portrait' | 'square' | 'landscape'
  lensWidth?: number
  lensHeight?: number
  tilt?: number
  roundness?: number
  bend?: number
  reach?: number
  curl?: 'twist' | 'rise' | 'fall'
  dispersion?: number
  liquid?: number
  followCursor?: boolean
  squeeze?: number
  focusOnClick?: boolean
  autoplay?: boolean
  interval?: number
  captions?: boolean
  captureWheel?: boolean
  followPageScroll?: boolean
  selectOnClick?: boolean
  onChange?: (index: number, item: CarouselItem) => void
  onSelect?: (index: number, item: CarouselItem) => void
  onUnavailable?: () => void
  label?: string
  className?: string
  style?: CSSProperties
}>

export default FlexCarousel
