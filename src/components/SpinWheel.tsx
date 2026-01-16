import { useRef, useState, useMemo } from "react";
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

// Generate gibberish text for each slot (deterministic based on index)
const generateGibberish = (index: number, length: number = 8) => {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  const seed = index * 7919; // Prime number for better distribution
  for (let i = 0; i < length; i++) {
    result += chars[(seed + i * 17) % chars.length];
  }
  return result;
};

// Check if item name is a multiplier pattern (x1, X1, x 1, etc.)
const isMultiplierPattern = (name: string): boolean => {
  const normalized = name.trim().toLowerCase();
  // Match patterns like: x1, x2, x 1, x 2, X1, X 1, etc.
  return /^x\s*\d+$/.test(normalized);
};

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

    // Calculate rotation
    const segmentAngle = 360 / items.length;
    const baseRotation = 360 * 5; // At least 5 full rotations
    const extraRotation = Math.random() * 360;
    const finalRotation = rotation + baseRotation + extraRotation;

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      // Determine the selected segment based on the final rotation
      const normalized = ((finalRotation % 360) + 360) % 360;
      const pointerAngle = (360 - normalized) % 360;
      const selectedIndex =
        Math.floor((pointerAngle + 90) / segmentAngle) % items.length;
      onSpinEnd(items[selectedIndex]);
    }, spinDuration * 1000);
  };

  const segmentAngle = items.length > 0 ? 360 / items.length : 360;

  // Maximum items threshold - after this, show all slots with gibberish text
  const MAX_ITEMS_FOR_NORMAL_TEXT = 200;
  const useGibberishMode = items.length > MAX_ITEMS_FOR_NORMAL_TEXT;

  // Optimize rendering for large numbers of items
  const useCompactTextMode = items.length > 100 && items.length <= 600;
  const shouldShowText = items.length <= 100 || useCompactTextMode;
  // Show text more frequently for better visual feedback
  const textEveryN =
    items.length > 1000
      ? Math.ceil(items.length / 100) // Every ~100 items for very large sets
      : items.length > 500
      ? Math.ceil(items.length / 60) // Every ~60 items for large sets
      : items.length > 100
      ? Math.ceil(items.length / 40) // Every ~40 items for medium sets
      : 1;
  const effectiveTextEveryN = useCompactTextMode ? 1 : textEveryN;

  // Show dots/numbers for segments without text
  const showVisualIndicators = items.length > 100 && !useGibberishMode;

  // Calculate base font size (needed for text positioning)
  const baseFontSize = useMemo(() => {
    if (items.length > 30) return 1.8;
    if (items.length > 25) return 2;
    if (items.length > 20) return 2.2;
    if (items.length > 15) return 2.5;
    if (items.length > 12) return 3;
    if (items.length > 8) return 3.5;
    if (items.length > 5) return 4;
    return 4.5;
  }, [items.length]);

  // Memoize segments calculation
  const segments = useMemo(() => {
    return items.map((item, index) => {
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

      // Determine base font size based on item type
      const isMultiplier = isMultiplierPattern(item?.name || "");
      // Multipliers get larger font, other items get smaller to fit better
      const baseFontSizeForItem = isMultiplier
        ? baseFontSize * 1.2 // 20% larger for multipliers
        : baseFontSize * 0.85; // 15% smaller for other items

      // Calculate text positioning aligned to the outer edge with small padding
      const textLength = item?.name?.length || 0;
      let adjustedFontSize = baseFontSizeForItem;
      const outerRadius = 50;
      const edgePadding = 4;
      const innerPadding = 10;
      const textRadius = outerRadius - edgePadding;
      const maxTextLength = Math.max(8, textRadius - innerPadding);

      // Reduce font size until the text fits the available radial length
      for (let attempt = 0; attempt < 6; attempt++) {
        const charWidth = adjustedFontSize * 0.65;
        const letterSpacing = adjustedFontSize * 0.1;
        const estimatedTextWidth =
          textLength * charWidth + (textLength - 1) * letterSpacing;

        if (estimatedTextWidth <= maxTextLength) {
          break;
        }

        adjustedFontSize = Math.max(1.0, adjustedFontSize * 0.82);
      }

      const textX = 50 + textRadius * Math.cos(midRad);
      const textY = 50 + textRadius * Math.sin(midRad);

      const pathD =
        items.length === 1
          ? `M 50 50 m -50 0 a 50 50 0 1 0 100 0 a 50 50 0 1 0 -100 0`
          : `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;

      return {
        index,
        pathD,
        color: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
        textX,
        textY,
        midAngle,
        itemName: item?.name || "",
        gibberish: generateGibberish(index, 6), // Short gibberish for compact display
        adjustedFontSize: adjustedFontSize.toString(), // Font size adjusted to fit
        compactFontSize: Math.max(0.7, adjustedFontSize * 0.55).toString(),
      };
    });
  }, [items, segmentAngle, baseFontSize]);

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
            willChange: isSpinning ? "transform" : "auto",
            transformOrigin: "center center",
          }}
        >
          {items.length === 0 ? (
            <div className="w-full h-full bg-card"></div>
          ) : (
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full"
              style={{ willChange: "transform" }}
            >
              {segments.map((segment) => {
                // In gibberish mode, show text in all slots
                if (useGibberishMode) {
                  return (
                    <g key={segment.index}>
                      <path d={segment.pathD} fill={segment.color} />
                      <text
                        x={segment.textX}
                        y={segment.textY}
                        fill="black"
                        fontSize="1"
                        fontWeight="normal"
                        textAnchor="end"
                        dominantBaseline="middle"
                        transform={`rotate(${segment.midAngle}, ${segment.textX}, ${segment.textY})`}
                        style={{
                          fontFamily: "monospace",
                          opacity: 0.6,
                        }}
                      >
                        {segment.gibberish}
                      </text>
                    </g>
                  );
                }

                // Normal mode logic
                const showText =
                  shouldShowText &&
                  segment.itemName &&
                  segment.index % effectiveTextEveryN === 0;

                // Show visual indicator (dot) for segments without text
                // Show more frequently to make it clear there's data
                const indicatorFrequency =
                  items.length > 1000
                    ? Math.max(1, Math.floor(items.length / 300)) // ~300 indicators for very large sets
                    : Math.max(1, Math.floor(items.length / 150)); // ~150 indicators for large sets
                const showIndicator =
                  showVisualIndicators &&
                  !showText &&
                  segment.index % indicatorFrequency === 0;

                return (
                  <g key={segment.index}>
                    <path d={segment.pathD} fill={segment.color} />
                    {showText &&
                      (() => {
                        const displayFontSize = useCompactTextMode
                          ? segment.compactFontSize
                          : segment.adjustedFontSize || baseFontSize.toString();
                        const isTiny = parseFloat(displayFontSize) <= 1.1;
                        return (
                          <text
                            x={segment.textX}
                            y={segment.textY}
                            fill="black"
                            fontSize={displayFontSize}
                            fontWeight={
                              isTiny
                                ? "bold"
                                : useCompactTextMode
                                ? "normal"
                                : "bold"
                            }
                            textAnchor="end"
                            dominantBaseline="middle"
                            transform={`rotate(${segment.midAngle}, ${segment.textX}, ${segment.textY})`}
                            style={{
                              textShadow: useCompactTextMode
                                ? "none"
                                : "1px 1px 2px rgba(255,255,255,0.8)",
                              fontFamily: "Poppins, sans-serif",
                              letterSpacing: useCompactTextMode
                                ? "0.05em"
                                : "0.1em",
                              opacity: useCompactTextMode ? 0.7 : 1,
                            }}
                          >
                            {segment.itemName}
                          </text>
                        );
                      })()}
                    {showIndicator && (
                      <text
                        x={segment.textX}
                        y={segment.textY}
                        fill="black"
                        fontSize="0.7"
                        fontWeight="bold"
                        textAnchor="end"
                        dominantBaseline="middle"
                        transform={`rotate(${segment.midAngle}, ${segment.textX}, ${segment.textY})`}
                        style={{
                          fontFamily: "Poppins, sans-serif",
                          opacity: 0.6,
                          letterSpacing: "0.05em",
                        }}
                      >
                        {segment.itemName.slice(0, 2)}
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
          Agrega películas para comenzar
        </p>
      )}

      {/* Performance notice for many items */}
      {items.length > 100 && !useGibberishMode && (
        <p className="mt-8 text-xs text-muted-foreground text-center max-w-md">
          Con {items.length} items, el texto se muestra parcialmente para
          optimizar el rendimiento
        </p>
      )}
      {useGibberishMode && (
        <p className="mt-8 text-xs text-muted-foreground text-center max-w-md">
          Modo optimizado: mostrando todos los slots con texto compacto
        </p>
      )}
    </div>
  );
};
