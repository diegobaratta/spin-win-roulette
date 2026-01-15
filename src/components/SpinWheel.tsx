import { useRef, useState } from 'react';
import type { WheelItem } from '@/types/wheel';

interface SpinWheelProps {
  items: WheelItem[];
  spinDuration: number;
  onSpinEnd: (winner: WheelItem) => void;
}

const SEGMENT_COLORS = [
  'hsl(0, 75%, 55%)',      // red
  'hsl(210, 85%, 55%)',    // blue
  'hsl(145, 70%, 45%)',    // green
  'hsl(45, 95%, 55%)',     // yellow
  'hsl(25, 95%, 55%)',     // orange
  'hsl(330, 80%, 60%)',    // pink
  'hsl(270, 70%, 60%)',    // purple
  'hsl(175, 70%, 45%)',    // teal
];

export const SpinWheel = ({ items, spinDuration, onSpinEnd }: SpinWheelProps) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);

  const handleSpin = () => {
    if (isSpinning || items.length === 0) return;

    setIsSpinning(true);

    // Random winning index
    const winningIndex = Math.floor(Math.random() * items.length);
    
    // Calculate rotation
    const segmentAngle = 360 / items.length;
    const baseRotation = 360 * 5; // At least 5 full rotations
    const extraRotation = Math.random() * 360;
    // Rotate to center the winning segment at the top (where pointer is)
    const winningRotation = 360 - (winningIndex * segmentAngle) - (segmentAngle / 2);
    const finalRotation = rotation + baseRotation + extraRotation + winningRotation;

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      onSpinEnd(items[winningIndex]);
    }, spinDuration * 1000);
  };

  const segmentAngle = items.length > 0 ? 360 / items.length : 360;

  return (
    <div className="relative flex items-center justify-center">
      {/* Pointer */}
      <div className="absolute -top-2 z-20 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-primary drop-shadow-lg" />
      
      {/* Outer ring */}
      <div className="absolute w-[340px] h-[340px] rounded-full bg-gradient-to-br from-primary via-yellow-600 to-primary wheel-glow" />
      
      {/* Wheel container */}
      <div
        ref={wheelRef}
        className="relative w-80 h-80 rounded-full overflow-hidden"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning 
            ? `transform ${spinDuration}s cubic-bezier(0.2, 0.8, 0.3, 1)` 
            : 'none',
        }}
      >
        {items.length === 0 ? (
          <div className="w-full h-full bg-card flex items-center justify-center">
            <p className="text-muted-foreground text-center px-8">
              Agrega items para comenzar
            </p>
          </div>
        ) : (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {items.map((item, index) => {
              const startAngle = index * segmentAngle - 90;
              const endAngle = (index + 1) * segmentAngle - 90;
              const largeArc = segmentAngle > 180 ? 1 : 0;
              
              const startRad = (startAngle * Math.PI) / 180;
              const endRad = (endAngle * Math.PI) / 180;
              
              const x1 = 50 + 50 * Math.cos(startRad);
              const y1 = 50 + 50 * Math.sin(startRad);
              const x2 = 50 + 50 * Math.cos(endRad);
              const y2 = 50 + 50 * Math.sin(endRad);

              const midAngle = (startAngle + endAngle) / 2;
              const midRad = (midAngle * Math.PI) / 180;
              const textX = 50 + 32 * Math.cos(midRad);
              const textY = 50 + 32 * Math.sin(midRad);

              const pathD = items.length === 1
                ? `M 50 50 m -50 0 a 50 50 0 1 0 100 0 a 50 50 0 1 0 -100 0`
                : `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;

              // Only show text if segments are large enough
              const showText = segmentAngle >= 10;
              const itemName = item?.name || '';
              const displayName = itemName.length > 8 ? itemName.substring(0, 8) + '...' : itemName;

              return (
                <g key={index}>
                  <path
                    d={pathD}
                    fill={SEGMENT_COLORS[index % SEGMENT_COLORS.length]}
                    stroke="hsl(230, 25%, 10%)"
                    strokeWidth="0.5"
                  />
                  {showText && displayName && (
                    <text
                      x={textX}
                      y={textY}
                      fill="white"
                      fontSize={items.length > 20 ? "2" : items.length > 8 ? "3" : "4"}
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midAngle + 90}, ${textX}, ${textY})`}
                      style={{ 
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                        fontFamily: 'Poppins, sans-serif'
                      }}
                    >
                      {displayName}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Center button */}
      <button
        onClick={handleSpin}
        disabled={isSpinning || items.length === 0}
        className={`absolute w-20 h-20 rounded-full bg-gradient-to-br from-primary to-yellow-600 border-4 border-background flex items-center justify-center text-primary-foreground font-bold text-sm uppercase tracking-wider shadow-2xl transition-all duration-300 ${
          isSpinning || items.length === 0
            ? 'opacity-50 cursor-not-allowed'
            : 'hover:scale-110 cursor-pointer animate-pulse-glow'
        }`}
      >
        {isSpinning ? '...' : 'GIRAR'}
      </button>
    </div>
  );
};
