import React from 'react';
import { GameItem } from '../types';

interface InventoryProps {
  items: GameItem[];
  onUseItem: (item: GameItem) => void;
  isOpen: boolean;
  onClose: () => void;
  isCardActive: boolean; // Only allow consumables if a card is active (and not boss if skip)
}

const Inventory: React.FC<InventoryProps> = ({ items, onUseItem, isOpen, onClose, isCardActive }) => {
  if (!isOpen) return null;

  const passiveItems = items.filter(i => i.type === 'passive');
  const consumableItems = items.filter(i => i.type === 'consumable');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn" onClick={onClose}>
      <div 
        className="bg-gray-900 border-2 border-yellow-600 rounded-xl p-6 w-11/12 max-w-lg shadow-2xl relative"
        onClick={e => e.stopPropagation()}
      >
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl"
        >
            ✕
        </button>

        <h2 className="text-2xl font-bold text-yellow-500 mb-6 text-center">Рюкзак Героя</h2>

        {items.length === 0 && (
            <p className="text-gray-500 text-center py-8">Ваш рюкзак пуст. Посетите магазин или найдите сокровища.</p>
        )}

        {passiveItems.length > 0 && (
            <div className="mb-6">
                <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Пассивные артефакты</h3>
                <div className="grid grid-cols-4 gap-2">
                    {passiveItems.map((item, idx) => (
                        <div key={idx} className="bg-gray-800 p-2 rounded border border-gray-700 flex flex-col items-center text-center group relative">
                            <div className="text-2xl mb-1">{item.icon}</div>
                            <div className="absolute bottom-full mb-2 hidden group-hover:block w-32 bg-black text-xs p-2 rounded z-10 border border-gray-600">
                                <p className="font-bold text-yellow-400">{item.name}</p>
                                <p className="text-gray-300">{item.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {consumableItems.length > 0 && (
            <div>
                <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Расходуемые предметы</h3>
                <div className="space-y-3">
                    {consumableItems.map((item, idx) => (
                        <div key={idx} className="bg-gray-800 p-3 rounded flex justify-between items-center border border-gray-700">
                            <div className="flex items-center space-x-3">
                                <span className="text-2xl">{item.icon}</span>
                                <div>
                                    <p className="font-bold text-white">{item.name}</p>
                                    <p className="text-xs text-gray-400">{item.description}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => onUseItem(item)}
                                disabled={!isCardActive}
                                className={`px-3 py-1 rounded text-sm font-bold ${
                                    isCardActive 
                                    ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                }`}
                            >
                                Использовать
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;