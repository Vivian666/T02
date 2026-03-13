export interface Card {
  id: string;
  type: string;
  emoji: string;
  x: number;
  y: number;
  layer: number;
  isSelected: boolean;
  isBlocked: boolean;
  inSlot: boolean;
  slotIndex?: number;
}

export type GameStatus = 'playing' | 'won' | 'lost';
