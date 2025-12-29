import React from 'react';
import { PlayerStats, GameItem } from '../types';
import { GAME_ITEMS } from '../constants';

interface ShopProps {
  stats: PlayerStats;
  onUpgrade: (type: 'hp' | 'str') => void;
  onBuyItem: (item: GameItem) => void;
  onContinue: () => void;
  levelCompletedName: string;
}

const Shop: React.FC<ShopProps> = ({ stats, onUpgrade, onBuyItem, onContinue, levelCompletedName }) => {
  const hpCost = 50 + (stats.maxHp - 100); 
  const strCost = 50 * stats.strength;

  return (
    <div className="flex flex-col items-center min-h-screen bg-black/95 p-4 overflow-y-auto pb-20 animate-fadeIn">
      <div className="w-full max-w-2xl mt-10">
        <h2 className="text-3xl md:text-5xl font-bold text-yellow-500 mb-2 text-center">Лавка Торговца</h2>
        <p className="text-gray-400 mb-8 text-center">Пройдено: {levelCompletedName}</p>
        
        <div className="sticky top-0 bg-black/90 z-10 p-4 border-b border-gray-800 mb-6 flex justify-between items-center rounded-lg">
            <span className="text-gray-300">Кошелёк:</span>
            <span className="text-2xl text-yellow-400 font-bold">🪙 {stats.gold}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Base Upgrades */}
            <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                 <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Тренировка</h3>
                 <div className="space-y-3">
                    <button 
                        onClick={() => onUpgrade('hp')}
                        disabled={stats.gold < hpCost}
                        className={`w-full p-3 rounded flex justify-between items-center border ${
                            stats.gold >= hpCost ? 'border-red-500 bg-red-900/20 text-white' : 'border-gray-700 text-gray-600'
                        }`}
                    >
                        <div className="text-left">
                            <div className="font-bold">Макс HP</div>
                            <div className="text-xs opacity-75">+10 HP + Лечение</div>
                        </div>
                        <div className="font-bold">🪙 {hpCost}</div>
                    </button>

                    <button 
                        onClick={() => onUpgrade('str')}
                        disabled={stats.gold < strCost}
                        className={`w-full p-3 rounded flex justify-between items-center border ${
                            stats.gold >= strCost ? 'border-orange-500 bg-orange-900/20 text-white' : 'border-gray-700 text-gray-600'
                        }`}
                    >
                        <div className="text-left">
                            <div className="font-bold">Сила</div>
                            <div className="text-xs opacity-75">+1 Сила</div>
                        </div>
                        <div className="font-bold">🪙 {strCost}</div>
                    </button>
                 </div>
            </div>

            {/* Items */}
            <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Товары</h3>
                <div className="space-y-3">
                    {GAME_ITEMS.map((item) => (
                         <button 
                            key={item.id}
                            onClick={() => onBuyItem(item)}
                            disabled={stats.gold < item.price}
                            className={`w-full p-3 rounded flex justify-between items-center border text-left group relative ${
                                stats.gold >= item.price ? 'border-blue-500 bg-blue-900/10 text-white hover:bg-blue-900/20' : 'border-gray-700 text-gray-600'
                            }`}
                        >
                            <div className="flex items-center space-x-2">
                                <span className="text-xl">{item.icon}</span>
                                <div>
                                    <div className="font-bold text-sm">{item.name}</div>
                                    <div className="text-xs opacity-75">{item.type === 'passive' ? 'Пассивно' : 'Однораз.'}</div>
                                </div>
                            </div>
                            <div className="font-bold text-yellow-500">🪙 {item.price}</div>
                            
                            {/* Description Tooltip */}
                            <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-full bg-black text-xs p-2 rounded z-20 border border-gray-600">
                                {item.description}
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>

        <div className="flex justify-center pb-8">
             <button 
                onClick={onContinue}
                className="px-10 py-4 bg-green-600 hover:bg-green-500 text-white rounded-full font-bold text-xl shadow-lg transition-transform hover:scale-105"
            >
                В Подземелье ➜
            </button>
        </div>
      </div>
    </div>
  );
};

export default Shop;