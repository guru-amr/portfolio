import type { ComponentType, CSSProperties } from 'react'

export interface BounceCardsImage {
  src: string
  alt?: string
}

export interface BounceCardState {
  x: number
  y: number
  angle: number
  scale: number
  speed: number
  visible: boolean
}

declare const BounceCards: ComponentType<{
  images?: Array<string | BounceCardsImage>
  className?: string
  style?: CSSProperties
  containerWidth?: number | string
  containerHeight?: number | string
  cardSize?: number
  spread?: number
  rotation?: number
  arc?: number
  animationDelay?: number
  animationStagger?: number
  bounciness?: number
  enableHover?: boolean
  pushDistance?: number
  hoverScale?: number
  borderWidth?: number
  borderColor?: string
  radius?: number
  shadow?: boolean
  transformStyles?: string[]
  onCardClick?: (index: number, point: { x: number; y: number }) => void
  onCardUpdate?: (index: number, state: BounceCardState) => void
}>

export default BounceCards
