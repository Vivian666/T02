import type { Card, GameStatus } from './types'

const COW_EMOJIS = ['🐮', '🐄', '🐂', '🐃', '🐷', '🐑']

const CARD_WIDTH = 60
const CARD_HEIGHT = 80
const SLOT_SIZE = 7
const MATCH_COUNT = 3

export function generateCards(level: number = 1): Card[] {
  const cards: Card[] = []
  const layers = Math.min(3 + Math.floor(level / 2), 6)
  const cardsPerLayer = 12 + level * 2
  
  const totalCards = layers * cardsPerLayer
  const typeCount = Math.min(3 + level, 6)
  const types = COW_EMOJIS.slice(0, typeCount)
  
  const cardTypes: string[] = []
  const cardsPerType = Math.floor(totalCards / MATCH_COUNT)
  for (let i = 0; i < cardsPerType; i++) {
    for (const type of types) {
      if (cardTypes.length < totalCards) {
        cardTypes.push(type)
      }
    }
  }
  
  while (cardTypes.length < totalCards) {
    cardTypes.push(types[Math.floor(Math.random() * types.length)])
  }
  
  for (let i = cardTypes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardTypes[i], cardTypes[j]] = [cardTypes[j], cardTypes[i]]
  }
  
  let cardIndex = 0
  for (let layer = 0; layer < layers; layer++) {
    const cardsInLayer = cardsPerLayer
    const gridSize = Math.ceil(Math.sqrt(cardsInLayer))
    const spacingX = CARD_WIDTH * 0.6
    const spacingY = CARD_HEIGHT * 0.6
    const offsetX = (gridSize * spacingX) / 2
    const offsetY = (gridSize * spacingY) / 2
    
    const layerOffsetX = layer * 3
    const layerOffsetY = layer * 3
    
    for (let i = 0; i < cardsInLayer; i++) {
      if (cardIndex >= cardTypes.length) break
      
      const row = Math.floor(i / gridSize)
      const col = i % gridSize
      
      const randomOffsetX = (Math.random() - 0.5) * CARD_WIDTH * 0.3
      const randomOffsetY = (Math.random() - 0.5) * CARD_HEIGHT * 0.3
      
      const x = col * spacingX - offsetX + randomOffsetX + layerOffsetX
      const y = row * spacingY - offsetY + randomOffsetY + layerOffsetY
      
      cards.push({
        id: `card-${layer}-${i}`,
        type: cardTypes[cardIndex],
        emoji: cardTypes[cardIndex],
        x,
        y,
        layer,
        isSelected: false,
        isBlocked: false,
        inSlot: false
      })
      
      cardIndex++
    }
  }
  
  return cards
}

export function checkBlockedStatus(cards: Card[]): Card[] {
  return cards.map(card => {
    if (card.inSlot) return { ...card, isBlocked: false }
    
    const isBlocked = cards.some(other => 
      !other.inSlot && 
      other.layer > card.layer && 
      Math.abs(other.x - card.x) < CARD_WIDTH * 0.8 && 
      Math.abs(other.y - card.y) < CARD_HEIGHT * 0.8
    )
    
    return { ...card, isBlocked }
  })
}

export function addToSlot(card: Card, slot: Card[]): { newSlot: Card[], newCard: Card } | null {
  if (slot.length >= SLOT_SIZE) return null
  
  const newCard = { ...card, inSlot: true, slotIndex: slot.length }
  const newSlot = [...slot, newCard]
  
  return { newSlot, newCard }
}

export function checkAndRemoveMatches(slot: Card[]): { newSlot: Card[], removedCount: number, removedIds: string[] } {
  const typeCounts: Record<string, number> = {}
  slot.forEach(card => {
    typeCounts[card.type] = (typeCounts[card.type] || 0) + 1
  })
  
  const typesToRemove = Object.entries(typeCounts)
    .filter(([_, count]) => count >= MATCH_COUNT)
    .map(([type]) => type)
  
  if (typesToRemove.length === 0) {
    return { newSlot: slot, removedCount: 0, removedIds: [] }
  }
  
  const keptPerType: Record<string, number> = {}
  const removedIds: string[] = []
  const newSlot = slot.filter(card => {
    if (typesToRemove.includes(card.type)) {
      keptPerType[card.type] = (keptPerType[card.type] || 0) + 1
      if (keptPerType[card.type] <= MATCH_COUNT) {
        removedIds.push(card.id)
        return false
      }
    }
    return true
  })
  
  const removedCount = slot.length - newSlot.length
  
  const updatedSlot = newSlot.map((card, index) => ({
    ...card,
    slotIndex: index
  }))
  
  return { newSlot: updatedSlot, removedCount, removedIds }
}

export function checkGameStatus(cards: Card[], slot: Card[]): GameStatus {
  if (cards.length === 0) return 'won'
  
  if (slot.length >= SLOT_SIZE) {
    const { newSlot } = checkAndRemoveMatches(slot)
    if (newSlot.length >= SLOT_SIZE) {
      return 'lost'
    }
  }
  
  return 'playing'
}

export { CARD_WIDTH, CARD_HEIGHT, SLOT_SIZE, MATCH_COUNT }
