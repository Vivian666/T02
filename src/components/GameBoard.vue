<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import type { Card, GameStatus } from '../types'
import { 
  generateCards, 
  checkBlockedStatus, 
  checkAndRemoveMatches,
  checkGameStatus,
  SLOT_SIZE
} from '../gameLogic'
import CardComponent from './CardComponent.vue'

const cards = ref<Card[]>([])
const slot = ref<Card[]>([])
const gameStatus = ref<GameStatus>('playing')
const isProcessing = ref(false)

const allCards = computed(() => [...cards.value, ...slot.value])

function initGame() {
  let newCards = generateCards(2)
  newCards = checkBlockedStatus(newCards)
  cards.value = newCards
  slot.value = []
  gameStatus.value = 'playing'
}

async function handleCardClick(card: Card) {
  if (isProcessing.value || card.isBlocked || card.inSlot || gameStatus.value !== 'playing') return
  
  isProcessing.value = true
  
  if (slot.value.length >= SLOT_SIZE) {
    isProcessing.value = false
    return
  }
  
  const cardIndex = cards.value.findIndex(c => c.id === card.id)
  if (cardIndex === -1) {
    isProcessing.value = false
    return
  }
  
  const updatedCard = { ...cards.value[cardIndex], inSlot: true, slotIndex: slot.value.length }
  
  cards.value.splice(cardIndex, 1)
  slot.value.push(updatedCard)
  
  await nextTick()
  
  setTimeout(() => {
    processSlot()
  }, 300)
}

function processSlot() {
  const { newSlot, removedCount } = checkAndRemoveMatches(slot.value)
  
  if (removedCount > 0) {
    slot.value = newSlot
  }
  
  cards.value = checkBlockedStatus(cards.value)
  
  const newStatus = checkGameStatus(cards.value, slot.value)
  gameStatus.value = newStatus
  
  isProcessing.value = false
}

function restartGame() {
  initGame()
}

onMounted(() => {
  initGame()
})
</script>

<template>
  <div class="game-board">
    <div class="status-bar">
      <span v-if="gameStatus === 'won'" class="status won">恭喜！你赢了！</span>
      <span v-if="gameStatus === 'lost'" class="status lost">游戏结束！</span>
      <button @click="restartGame" class="restart-btn">重新开始</button>
    </div>
    
    <div class="game-container">
      <div class="game-area">
        <div 
          v-for="card in allCards" 
          :key="card.id"
          class="card-wrapper"
        >
          <CardComponent 
            :card="card" 
            @click="handleCardClick(card)"
          />
        </div>
      </div>
      
      <div class="slot-area">
        <div class="slot-grid">
          <div 
            v-for="i in SLOT_SIZE" 
            :key="`slot-${i}`"
            class="slot-cell"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-board {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  max-width: 800px;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  margin-bottom: 10px;
}

.status {
  font-size: 1.5rem;
  font-weight: bold;
}

.status.won {
  color: #27ae60;
}

.status.lost {
  color: #e74c3c;
}

.restart-btn {
  padding: 8px 16px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.restart-btn:hover {
  background-color: #2980b9;
}

.game-container {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.game-area {
  position: relative;
  flex: 1;
  min-height: 400px;
  background-color: #ecf0f1;
  border-radius: 8px;
  margin-bottom: 20px;
  overflow: hidden;
}

.card-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.slot-area {
  height: 120px;
  background-color: #bdc3c7;
  border-radius: 8px;
  padding: 10px;
  position: relative;
}

.slot-grid {
  display: flex;
  gap: 10px;
  height: 100%;
  justify-content: center;
  align-items: center;
}

.slot-cell {
  width: 60px;
  height: 80px;
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  border: 2px dashed #95a5a6;
}
</style>
