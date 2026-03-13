import { Card, COW_EMOJIS, CARD_WIDTH, CARD_HEIGHT } from '../types/game'

let cardIdCounter = 0

export function generateCards(
  layers: number = 5,
  cardsPerLayer: number = 12
): Card[] {
  const cards: Card[] = []
  const totalCards = layers * cardsPerLayer
  
  const emojiPool: string[] = []
  const emojiCount = COW_EMOJIS.length
  
  for (let i = 0; i < totalCards; i++) {
    emojiPool.push(COW_EMOJIS[i % emojiCount])
  }
  
  shuffleArray(emojiPool)
  
  const gameAreaWidth = 320
  const gameAreaHeight = 350
  
  let emojiIndex = 0
  
  for (let layer = 0; layer < layers; layer++) {
    const cardsInThisLayer = Math.min(cardsPerLayer, totalCards - cards.length)
    const offsetX = layer * 15
    const offsetY = layer * 12
    
    for (let i = 0; i < cardsInThisLayer; i++) {
      const x = offsetX + Math.random() * (gameAreaWidth - CARD_WIDTH - offsetX * 2)
      const y = offsetY + Math.random() * (gameAreaHeight - CARD_HEIGHT - offsetY * 2)
      
      cards.push({
        id: cardIdCounter++,
        emoji: emojiPool[emojiIndex++],
        layer,
        x: Math.round(x),
        y: Math.round(y),
        isBlocked: false,
        isRemoved: false,
        isInSlot: false
      })
    }
  }
  
  updateBlockedStatus(cards)
  
  return cards
}

export function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
}

export function updateBlockedStatus(cards: Card[]): void {
  const activeCards = cards.filter(c => !c.isRemoved && !c.isInSlot)
  
  activeCards.forEach(card => {
    card.isBlocked = false
  })
  
  const sortedByLayer = [...activeCards].sort((a, b) => b.layer - a.layer)
  
  for (let i = 0; i < sortedByLayer.length; i++) {
    const upperCard = sortedByLayer[i]
    
    for (let j = i + 1; j < sortedByLayer.length; j++) {
      const lowerCard = sortedByLayer[j]
      
      if (lowerCard.layer >= upperCard.layer) continue
      
      if (isOverlapping(upperCard, lowerCard)) {
        lowerCard.isBlocked = true
      }
    }
  }
}

export function isOverlapping(card1: Card, card2: Card): boolean {
  const overlapThreshold = 0.5
  
  const x1Start = card1.x
  const x1End = card1.x + CARD_WIDTH
  const y1Start = card1.y
  const y1End = card1.y + CARD_HEIGHT
  
  const x2Start = card2.x
  const x2End = card2.x + CARD_WIDTH
  const y2Start = card2.y
  const y2End = card2.y + CARD_HEIGHT
  
  const xOverlap = Math.max(0, Math.min(x1End, x2End) - Math.max(x1Start, x2Start))
  const yOverlap = Math.max(0, Math.min(y1End, y2End) - Math.max(y1Start, y2Start))
  
  const overlapArea = xOverlap * yOverlap
  const cardArea = CARD_WIDTH * CARD_HEIGHT
  
  return overlapArea > cardArea * overlapThreshold
}

export function checkMatch(slotItems: { emoji: string; id: number }[]): {
  matched: number[]
  hasMatch: boolean
} {
  const emojiCounts: Map<string, number[]> = new Map()
  
  slotItems.forEach(item => {
    if (!emojiCounts.has(item.emoji)) {
      emojiCounts.set(item.emoji, [])
    }
    emojiCounts.get(item.emoji)!.push(item.id)
  })
  
  for (const [, ids] of emojiCounts) {
    if (ids.length >= 3) {
      return { matched: ids.slice(0, 3), hasMatch: true }
    }
  }
  
  return { matched: [], hasMatch: false }
}

export function checkWin(cards: Card[]): boolean {
  return cards.every(card => card.isRemoved)
}

export function checkGameOver(slotItems: { emoji: string }[]): boolean {
  return slotItems.length >= 7
}
