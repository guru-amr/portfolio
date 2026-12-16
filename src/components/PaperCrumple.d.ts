import type { ComponentType, CSSProperties } from 'react'

export type PaperCrumpleState = 'flat' | 'holding' | 'crumpled' | 'creased'

declare const PaperCrumple: ComponentType<{
  src: string
  alt?: string
  backSrc?: string
  width?: number
  height?: number
  sceneHeight?: number | string
  imageFit?: 'cover' | 'contain'
  releaseBehavior?: 'restore' | 'creased' | 'stay'
  crumpleAmount?: number
  crumpleDuration?: number
  releaseDuration?: number
  foldCount?: number
  foldSharpness?: number
  wrinkleDepth?: number
  creaseStrength?: number
  paperColor?: string
  roughness?: number
  paperTexture?: number
  lightIntensity?: number
  lightAngle?: number
  shadow?: boolean
  shadowOpacity?: number
  draggable?: boolean
  dragRotation?: number
  dragRadius?: number
  returnToOrigin?: boolean
  rotation?: number
  seed?: number
  detail?: number
  disabled?: boolean
  resetKey?: number
  crumpled?: boolean
  fullBleed?: boolean
  exitOnCrumple?: boolean
  onReady?: () => void
  onCrumpleComplete?: () => void
  onStateChange?: (state: PaperCrumpleState) => void
  onError?: (error: Error) => void
  className?: string
  style?: CSSProperties
}>

export default PaperCrumple
