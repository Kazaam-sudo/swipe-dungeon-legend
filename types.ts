export interface PlayerStats {
  hp: number;
  maxHp: number;
  gold: number;
  xp: number;
  strength: number; // Increases damage or resource gain slightly
  inventory: GameItem[];
}

export type ItemType = 'passive' | 'consumable';

export interface GameItem {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  price: number;
  icon: string;
  // Effect identifier to handle logic in App
  effectId: 'heal_potion' | 'max_hp_amulet' | 'gold_boost' | 'skip_card' | 'xp_boost'; 
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export interface ChoiceEffect {
  hp?: number;
  gold?: number;
  xp?: number;
}

export interface CardChoice {
  text: string;
  effect: ChoiceEffect;
}

export interface GameCardData {
  id: string;
  title: string;
  description: string;
  imageKeyword: string; // Used for picsum
  left: CardChoice;
  right: CardChoice;
  isBoss?: boolean;
}

export enum GamePhase {
  MENU,
  LOADING_LEVEL,
  PLAYING,
  SHOP,
  GAME_OVER,
  VICTORY,
  API_KEY_ERROR
}

export interface LevelConfig {
  name: string;
  cardCount: number;
  difficulty: number;
  theme: string;
}