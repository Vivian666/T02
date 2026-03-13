<template>
  <div class="game-container">
    <div class="header">
      <h1>🐂 牛了个牛 🐂</h1>
      <div class="stats">
        <span>剩余: {{ remainingCards }} 张</span>
      </div>
    </div>

    <div class="game-area" ref="gameAreaRef">
      <Card
        v-for="card in activeCards"
        :key="card.id"
        :card="card"
        @click="handleCardClick"
      />
    </div>

    <SlotArea :slot-items="displaySlotItems" />

    <div v-if="gameStatus !== 'playing'" class="game-overlay">
      <div class="game-result">
        <h2>{{ gameStatus === 'won' ? '🎉 恭喜过关！' : '😢 游戏结束' }}</h2>
        <button @click="restartGame" class="restart-btn">
          再来一局
        </button>
      </div>
    </div>

    <button @click="restartGame" class="restart-btn-bottom">
      重新开始
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Card from './Card.vue'
import SlotArea from './SlotArea.vue'
import { Card as CardType, SlotItem, SLOT_CAPACITY, MATCH_COUNT } from '../types/game'
import {
  generateCards,
  updateBlockedStatus,
  checkMatch,
  checkWin
} from '../utils/gameLogic'

const cards = ref<CardType[]>([])
const slotItems = ref<SlotItem[]>([])
const gameStatus = ref<'playing' | 'won' | 'lost'>('playing')
let slotIdCounter = 0

const activeCards = computed(() => 
  cards.value.filter(c => !c.isRemoved)
)

const remainingCards = computed(() => 
  cards.value.filter(c => !c.isRemoved && !c.isInSlot).length
)

const displaySlotItems = computed(() => {
  const result: (SlotItem | null)[] = Array(7).fill(null)
  slotItems.value.forEach((item, index) => {
    if (index < 7) {
      result[index] = item
    }
  })
  return result
})

function initGame() {
  cards.value = generateCards(5, 15)
  slotItems.value = []
  gameStatus.value = 'playing'
}

function handleCardClick(card: CardType) {
  if (gameStatus.value !== 'playing') return
  if (card.isBlocked || card.isRemoved || card.isInSlot) return
  if (slotItems.value.length >= SLOT_CAPACITY) return

  card.isInSlot = true
  
  slotItems.value.push({
    id: slotIdCounter++,
    emoji: card.emoji,
    originalCardId: card.id
  })

  updateBlockedStatus(cards.value)
  
  setTimeout(() => {
    checkAndRemoveMatches()
  }, 100)
}

function checkAndRemoveMatches() {
  const { matched, hasMatch } = checkMatch(
    slotItems.value.map(item => ({ emoji: item.emoji, id: item.id }))
  )

  if (hasMatch && matched.length >= MATCH_COUNT) {
    const matchedIds = new Set(matched)
    
    const matchedItems = slotItems.value.filter(item => matchedIds.has(item.id))
    
    matchedItems.forEach(item => {
      const card = cards.value.find(c => c.id === item.originalCardId)
      if (card) {
        card.isRemoved = true
      }
    })
    
    slotItems.value = slotItems.value.filter(item => !matchedIds.has(item.id))
    
    updateBlockedStatus(cards.value)
    
    if (checkWin(cards.value)) {
      gameStatus.value = 'won'
    }
  }

  if (slotItems.value.length >= SLOT_CAPACITY && gameStatus.value === 'playing') {
    const { hasMatch: stillHasMatch } = checkMatch(
      slotItems.value.map(item => ({ emoji: item.emoji, id: item.id }))
    )
    if (!stillHasMatch) {
      gameStatus.value = 'lost'
    }
  }
}

function restartGame() {
  initGame()
}

watch(gameStatus, (newStatus) => {
  if (newStatus === 'won') {
    console.log('恭喜过关！')
  } else if (newStatus === 'lost') {
    console.log('游戏结束')
  }
})

initGame()
</script>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.header {
  text-align: center;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.header h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 8px;
}

.stats {
  font-size: 16px;
  color: #666;
}

.game-area {
  position: relative;
  width: 100%;
  height: 380px;
  background: linear-gradient(180deg, #e8f5e9 0%, #c8e6c9 100%);
  border-radius: 15px;
  overflow: hidden;
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.1);
}

.game-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.game-result {
  background: white;
  padding: 40px 60px;
  border-radius: 20px;
  text-align: center;
  animation: bounce-in 0.5s ease-out;
}

.game-result h2 {
  font-size: 32px;
  margin-bottom: 20px;
}

.restart-btn {
  padding: 12px 30px;
  font-size: 18px;
  background: linear-gradient(145deg, #4caf50, #45a049);
  color: white;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.4);
}

.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.5);
}

.restart-btn-bottom {
  padding: 10px 25px;
  font-size: 16px;
  background: linear-gradient(145deg, #2196f3, #1976d2);
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  align-self: center;
}

.restart-btn-bottom:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(33, 150, 243, 0.4);
}

@keyframes bounce-in {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
