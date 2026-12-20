import type { ComponentType, CSSProperties, HTMLAttributes } from 'react'

export type GradientASCIIShape = 'horizon' | 'pinch' | 'rise' | 'eclipse'
export type GradientASCIIClickEffect = 'none' | 'wave' | 'burst'

export interface GradientASCIIProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  colors?: string[]
  shape?: GradientASCIIShape
  characters?: string
  cellSize?: number
  density?: number
  glyphOpacity?: number
  glow?: number
  depthOfField?: number
  flicker?: number
  softness?: number
  scale?: number
  flow?: number
  speed?: number
  gradientOpacity?: number
  grain?: number
  variation?: number
  mouseInteraction?: boolean
  scrambleRadius?: number
  clickEffect?: GradientASCIIClickEffect
  intro?: boolean
  lightMode?: boolean
  fontFamily?: string
  dpr?: number
  className?: string
  style?: CSSProperties
}

declare const GradientASCII: ComponentType<GradientASCIIProps>

export default GradientASCII
