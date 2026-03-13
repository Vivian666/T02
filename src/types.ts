export interface Card {
  id: string
  type: number
  emoji: string
  x: number
  y: number
  zIndex: number
  layer: number
  isBlocked: boolean
  isInSlot: boolean
}

export interface GameState {
  cards: Card[]
  slot: Card[]
  gameStatus: 'playing' | 'won' | 'lost'
  score: number
}

export const CARD_TYPES = [
  { type: 0, emoji: '🐮' },
  { type: 1, emoji: '🐂' },
  { type: 2, emoji: '🐃' },
  { type: 3, emoji: '🐄' },
  { type: 4, emoji: '🦬' },
  { type: 5, emoji: '🐴' },
  { type: 6, emoji: '🦄' },
  { type: 7, emoji: '🐗' },
  { type: 8, emoji: '🐷' },
  { type: 9, emoji: '🐽' },
  { type: 10, emoji: '🐸' },
  { type: 11, emoji: '🐊' },
]

export const SLOT_CAPACITY = 7
export const MATCH_COUNT = 3
