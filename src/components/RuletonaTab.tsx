import { useState, useCallback } from "react";
import { SpinWheel } from "@/components/SpinWheel";
import { WheelControls } from "@/components/WheelControls";
import { WinnerModal } from "@/components/WinnerModal";
import { ProbabilitiesModal } from "@/components/ProbabilitiesModal";
import { shuffleArray } from "@/lib/array";
import type { WheelItem } from "@/types/wheel";

export const RuletonaTab = () => {
  const [items, setItems] = useState<WheelItem[]>([]);
  const [spinDuration, setSpinDuration] = useState(5);
  const [winner, setWinner] = useState<WheelItem | null>(null);
  const [showProbabilities, setShowProbabilities] = useState(false);

  const handleAddItem = useCallback(
    (name: string, count: number, proposedBy: string) => {
      const newItems = Array(count)
        .fill(null)
        .map(() => ({ name, proposedBy }));
      setItems((prev) => [...prev, ...newItems]);
    },
    []
  );

  const handleClearItems = useCallback(() => {
    setItems([]);
  }, []);

  const handleShuffleItems = useCallback(() => {
    setItems((prev) => shuffleArray(prev));
  }, []);

  const handleSpinEnd = useCallback((selectedItem: WheelItem) => {
    setWinner(selectedItem);
  }, []);

  const handleCloseModal = useCallback(() => {
    setWinner(null);
  }, []);

  return (
    <div className="flex flex-col items-center gap-8 md:gap-12 relative">
      <div className="w-full flex items-center justify-center md:justify-start">
        <h2 className="text-2xl font-bold text-foreground">Ruletona</h2>
      </div>
      {/* Probabilities button - top right */}
      <button
        onClick={() => setShowProbabilities(true)}
        className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-2 md:px-6 md:py-3 rounded-lg font-bold text-sm md:text-base uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
      >
        Probabilidades
      </button>
      {/* Wheel - Centered and prominent */}
      <div className="flex-shrink-0">
        <SpinWheel
          items={items}
          spinDuration={spinDuration}
          onSpinEnd={handleSpinEnd}
        />
      </div>

      {/* Controls - Below wheel */}
      <div className="w-full">
        <WheelControls
          onAddItem={handleAddItem}
          onClearItems={handleClearItems}
          onShuffleItems={handleShuffleItems}
          spinDuration={spinDuration}
          onSpinDurationChange={setSpinDuration}
          itemCount={items.length}
        />
      </div>

      {/* Winner Modal */}
      <WinnerModal winner={winner} onClose={handleCloseModal} />

      {/* Probabilities Modal */}
      <ProbabilitiesModal
        items={items}
        isOpen={showProbabilities}
        onClose={() => setShowProbabilities(false)}
      />
    </div>
  );
};
