<template>
  <div class="slot-area">
    <div class="slot-container">
      <div
        v-for="i in 7"
        :key="i"
        class="slot"
        :class="{ filled: slotItems[i - 1] }"
      >
        <transition name="pop">
          <div v-if="slotItems[i - 1]" class="slot-card">
            <span class="emoji">{{ slotItems[i - 1]?.emoji }}</span>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SlotItem } from '../types/game'

defineProps<{
  slotItems: (SlotItem | null)[]
}>()
</script>

<style scoped>
.slot-area {
  width: 100%;
  padding: 15px;
  background: linear-gradient(180deg, #2c1810 0%, #1a0f0a 100%);
  border-radius: 15px;
  box-shadow: 
    0 -4px 20px rgba(0, 0, 0, 0.3),
    inset 0 2px 10px rgba(255, 255, 255, 0.1);
}

.slot-container {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.slot {
  width: 50px;
  height: 60px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 8px;
  border: 2px dashed rgba(255, 255, 255, 0.2);
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s ease;
}

.slot.filled {
  border: 2px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
}

.slot-card {
  width: 44px;
  height: 54px;
  background: linear-gradient(145deg, #ffffff, #f0f0f0);
  border-radius: 6px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.emoji {
  font-size: 28px;
}

.pop-enter-active {
  animation: pop-in 0.3s ease-out;
}

.pop-leave-active {
  animation: pop-out 0.3s ease-in;
}

@keyframes pop-in {
  0% {
    transform: scale(0) rotate(-10deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2) rotate(5deg);
  }
  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}

@keyframes pop-out {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(0) rotate(10deg);
    opacity: 0;
  }
}
</style>
