import { useRef, useState } from "react";
import type { WheelItem } from "@/types/wheel";

interface SpinWheelProps {
  items: WheelItem[];
  spinDuration: number;
  onSpinEnd: (winner: WheelItem) => void;
}

const SEGMENT_COLORS = [
  "hsl(0, 75%, 55%)", // red
  "hsl(210, 85%, 55%)", // blue
  "hsl(145, 70%, 45%)", // green
  "hsl(45, 95%, 55%)", // yellow
  "hsl(25, 95%, 55%)", // orange
  "hsl(330, 80%, 60%)", // pink
  "hsl(270, 70%, 60%)", // purple
  "hsl(175, 70%, 45%)", // teal
];

export const SpinWheel = ({
  items,
  spinDuration,
  onSpinEnd,
}: SpinWheelProps) => {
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
    // Rotate to center the winning segment at the right (where pointer is)
    // Right side is at 0° in our coordinate system, segments start at -90°
    const winningRotation =
      270 - winningIndex * segmentAngle - segmentAngle / 2;
    const finalRotation =
      rotation + baseRotation + extraRotation + winningRotation;

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      onSpinEnd(items[winningIndex]);
    }, spinDuration * 1000);
  };

  const segmentAngle = items.length > 0 ? 360 / items.length : 360;

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Wheel wrapper - keeps everything centered */}
      <div className="relative flex items-center justify-center">
        {/* Pointer - positioned at center right, pointing into the wheel */}
        <div className="absolute -right-8 z-20 w-0 h-0 border-t-[24px] border-t-transparent border-b-[24px] border-b-transparent border-r-[48px] border-r-primary drop-shadow-lg" />

        {/* Outer ring - centered */}
        <div className="absolute w-[540px] h-[540px] md:w-[640px] md:h-[640px] lg:w-[720px] lg:h-[720px] rounded-full bg-gradient-to-br from-primary via-yellow-600 to-primary wheel-glow" />

        {/* Wheel container */}
        <div
          ref={wheelRef}
          className="relative w-[520px] h-[520px] md:w-[620px] md:h-[620px] lg:w-[700px] lg:h-[700px] rounded-full overflow-hidden"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? `transform ${spinDuration}s cubic-bezier(0.2, 0.8, 0.3, 1)`
              : "none",
          }}
        >
          {items.length === 0 ? (
            <div className="w-full h-full bg-card"></div>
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
                // Position text with padding from center button
                const textX = 50 + 18 * Math.cos(midRad);
                const textY = 50 + 18 * Math.sin(midRad);

                const pathD =
                  items.length === 1
                    ? `M 50 50 m -50 0 a 50 50 0 1 0 100 0 a 50 50 0 1 0 -100 0`
                    : `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;

                const itemName = item?.name || "";

                // Calculate font size based on number of items (more items = smaller font)
                // Always show text, but scale it down for many items
                const fontSize =
                  items.length > 30
                    ? "1.8"
                    : items.length > 25
                    ? "2"
                    : items.length > 20
                    ? "2.2"
                    : items.length > 15
                    ? "2.5"
                    : items.length > 12
                    ? "3"
                    : items.length > 8
                    ? "3.5"
                    : items.length > 5
                    ? "4"
                    : "4.5";

                // Allow more characters since text goes radially, but truncate more aggressively for many items
                const maxChars =
                  items.length > 30
                    ? 4
                    : items.length > 25
                    ? 5
                    : items.length > 20
                    ? 6
                    : items.length > 15
                    ? 8
                    : items.length > 12
                    ? 10
                    : items.length > 8
                    ? 12
                    : 15;

                const displayName =
                  itemName.length > maxChars
                    ? itemName.substring(0, maxChars) + "…"
                    : itemName;

                return (
                  <g key={index}>
                    <path
                      d={pathD}
                      fill={SEGMENT_COLORS[index % SEGMENT_COLORS.length]}
                      stroke="hsl(230, 25%, 10%)"
                      strokeWidth="0.5"
                    />
                    {displayName && (
                      <text
                        x={textX}
                        y={textY}
                        fill="black"
                        fontSize={fontSize}
                        fontWeight="bold"
                        textAnchor="start"
                        dominantBaseline="middle"
                        transform={`rotate(${midAngle}, ${textX}, ${textY})`}
                        style={{
                          textShadow: "1px 1px 2px rgba(255,255,255,0.8)",
                          fontFamily: "Poppins, sans-serif",
                          letterSpacing: "0.1em",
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
          className={`absolute w-28 h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 rounded-full bg-gradient-to-br from-primary to-yellow-600 border-4 border-background flex items-center justify-center text-primary-foreground font-bold text-lg md:text-xl lg:text-2xl uppercase tracking-wider shadow-2xl transition-all duration-300 ${
            isSpinning || items.length === 0
              ? "opacity-50 cursor-not-allowed"
              : "hover:scale-110 cursor-pointer animate-pulse-glow"
          }`}
        >
          {isSpinning ? "..." : "GIRAR"}
        </button>
      </div>

      {/* Empty state message - below the wheel */}
      {items.length === 0 && (
        <p className="mt-8 text-muted-foreground text-center text-lg md:text-xl font-medium max-w-md">
          Agrega items para comenzar
        </p>
      )}
    </div>
  );
};
