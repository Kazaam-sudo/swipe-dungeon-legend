import React from 'react';
import { PlayerStats } from '../types';

interface StatsBarProps {
  stats: PlayerStats;
  maxStats: PlayerStats;
  onOpenInventory: () => void;
  onOpenAchievements: () => void;
}

const StatsBar: React.FC<StatsBarProps> = ({ stats, maxStats, onOpenInventory, onOpenAchievements }) => {
  return (
    <div className="fixed top-0 left-0 right-0 p-2 sm:p-4 z-40 flex justify-center w-full pointer-events-none">
      <div className="pointer-events-auto bg-gray-900/90 backdrop-blur-md border border-gray-700 rounded-full px-4 py-2 flex items-center shadow-lg w-full max-w-3xl justify-between gap-2 sm:gap-4">
        
        {/* Buttons Left */}
        <button 
            onClick={onOpenAchievements}
            className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition border border-purple-500/50"
            title="Достижения"
        >
            🏆
        </button>

        <div className="flex-1 flex justify-between px-2 sm:px-6">
            {/* Health */}
            <div className="flex flex-col items-center w-12 sm:w-16">
            <div className="text-red-500 font-bold text-sm sm:text-xl flex items-center">
                ❤️ {stats.hp}
            </div>
            <div className="w-full bg-gray-700 h-1.5 rounded-full mt-1 overflow-hidden">
                <div className="bg-red-500 h-full transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, (stats.hp / stats.maxHp) * 100))}%` }}></div>
            </div>
            </div>

            {/* Gold */}
            <div className="flex flex-col items-center w-12 sm:w-16">
            <div className="text-yellow-400 font-bold text-sm sm:text-xl flex items-center">
                🪙 {stats.gold}
            </div>
            </div>

            {/* XP */}
            <div className="flex flex-col items-center w-12 sm:w-16">
            <div className="text-blue-400 font-bold text-sm sm:text-xl flex items-center">
                ✨ {stats.xp}
            </div>
            </div>
            
            {/* Strength */}
            <div className="flex flex-col items-center w-12 sm:w-16">
            <div className="text-orange-500 font-bold text-sm sm:text-xl flex items-center">
                ⚔️ {stats.strength}
            </div>
            </div>
        </div>

        {/* Buttons Right - Inventory */}
        <button 
            onClick={onOpenInventory}
            className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition border border-yellow-500/50 relative"
            title="Рюкзак"
        >
            🎒
            <span className="absolute -top-1 -right-1 bg-red-600 text-[10px] w-4 h-4 rounded-full flex items-center justify-center text-white">
                {stats.inventory.length}
            </span>
        </button>

      </div>
    </div>
  );
};

export default StatsBar;