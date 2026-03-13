<template>
  <div
    class="card"
    :class="{
      blocked: card.isBlocked,
      removed: card.isRemoved,
      'in-slot': card.isInSlot
    }"
    :style="cardStyle"
    @click="handleClick"
  >
    <span class="emoji">{{ card.emoji }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Card, CARD_WIDTH, CARD_HEIGHT } from '../types/game'

const props = defineProps<{
  card: Card
}>()

const emit = defineEmits<{
  (e: 'click', card: Card): void
}>()

const cardStyle = computed(() => ({
  width: `${CARD_WIDTH}px`,
  height: `${CARD_HEIGHT}px`,
  left: `${props.card.x}px`,
  top: `${props.card.y}px`,
  zIndex: props.card.layer * 10 + (props.card.isInSlot ? 1000 : 0),
  transform: props.card.isInSlot ? 'scale(0.9)' : 'scale(1)'
}))

function handleClick() {
  if (!props.card.isBlocked && !props.card.isRemoved && !props.card.isInSlot) {
    emit('click', props.card)
  }
}
</script>

<style scoped>
.card {
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(145deg, #ffffff, #f0f0f0);
  border-radius: 10px;
  box-shadow: 
    0 4px 8px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.3s ease;
  user-select: none;
}

.card:hover:not(.blocked):not(.removed):not(.in-slot) {
  transform: scale(1.05);
  box-shadow: 
    0 6px 12px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.card.blocked {
  background: linear-gradient(145deg, #cccccc, #aaaaaa);
  cursor: not-allowed;
  filter: brightness(0.7);
}

.card.blocked .emoji {
  opacity: 0.5;
}

.card.removed {
  opacity: 0;
  pointer-events: none;
  transform: scale(0);
}

.card.in-slot {
  position: relative;
  left: 0 !important;
  top: 0 !important;
}

.emoji {
  font-size: 32px;
  line-height: 1;
}
</style>
