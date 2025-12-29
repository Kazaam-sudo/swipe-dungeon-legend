import React from 'react';
import { Achievement } from '../types';

interface AchievementsModalProps {
  achievements: Achievement[];
  isOpen: boolean;
  onClose: () => void;
}

const AchievementsModal: React.FC<AchievementsModalProps> = ({ achievements, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn" onClick={onClose}>
      <div 
        className="bg-gray-900 border-2 border-purple-600 rounded-xl p-6 w-11/12 max-w-lg shadow-2xl relative max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl"
        >
            ✕
        </button>

        <h2 className="text-2xl font-bold text-purple-400 mb-6 text-center">Достижения</h2>

        <div className="space-y-3">
            {achievements.map((ach) => (
                <div 
                    key={ach.id} 
                    className={`p-4 rounded border flex items-center space-x-4 transition-all ${
                        ach.unlocked 
                        ? 'bg-purple-900/20 border-purple-500/50' 
                        : 'bg-gray-800/50 border-gray-700 opacity-60 grayscale'
                    }`}
                >
                    <div className="text-3xl">{ach.icon}</div>
                    <div>
                        <h3 className={`font-bold ${ach.unlocked ? 'text-white' : 'text-gray-400'}`}>
                            {ach.title}
                        </h3>
                        <p className="text-sm text-gray-400">{ach.description}</p>
                    </div>
                    {ach.unlocked && <div className="ml-auto text-green-400 font-bold">✓</div>}
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AchievementsModal;