import { GameCardData, LevelConfig, PlayerStats, GameItem, Achievement } from "./types";

export const INITIAL_PLAYER_STATS: PlayerStats = {
  hp: 100,
  maxHp: 100,
  gold: 0,
  xp: 0,
  strength: 1,
  inventory: []
};

export const LEVELS: LevelConfig[] = [
  { name: "Мрачный Лес", cardCount: 10, difficulty: 1, theme: "dark forest, spooky trees, wolves" },
  { name: "Глубокая Пещера", cardCount: 15, difficulty: 2, theme: "cave, dungeon, crystals, spiders" },
  { name: "Заброшенный Замок", cardCount: 20, difficulty: 3, theme: "castle, knights, ghosts, throne room" },
];

export const ACHIEVEMENTS_LIST: Achievement[] = [
  { id: 'first_boss', title: 'Убийца Гигантов', description: 'Победить первого босса', icon: '🏆', unlocked: false },
  { id: 'flawless_forest', title: 'Призрак Леса', description: 'Пройти уровень "Мрачный Лес" без потери HP', icon: '🥷', unlocked: false },
  { id: 'hoarder', title: 'Магнат', description: 'Собрать 100 золота за одно прохождение', icon: '💰', unlocked: false },
  { id: 'stubborn', title: 'Упрямый', description: 'Выбрать 10 раз один и тот же вариант подряд', icon: '🐂', unlocked: false },
  { id: 'clutch_boss', title: 'На волоске', description: 'Победить босса, имея 1 HP (или меньше 5)', icon: '🩸', unlocked: false },
];

export const GAME_ITEMS: GameItem[] = [
  { id: 'potion_small', name: 'Зелье Лечения', description: 'Восстанавливает 30 HP. (Одноразовое)', type: 'consumable', price: 30, icon: '🧪', effectId: 'heal_potion' },
  { id: 'smoke_bomb', name: 'Дымовая Бомба', description: 'Пропустить текущую карту. Не работает на боссах. (Одноразовое)', type: 'consumable', price: 40, icon: '💣', effectId: 'skip_card' },
  { id: 'amulet_life', name: 'Амулет Жизни', description: '+20 к Макс. HP пассивно.', type: 'passive', price: 80, icon: '🧿', effectId: 'max_hp_amulet' },
  { id: 'gold_glove', name: 'Золотая Перчатка', description: '+20% к получаемому золоту.', type: 'passive', price: 70, icon: '🥊', effectId: 'gold_boost' },
  { id: 'lucky_clover', name: 'Клевер Удачи', description: '+20% к получаемому опыту.', type: 'passive', price: 50, icon: '🍀', effectId: 'xp_boost' },
];

export const RANDOM_EVENTS: GameCardData[] = [
  {
    id: "evt_chest",
    title: "Случайная Находка",
    description: "Вы споткнулись о старый сундук, присыпанный землей.",
    imageKeyword: "treasure chest",
    left: { text: "Открыть", effect: { gold: 25, hp: -5 } }, // Trap chance
    right: { text: "Пройти мимо", effect: { xp: 5 } },
  },
  {
    id: "evt_trap",
    title: "Ловушка!",
    description: "Внезапно сработал скрытый механизм.",
    imageKeyword: "trap spikes",
    left: { text: "Уклониться", effect: { hp: -10, xp: 10 } },
    right: { text: "Блокировать", effect: { hp: -15 } },
  },
  {
    id: "evt_merchant",
    title: "Бродячий Торговец",
    description: "Странный тип предлагает купить у него 'воздух'.",
    imageKeyword: "merchant hood",
    left: { text: "Купить (-15 зол.)", effect: { gold: -15, hp: 15 } }, // Actually heals
    right: { text: "Ограбить", effect: { hp: -20, gold: 30 } },
  },
  {
    id: "evt_spring",
    title: "Целебный Источник",
    description: "Вода в этом ручье светится голубым.",
    imageKeyword: "magic spring water",
    left: { text: "Пить", effect: { hp: 15 } },
    right: { text: "Набрать с собой", effect: { gold: 10 } }, // Sell water later (abstracted as gold)
  },
];

export const FALLBACK_LEVEL_CARDS: GameCardData[] = [
  {
    id: "f1",
    title: "Заблудившийся Путник",
    description: "Вы встречаете странника, который просит еды. Он выглядит подозрительно.",
    imageKeyword: "wanderer",
    left: { text: "Поделиться едой", effect: { hp: -5, xp: 10 } },
    right: { text: "Проигнорировать", effect: { gold: 5 } }, // Found some coin dropped
  },
  {
    id: "f2",
    title: "Волчья Стая",
    description: "Стая волков преграждает путь. Они рычат.",
    imageKeyword: "wolves",
    left: { text: "Атаковать!", effect: { hp: -20, xp: 30, gold: 10 } },
    right: { text: "Убежать", effect: { hp: -5 } }, // Scratched while running
  },
  {
    id: "f3",
    title: "Таинственный Алтарь",
    description: "Старый алтарь светится мягким светом.",
    imageKeyword: "shrine",
    left: { text: "Помолиться", effect: { hp: 20, gold: -10 } },
    right: { text: "Осквернить", effect: { gold: 30, hp: -10 } }, // Cursed gold
  },
  {
    id: "f_boss",
    title: "Лесной Страж",
    description: "Огромный энт поднимается из земли. БОСС УРОВНЯ!",
    imageKeyword: "ent monster",
    isBoss: true,
    left: { text: "Сжечь его!", effect: { hp: -40, xp: 100, gold: 50 } },
    right: { text: "Попытаться обойти", effect: { hp: -30, xp: 50 } },
  },
];