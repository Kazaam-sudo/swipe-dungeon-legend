import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GamePhase, GameCardData, PlayerStats, GameItem, Achievement } from './types';
import { INITIAL_PLAYER_STATS, LEVELS, ACHIEVEMENTS_LIST, RANDOM_EVENTS } from './constants';
import GameCard from './components/GameCard';
import StatsBar from './components/StatsBar';
import Shop from './components/Shop';
import Inventory from './components/Inventory';
import AchievementsModal from './components/AchievementsModal';
import { generateLevelData } from './services/geminiService';

const App: React.FC = () => {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.MENU);
  const [stats, setStats] = useState<PlayerStats>(INITIAL_PLAYER_STATS);
  const [levelIndex, setLevelIndex] = useState(0);
  const [cards, setCards] = useState<GameCardData[]>([]);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  
  // New State for features
  const [achievements, setAchievements] = useState<Achievement[]>(ACHIEVEMENTS_LIST);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  
  // Tracking for achievements
  const swipeHistory = useRef<string[]>([]);
  const damageTakenLevel = useRef<number>(0);
  const goldCollectedRun = useRef<number>(0);

  // Load Achievements from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('swipe_dungeon_achievements');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // Merge saved state with constant list to support new achievements in updates
            setAchievements(prev => prev.map(a => {
                const found = parsed.find((p: Achievement) => p.id === a.id);
                return found ? { ...a, unlocked: found.unlocked } : a;
            }));
        } catch (e) { console.error("Failed to load achievements"); }
    }
  }, []);

  // Save Achievements when updated
  useEffect(() => {
    localStorage.setItem('swipe_dungeon_achievements', JSON.stringify(achievements));
  }, [achievements]);

  // Floating feedback texts
  const [feedbacks, setFeedbacks] = useState<{id: number, text: string, type: 'good'|'bad'|'neutral'|'achievement', x: number, y: number}[]>([]);

  const addFeedback = (text: string, type: 'good'|'bad'|'neutral'|'achievement') => {
    const id = Date.now() + Math.random();
    const x = 50 + (Math.random() * 20 - 10); 
    const y = type === 'achievement' ? 20 : 40 + (Math.random() * 10 - 5);
    
    setFeedbacks(prev => [...prev, { id, text, type, x, y }]);
    setTimeout(() => {
      setFeedbacks(prev => prev.filter(f => f.id !== id));
    }, type === 'achievement' ? 3000 : 1500);
  };

  const unlockAchievement = (id: string) => {
    setAchievements(prev => {
        const index = prev.findIndex(a => a.id === id);
        if (index !== -1 && !prev[index].unlocked) {
            const updated = [...prev];
            updated[index] = { ...updated[index], unlocked: true };
            addFeedback(`🏆 Достижение: ${updated[index].title}`, 'achievement');
            return updated;
        }
        return prev;
    });
  };

  const startLevel = useCallback(async (idx: number) => {
    setPhase(GamePhase.LOADING_LEVEL);
    const config = LEVELS[idx];
    if (!config) {
      setPhase(GamePhase.VICTORY); 
      return;
    }
    
    damageTakenLevel.current = 0; // Reset for "Flawless" achievement

    const generatedCards = await generateLevelData(config);
    setCards(generatedCards);
    setCurrentCardIdx(0);
    setPhase(GamePhase.PLAYING);
  }, []);

  const startGame = () => {
    setStats(INITIAL_PLAYER_STATS);
    setLevelIndex(0);
    goldCollectedRun.current = 0;
    swipeHistory.current = [];
    startLevel(0);
  };

  const hasPassive = (effectId: string) => stats.inventory.some(i => i.effectId === effectId);

  const handleUseItem = (item: GameItem) => {
    if (item.effectId === 'heal_potion') {
        const healAmount = 30;
        setStats(prev => ({ ...prev, hp: Math.min(prev.maxHp, prev.hp + healAmount) }));
        addFeedback(`+${healAmount} HP`, 'good');
        
        // Remove item
        setStats(prev => ({
            ...prev,
            inventory: prev.inventory.filter(i => i !== item) // Removes one instance if reference logic holds, but best to use ID/Index if stackable
        }));
        // Since GameItem is object ref from constants, filter(i !== item) works for single instance in array
        // However, if we buy multiple potions, we might need index removal.
        // Let's refine removal:
        const index = stats.inventory.indexOf(item);
        if (index > -1) {
             const newInv = [...stats.inventory];
             newInv.splice(index, 1);
             setStats(prev => ({ ...prev, inventory: newInv }));
        }

    } else if (item.effectId === 'skip_card') {
        const currentCard = cards[currentCardIdx];
        if (currentCard.isBoss) {
            addFeedback("Нельзя пропустить Босса!", 'bad');
            return;
        }
        
        addFeedback("Дымовая бомба!", 'neutral');
        // Remove item
        const index = stats.inventory.indexOf(item);
        if (index > -1) {
             const newInv = [...stats.inventory];
             newInv.splice(index, 1);
             setStats(prev => ({ ...prev, inventory: newInv }));
        }
        // Skip logic
        setIsInventoryOpen(false);
        setTimeout(() => proceedToNextCard(), 300);
    }
  };

  const proceedToNextCard = () => {
     // Check Level Complete
     const nextIdx = currentCardIdx + 1;
     if (nextIdx >= cards.length) {
       // Check achievements before level end
       if (levelIndex === 0 && damageTakenLevel.current === 0) unlockAchievement('flawless_forest');
       if (levelIndex === 0) unlockAchievement('first_boss');
       
       setTimeout(() => setPhase(GamePhase.SHOP), 500);
     } else {
       // Random Event Logic (15% chance), ensure not inserting right before boss if boss is next?
       // Let's insert random event if random check passes AND next card isn't the boss/last card
       const nextCardIsBoss = cards[nextIdx]?.isBoss;
       const shouldTriggerEvent = Math.random() < 0.15 && !nextCardIsBoss;

       if (shouldTriggerEvent) {
         const randomEvent = { ...RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)], id: `evt_${Date.now()}` };
         // Inject event card
         const newCards = [...cards];
         newCards.splice(nextIdx, 0, randomEvent);
         setCards(newCards);
         // Current card index increases to this new card naturally? 
         // No, we are at `currentCardIdx`. Next is `nextIdx`. We inserted at `nextIdx`.
         // So simply setting index to nextIdx works.
       }

       setTimeout(() => setCurrentCardIdx(nextIdx), 200); 
     }
  };

  const handleCardSwipe = (direction: 'left' | 'right') => {
    const currentCard = cards[currentCardIdx];
    const choice = direction === 'left' ? currentCard.left : currentCard.right;
    const effect = choice.effect;

    // --- Achievement Tracking ---
    swipeHistory.current.push(direction);
    if (swipeHistory.current.length >= 10) {
        const last10 = swipeHistory.current.slice(-10);
        if (last10.every(d => d === direction)) unlockAchievement('stubborn');
    }
    // ----------------------------

    // Apply effects
    let hpChange = effect.hp || 0;
    
    // Gold Logic
    let rawGoldChange = effect.gold || 0;
    let goldMultiplier = 1;
    if (rawGoldChange > 0) {
         goldMultiplier += stats.strength * 0.1;
         if (hasPassive('gold_boost')) goldMultiplier += 0.2;
    }
    let goldChange = rawGoldChange !== 0 ? Math.floor(rawGoldChange * goldMultiplier) : 0;
    
    // XP Logic
    let rawXpChange = effect.xp || 0;
    let xpMultiplier = 1;
    if (rawXpChange > 0) {
        xpMultiplier += stats.strength * 0.1;
        if (hasPassive('xp_boost')) xpMultiplier += 0.2;
    }
    let xpChange = Math.floor(rawXpChange * xpMultiplier);

    // Track damage
    if (hpChange < 0) {
        damageTakenLevel.current += Math.abs(hpChange);
    }

    // Visual Feedback
    if (hpChange !== 0) addFeedback(`${hpChange > 0 ? '+' : ''}${hpChange} HP`, hpChange > 0 ? 'good' : 'bad');
    if (goldChange !== 0) addFeedback(`${goldChange > 0 ? '+' : ''}${goldChange} Gold`, goldChange > 0 ? 'good' : 'bad');
    if (xpChange !== 0) addFeedback(`${xpChange > 0 ? '+' : ''}${xpChange} XP`, 'neutral');

    // Stats update
    const newStats = {
      ...stats,
      hp: Math.min(stats.maxHp, stats.hp + hpChange),
      gold: Math.max(0, stats.gold + goldChange),
      xp: stats.xp + xpChange
    };

    // Track Gold Run
    if (goldChange > 0) {
        goldCollectedRun.current += goldChange;
        if (goldCollectedRun.current >= 100) unlockAchievement('hoarder');
    }
    
    // Check Death
    if (newStats.hp <= 0) {
      setStats({ ...newStats, hp: 0 });
      setTimeout(() => setPhase(GamePhase.GAME_OVER), 500);
      return;
    }

    // Boss Kill Logic
    if (currentCard.isBoss && newStats.hp > 0) {
        if (stats.hp <= 5) unlockAchievement('clutch_boss'); // Used old stats to check condition before heal/damage calc applied effectively? 
        // Actually, check resulting HP. If player survives boss with 1 HP.
        if (newStats.hp <= 5) unlockAchievement('clutch_boss');
    }

    setStats(newStats);
    proceedToNextCard();
  };

  const handleShopUpgrade = (type: 'hp' | 'str') => {
    const hpCost = 50 + (stats.maxHp - 100);
    const strCost = 50 * stats.strength;

    if (type === 'hp' && stats.gold >= hpCost) {
      setStats(prev => ({
        ...prev,
        maxHp: prev.maxHp + 10,
        hp: prev.maxHp + 10, 
        gold: prev.gold - hpCost
      }));
      addFeedback("HP Upgraded!", 'good');
    } else if (type === 'str' && stats.gold >= strCost) {
      setStats(prev => ({
        ...prev,
        strength: prev.strength + 1,
        gold: prev.gold - strCost
      }));
      addFeedback("Strength Upgraded!", 'good');
    }
  };

  const handleBuyItem = (item: GameItem) => {
      setStats(prev => {
          let newMaxHp = prev.maxHp;
          if (item.effectId === 'max_hp_amulet') {
              newMaxHp += 20; // Immediate passive application
              addFeedback("Макс HP увеличено!", 'good');
          }

          return {
            ...prev,
            gold: prev.gold - item.price,
            maxHp: newMaxHp,
            hp: item.effectId === 'max_hp_amulet' ? prev.hp + 20 : prev.hp,
            inventory: [...prev.inventory, item]
          };
      });
  };

  const handleShopContinue = () => {
    setLevelIndex(prev => {
        const next = prev + 1;
        startLevel(next);
        return next;
    });
  };

  // Render Helpers
  const renderMenu = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-center p-4">
      <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-yellow-500 mb-6 drop-shadow-lg">
        Swipe Dungeon<br/><span className="text-white text-3xl">Legend</span>
      </h1>
      <p className="text-gray-400 mb-8 max-w-md">
        Свайпай влево или вправо, чтобы принять решение. Управляй здоровьем и золотом. Выживи во всех подземельях.
      </p>
      
      <div className="flex gap-4">
        <button 
            onClick={startGame}
            className="px-10 py-4 bg-red-600 hover:bg-red-500 text-white text-xl font-bold rounded-full shadow-[0_0_25px_rgba(220,38,38,0.6)] transition-all hover:scale-110 active:scale-95"
        >
            Начать Игру
        </button>
        <button 
            onClick={() => setIsAchievementsOpen(true)}
            className="px-4 py-4 bg-gray-800 hover:bg-gray-700 text-white text-xl font-bold rounded-full border border-gray-600"
        >
            🏆
        </button>
      </div>

      {!process.env.API_KEY && (
          <div className="mt-6 p-2 bg-yellow-900/50 border border-yellow-600 rounded text-yellow-200 text-sm max-w-xs">
              ⚠️ API Key не найден. Будет использоваться демо-уровень.
          </div>
      )}
    </div>
  );

  const renderGameOver = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-red-950/90 text-center p-4">
      <h1 className="text-5xl font-bold text-red-500 mb-4">ВЫ ПОГИБЛИ</h1>
      <p className="text-white mb-8">Ваше приключение закончилось.</p>
      <div className="text-gray-300 mb-8">
          Достигнутый уровень: {levelIndex + 1}<br/>
          Золото: {stats.gold}
      </div>
      <div className="flex gap-4">
          <button 
            onClick={() => setPhase(GamePhase.MENU)}
            className="px-8 py-3 bg-white text-red-900 font-bold rounded hover:bg-gray-200"
          >
            В Главное Меню
          </button>
      </div>
    </div>
  );

  const renderVictory = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-yellow-900/90 text-center p-4">
      <h1 className="text-5xl font-bold text-yellow-400 mb-4">ПОБЕДА!</h1>
      <p className="text-white mb-8">Вы прошли все подземелья и стали Легендой.</p>
      <div className="text-gray-300 mb-8 text-xl">
          Итоговое золото: {stats.gold}<br/>
          Сила героя: {stats.strength}
      </div>
      <button 
        onClick={() => setPhase(GamePhase.MENU)}
        className="px-8 py-3 bg-white text-yellow-900 font-bold rounded hover:bg-gray-200"
      >
        Играть Снова
      </button>
    </div>
  );

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900">
        <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-white text-xl">Генерация подземелья...</h2>
        <p className="text-gray-500 text-sm mt-2">{LEVELS[levelIndex]?.name}</p>
    </div>
  );

  return (
    <div className="relative w-full h-screen bg-gray-900 text-white overflow-hidden font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-800 to-black opacity-80 pointer-events-none"></div>
      
      {phase === GamePhase.MENU && renderMenu()}
      {phase === GamePhase.LOADING_LEVEL && renderLoading()}
      {phase === GamePhase.GAME_OVER && renderGameOver()}
      {phase === GamePhase.VICTORY && renderVictory()}
      
      {phase === GamePhase.SHOP && (
          <Shop 
            stats={stats} 
            onUpgrade={handleShopUpgrade} 
            onBuyItem={handleBuyItem}
            onContinue={handleShopContinue}
            levelCompletedName={LEVELS[levelIndex]?.name}
          />
      )}

      {phase === GamePhase.PLAYING && (
        <>
          <StatsBar 
            stats={stats} 
            maxStats={{...stats, hp: stats.maxHp}} 
            onOpenInventory={() => setIsInventoryOpen(true)}
            onOpenAchievements={() => setIsAchievementsOpen(true)}
          />
          
          <div className="relative w-full h-full flex items-center justify-center pt-16">
            {cards[currentCardIdx] && (
               <GameCard 
                  card={cards[currentCardIdx]} 
                  active={true}
                  onSwipe={handleCardSwipe}
               />
            )}
            
            <div className="absolute bottom-6 text-gray-500 text-sm">
                 Карта {currentCardIdx + 1} из {cards.length} • {LEVELS[levelIndex].name}
            </div>
          </div>
        </>
      )}

      {/* Overlays */}
      <Inventory 
        items={stats.inventory} 
        onUseItem={handleUseItem} 
        isOpen={isInventoryOpen} 
        onClose={() => setIsInventoryOpen(false)}
        isCardActive={phase === GamePhase.PLAYING && !!cards[currentCardIdx]}
      />

      <AchievementsModal 
        achievements={achievements}
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
      />

      {/* Floating Feedbacks */}
      {feedbacks.map(fb => (
        <div 
            key={fb.id}
            className={`absolute pointer-events-none text-2xl font-bold transition-all duration-1000 transform -translate-x-1/2 -translate-y-1/2 z-50 whitespace-nowrap
                ${fb.type === 'good' ? 'text-green-400' : fb.type === 'bad' ? 'text-red-500' : fb.type === 'achievement' ? 'text-purple-400 text-xl border border-purple-500 bg-black/80 px-4 py-2 rounded' : 'text-blue-400'}`}
            style={{ left: `${fb.x}%`, top: `${fb.y}%`, opacity: 0, animation: 'floatUp 1.5s forwards' }}
        >
            {fb.text}
        </div>
      ))}
      <style>{`
        @keyframes floatUp {
            0% { transform: translate(-50%, 0) scale(0.9); opacity: 0; }
            10% { transform: translate(-50%, -20px) scale(1.1); opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translate(-50%, -100px) scale(1); opacity: 0; }
        }
        .animate-fadeIn {
            animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default App;