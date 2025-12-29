import React, { useState, useRef, useEffect } from 'react';
import { GameCardData } from '../types';

interface GameCardProps {
  card: GameCardData;
  onSwipe: (direction: 'left' | 'right') => void;
  active: boolean;
}

const GameCard: React.FC<GameCardProps> = ({ card, onSwipe, active }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });
  
  // Reset when card changes
  useEffect(() => {
    setOffset({ x: 0, y: 0 });
  }, [card.id]);

  const handleStart = (clientX: number, clientY: number) => {
    if (!active) return;
    setIsDragging(true);
    startPos.current = { x: clientX, y: clientY };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging || !active) return;
    const deltaX = clientX - startPos.current.x;
    const deltaY = clientY - startPos.current.y;
    setOffset({ x: deltaX, y: deltaY });
  };

  const handleEnd = () => {
    if (!active) return;
    setIsDragging(false);
    const threshold = 100; // px to trigger swipe

    if (offset.x > threshold) {
      onSwipe('right');
    } else if (offset.x < -threshold) {
      onSwipe('left');
    } else {
      // Snap back
      setOffset({ x: 0, y: 0 });
    }
  };

  // Mouse Events
  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX, e.clientY);
  const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX, e.clientY);
  const onMouseUp = () => handleEnd();
  const onMouseLeave = () => { if (isDragging) handleEnd(); };

  // Touch Events
  const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX, e.touches[0].clientY);
  const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);
  const onTouchEnd = () => handleEnd();

  // Visual calculations
  const rotation = offset.x / 10;
  const opacityLeft = Math.min(Math.abs(Math.min(0, offset.x)) / 100, 1);
  const opacityRight = Math.min(Math.max(0, offset.x) / 100, 1);
  
  // Dynamic border color based on boss status
  const borderColor = card.isBoss ? 'border-red-600' : 'border-gray-700';
  const shadowColor = card.isBoss ? 'shadow-red-900/50' : 'shadow-black/50';

  return (
    <div className="absolute inset-0 flex items-center justify-center perspective-1000 overflow-hidden">
      <div
        ref={cardRef}
        className={`relative w-80 h-[28rem] sm:w-96 sm:h-[32rem] bg-gray-900 rounded-2xl border-4 ${borderColor} shadow-2xl ${shadowColor} flex flex-col no-select cursor-grab active:cursor-grabbing touch-none z-10 transition-transform duration-100 ease-out`}
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
          transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Overlay Labels */}
        <div 
            className="absolute top-8 right-8 border-4 border-green-500 text-green-500 font-bold text-2xl px-4 py-2 rounded transform rotate-12 opacity-0 transition-opacity"
            style={{ opacity: opacityRight }}
        >
            {card.right.text.toUpperCase()}
        </div>
        <div 
            className="absolute top-8 left-8 border-4 border-red-500 text-red-500 font-bold text-2xl px-4 py-2 rounded transform -rotate-12 opacity-0 transition-opacity"
            style={{ opacity: opacityLeft }}
        >
            {card.left.text.toUpperCase()}
        </div>

        {/* Card Image */}
        <div className="h-1/2 w-full overflow-hidden rounded-t-xl bg-black relative">
             <img 
                src={`https://picsum.photos/seed/${card.imageKeyword + card.id}/400/300`} 
                alt={card.title}
                className="w-full h-full object-cover pointer-events-none"
                loading="eager"
            />
            <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-gray-900 to-transparent"></div>
        </div>

        {/* Card Content */}
        <div className="p-6 flex flex-col flex-1 text-center items-center justify-between">
            <div>
                <h3 className={`text-2xl font-bold mb-2 ${card.isBoss ? 'text-red-500' : 'text-white'}`}>{card.title}</h3>
                <p className="text-gray-300 text-sm sm:text-base leading-relaxed">{card.description}</p>
            </div>
            
            <div className="w-full mt-4 text-xs text-gray-500 flex justify-between px-2">
                <span className="text-red-400">{'< ' + card.left.text}</span>
                <span className="text-green-400">{card.right.text + ' >'}</span>
            </div>
        </div>
      </div>
      
      {/* Background card for depth effect */}
      <div className="absolute w-80 h-[28rem] sm:w-96 sm:h-[32rem] bg-gray-800 rounded-2xl border-4 border-gray-700 transform scale-95 -z-10 opacity-50 translate-y-4"></div>
    </div>
  );
};

export default GameCard;