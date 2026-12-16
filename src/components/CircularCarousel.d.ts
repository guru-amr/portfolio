import type { ComponentType } from 'react'

interface CircularCarouselItem {
  src: string
  alt: string
  title?: string
  subtitle?: string
}

declare const CircularCarousel: ComponentType<{
  items: CircularCarouselItem[]
  autoplay?: 'off' | 'drift' | 'step'
  speed?: number
  captions?: boolean
  cardWidth?: number
  gap?: number
  parallax?: number
  onItemClick?: (item: CircularCarouselItem, index: number) => void
}>

export default CircularCarousel
