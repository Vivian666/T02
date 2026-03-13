import type { Card } from './types'
import { CARD_TYPES, SLOT_CAPACITY, MATCH_COUNT } from './types'

export function generateCards(): Card[] {
  const cards: Card[] = []
  const layers = 6
  const cardsPerLayer = [12, 16, 20, 16, 12, 8]
  let idCounter = 0

  for (let layer = 0; layer < layers; layer++) {
    const count = cardsPerLayer[layer]
    const positions = generateLayerPositions(layer, count)
    
    for (let i = 0; i < count; i++) {
      const typeIndex = Math.floor(Math.random() * CARD_TYPES.length)
      cards.push({
        id: `card-${idCounter++}`,
        type: CARD_TYPES[typeIndex].type,
        emoji: CARD_TYPES[typeIndex].emoji,
        x: positions[i].x,
        y: positions[i].y,
        zIndex: layer * 100 + i,
        layer,
        isBlocked: false,
        isInSlot: false,
      })
    }
  }

  updateBlockedStatus(cards)
  return cards
}

function generateLayerPositions(layer: number, count: number): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = []
  const centerX = 50
  const centerY = 40
  const spreadX = 60 - layer * 8
  const spreadY = 40 - layer * 5

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const radiusVariation = 0.7 + Math.random() * 0.6
    const x = centerX + Math.cos(angle) * spreadX * radiusVariation
    const y = centerY + Math.sin(angle) * spreadY * radiusVariation
    positions.push({ x, y })
  }

  return positions
}

export function updateBlockedStatus(cards: Card[]): void {
  const sortedCards = [...cards].sort((a, b) => b.zIndex - a.zIndex)
  
  for (const card of cards) {
    if (card.isInSlot) {
      card.isBlocked = false
      continue
    }

    card.isBlocked = false
    const higherCards = sortedCards.filter(c => c.zIndex > card.zIndex && !c.isInSlot)
    
    for (const higherCard of higherCards) {
      if (isOverlapping(card, higherCard)) {
        card.isBlocked = true
        break
      }
    }
  }
}

function isOverlapping(card1: Card, card2: Card): boolean {
  const cardSize = 8
  const dx = Math.abs(card1.x - card2.x)
  const dy = Math.abs(card1.y - card2.y)
  return dx < cardSize && dy < cardSize * 1.2
}

export function checkMatch(slot: Card[]): number | null {
  const typeCount: Map<number, number> = new Map()
  
  for (const card of slot) {
    const count = typeCount.get(card.type) || 0
    typeCount.set(card.type, count + 1)
  }

  for (const [type, count] of typeCount.entries()) {
    if (count >= MATCH_COUNT) {
      return type
    }
  }

  return null
}

export function removeMatchedCards(slot: Card[], type: number): Card[] {
  let removedCount = 0
  return slot.filter(card => {
    if (card.type === type && removedCount < MATCH_COUNT) {
      removedCount++
      return false
    }
    return true
  })
}

export function checkGameStatus(cards: Card[], slot: Card[]): 'playing' | 'won' | 'lost' {
  const remainingCards = cards.filter(c => !c.isInSlot)
  
  if (remainingCards.length === 0) {
    return 'won'
  }
  
  if (slot.length >= SLOT_CAPACITY) {
    const matchType = checkMatch(slot)
    if (matchType === null) {
      return 'lost'
    }
  }
  
  return 'playing'
}

export function canClickCard(card: Card): boolean {
  return !card.isBlocked && !card.isInSlot
}
