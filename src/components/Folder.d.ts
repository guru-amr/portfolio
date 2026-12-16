import type { ComponentType, CSSProperties, ReactNode } from 'react'

export interface FolderItemObject {
  title?: string
  description?: string
  image?: string
  alt?: string
  content?: ReactNode
}

export type FolderItem = FolderItemObject | ReactNode | string | number

declare const Folder: ComponentType<{
  items?: FolderItem[]
  label?: string
  mode?: 'flap' | 'book'
  variant?: 'solid' | 'glass'
  color?: string
  paperColor?: string
  tabPosition?: 'left' | 'center' | 'right'
  layout?: 'spread' | 'row' | 'stack'
  size?: number
  openOn?: 'click' | 'hover'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onItemClick?: (item: FolderItem, index: number) => void
  onItemDrop?: (item: FolderItem, index: number, inside: boolean) => void
  draggable?: boolean
  zoomOnClick?: boolean
  peek?: boolean
  intro?: boolean
  tilt?: number
  bounce?: number
  speed?: number
  frost?: number
  closeOnOutsideClick?: boolean
  theme?: 'dark' | 'light'
  className?: string
  style?: CSSProperties
  children?: ReactNode
}>

export default Folder
