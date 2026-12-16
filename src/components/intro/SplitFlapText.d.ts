import type { ComponentType, CSSProperties } from 'react'

declare const SplitFlapText: ComponentType<{
  words?: string[]
  text?: string
  flipDuration?: number
  stagger?: number
  cycleDelay?: number
  charset?: string
  flipsPerChar?: number
  tileColor?: string
  textColor?: string
  tileRadius?: number | string
  gap?: number | string
  fontSize?: number | string
  loop?: boolean
  padTo?: number
  align?: 'left' | 'center' | 'right'
  intro?: boolean
  glare?: number
  depth?: number
  order?: 'left' | 'right' | 'center' | 'random'
  tileStyle?: 'board' | 'minimal' | 'paper'
  className?: string
  style?: CSSProperties
  'aria-live'?: 'off' | 'polite' | 'assertive'
}>

export default SplitFlapText
