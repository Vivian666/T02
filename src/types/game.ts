export interface Card {
  id: number
  emoji: string
  layer: number
  x: number
  y: number
  isBlocked: boolean
  isRemoved: boolean
  isInSlot: boolean
}

export interface SlotItem {
  id: number
  emoji: string
  originalCardId: number
}

export const COW_EMOJIS: string[] = ['🐂', '🐄', '🐃', '🦬', '🦌', '🐴', '🫎']

export const CARD_WIDTH = 60
export const CARD_HEIGHT = 70
export const SLOT_CAPACITY = 7
export const MATCH_COUNT = 3
