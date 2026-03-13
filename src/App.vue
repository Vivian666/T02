<template>
  <div class="game-container">
    <header class="game-header">
      <h1>🐮 牛了个牛 🐮</h1>
      <div class="game-info">
        <span>剩余卡片: {{ remainingCards }}</span>
        <span>得分: {{ score }}</span>
      </div>
      <button class="restart-btn" @click="restartGame">重新开始</button>
    </header>

    <main class="game-main">
      <div class="game-board" :class="{ 'game-over': gameStatus !== 'playing' }">
        <div
          v-for="card in sortedCards"
          :key="card.id"
          class="card"
          :class="{
            'blocked': card.isBlocked,
            'clickable': !card.isBlocked && !card.isInSlot,
            'in-slot': card.isInSlot
          }"
          :style="getCardStyle(card)"
          @click="handleCardClick(card)"
        >
          <span class="card-emoji">{{ card.emoji }}</span>
        </div>
      </div>
    </main>

    <footer class="game-footer">
      <div class="slot-container">
        <div class="slot-label">槽位 ({{ slot.length }}/{{ SLOT_CAPACITY }})</div>
        <div class="slot">
          <div
            v-for="(card, index) in slot"
            :key="card.id"
            class="slot-card"
            :style="{ left: `${index * 12 + 2}%` }"
          >
            <span class="card-emoji">{{ card.emoji }}</span>
          </div>
        </div>
      </div>
    </footer>

    <div v-if="gameStatus === 'won'" class="modal victory">
      <div class="modal-content">
        <h2>🎉 恭喜通关! 🎉</h2>
        <p>你成功消除了所有卡片!</p>
        <button @click="restartGame">再玩一次</button>
      </div>
    </div>

    <div v-if="gameStatus === 'lost'" class="modal defeat">
      <div class="modal-content">
        <h2>😢 游戏结束 😢</h2>
        <p>槽位已满，无法继续消除!</p>
        <button @click="restartGame">再试一次</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Card } from './types'
import { SLOT_CAPACITY } from './types'
import {
  generateCards,
  updateBlockedStatus,
  checkMatch,
  removeMatchedCards,
  checkGameStatus,
  canClickCard
} from './gameLogic'

const cards = ref<Card[]>([])
const slot = ref<Card[]>([])
const gameStatus = ref<'playing' | 'won' | 'lost'>('playing')
const score = ref(0)

const sortedCards = computed(() => {
  return [...cards.value].sort((a, b) => a.zIndex - b.zIndex)
})

const remainingCards = computed(() => {
  return cards.value.filter(c => !c.isInSlot).length
})

function getCardStyle(card: Card) {
  if (card.isInSlot) {
    return {
      display: 'none'
    }
  }
  
  return {
    left: `${card.x}%`,
    top: `${card.y}%`,
    zIndex: card.zIndex,
    transform: `translate(-50%, -50%) scale(${1 + card.layer * 0.05})`,
    opacity: card.isBlocked ? 0.6 : 1,
  }
}

function handleCardClick(card: Card) {
  if (gameStatus.value !== 'playing') return
  if (!canClickCard(card)) return
  if (slot.value.length >= SLOT_CAPACITY) return

  card.isInSlot = true
  slot.value.push(card)
  
  updateBlockedStatus(cards.value)
  
  const matchType = checkMatch(slot.value)
  if (matchType !== null) {
    setTimeout(() => {
      slot.value = removeMatchedCards(slot.value, matchType)
      score.value += 100
      
      cards.value = cards.value.filter(c => {
        const matchedCard = slot.value.find(sc => sc.id === c.id)
        if (matchedCard) return true
        return !c.isInSlot || slot.value.some(sc => sc.id === c.id)
      })
      
      updateBlockedStatus(cards.value)
      checkGameEnd()
    }, 300)
  }
  
  checkGameEnd()
}

function checkGameEnd() {
  gameStatus.value = checkGameStatus(cards.value, slot.value)
}

function restartGame() {
  cards.value = generateCards()
  slot.value = []
  gameStatus.value = 'playing'
  score.value = 0
}

onMounted(() => {
  restartGame()
})
</script>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: 'Microsoft YaHei', sans-serif;
  overflow: hidden;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: white;
}

.game-header h1 {
  margin: 0;
  font-size: 1.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.game-info {
  display: flex;
  gap: 2rem;
  font-size: 1rem;
}

.restart-btn {
  padding: 0.5rem 1.5rem;
  background: #ff6b6b;
  color: white;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.restart-btn:hover {
  background: #ff5252;
  transform: scale(1.05);
}

.game-main {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
}

.game-board {
  position: relative;
  width: 100%;
  max-width: 600px;
  height: 500px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  backdrop-filter: blur(5px);
}

.game-board.game-over {
  opacity: 0.7;
}

.card {
  position: absolute;
  width: 60px;
  height: 70px;
  background: linear-gradient(145deg, #ffffff, #f0f0f0);
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  border: 2px solid #e0e0e0;
}

.card.clickable {
  cursor: pointer;
}

.card.clickable:hover {
  transform: translate(-50%, -50%) scale(1.1) !important;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  z-index: 1000 !important;
}

.card.blocked {
  cursor: not-allowed;
  filter: grayscale(0.3);
}

.card-emoji {
  font-size: 2rem;
  user-select: none;
}

.game-footer {
  padding: 1rem 2rem 2rem;
}

.slot-container {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 15px;
  padding: 1rem;
  backdrop-filter: blur(10px);
}

.slot-label {
  color: white;
  text-align: center;
  margin-bottom: 0.5rem;
  font-size: 1rem;
}

.slot {
  position: relative;
  height: 80px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  display: flex;
  align-items: center;
  padding: 0 1rem;
}

.slot-card {
  position: absolute;
  width: 50px;
  height: 60px;
  background: linear-gradient(145deg, #ffffff, #f0f0f0);
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  border: 2px solid #e0e0e0;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  padding: 3rem;
  border-radius: 20px;
  text-align: center;
  animation: scaleIn 0.3s ease;
  min-width: 300px;
}

@keyframes scaleIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.modal h2 {
  margin: 0 0 1rem 0;
  font-size: 2rem;
}

.modal.victory h2 {
  color: #4caf50;
}

.modal.defeat h2 {
  color: #f44336;
}

.modal p {
  margin: 0 0 2rem 0;
  color: #666;
  font-size: 1.1rem;
}

.modal button {
  padding: 1rem 2rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1.1rem;
  transition: all 0.3s ease;
}

.modal button:hover {
  background: #5a6fd6;
  transform: scale(1.05);
}

@media (max-width: 768px) {
  .game-header {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }
  
  .game-header h1 {
    font-size: 1.2rem;
  }
  
  .card {
    width: 50px;
    height: 60px;
  }
  
  .card-emoji {
    font-size: 1.5rem;
  }
  
  .slot-card {
    width: 40px;
    height: 50px;
  }
}
</style>
