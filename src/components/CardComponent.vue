<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '../types'
import { CARD_WIDTH, CARD_HEIGHT, SLOT_SIZE } from '../gameLogic'

const props = defineProps<{
  card: Card;
}>()

const emit = defineEmits<{
  click: [];
}>()

const cardStyle = computed(() => {
  const baseStyle: Record<string, string> = {
    width: `${CARD_WIDTH}px`,
    height: `${CARD_HEIGHT}px`,
    zIndex: props.card.inSlot ? '2000' : `${100 + props.card.layer}`,
    transition: 'all 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)',
    position: 'absolute',
    top: '50%',
    left: '50%',
  }
  
  if (props.card.inSlot && props.card.slotIndex !== undefined) {
    const slotWidth = 70 * SLOT_SIZE + 10 * (SLOT_SIZE - 1)
    const slotX = -slotWidth / 2 + props.card.slotIndex * 70
    baseStyle.transform = `translate(calc(-50% + ${slotX}px), 200px)`
    baseStyle.zIndex = '2000'
  } else {
    baseStyle.transform = `translate(calc(-50% + ${props.card.x}px), calc(-50% + ${props.card.y}px))`
  }
  
  return baseStyle
})

const handleClick = () => {
  if (!props.card.isBlocked && !props.card.inSlot) {
    emit('click')
  }
}
</script>

<template>
  <div 
    class="card" 
    :class="{
      'blocked': card.isBlocked && !card.inSlot,
      'in-slot': card.inSlot,
      'clickable': !card.isBlocked && !card.inSlot
    }"
    :style="cardStyle"
    @click="handleClick"
  >
    <div class="card-content">
      {{ card.emoji }}
    </div>
  </div>
</template>

<style scoped>
.card {
  background-color: white;
  border-radius: 8px;
  border: 3px solid #3498db;
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.card.clickable {
  cursor: pointer;
}

.card.clickable:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 12px rgba(0,0,0,0.15);
}

.card.blocked {
  border-color: #bdc3c7;
  opacity: 0.7;
}

.card.in-slot {
  position: relative;
  border-color: #2ecc71;
}

.card-content {
  font-size: 3rem;
}
</style>
