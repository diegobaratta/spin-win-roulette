import { useState, useCallback } from "react";
import { SpinWheel } from "@/components/SpinWheel";
import { WheelControls } from "@/components/WheelControls";
import { WinnerModal } from "@/components/WinnerModal";
import { ProbabilitiesModal } from "@/components/ProbabilitiesModal";
import type { WheelItem } from "@/types/wheel";

const Index = () => {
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
    setItems((prev) => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
  }, []);

  const handleSpinEnd = useCallback((selectedItem: WheelItem) => {
    setWinner(selectedItem);
  }, []);

  const handleCloseModal = useCallback(() => {
    setWinner(null);
  }, []);

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center p-4 md:p-8">
      {/* Header - Fixed at top */}
      <header className="w-full max-w-7xl text-center py-6 md:py-8">
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-black tracking-tighter mb-4">
          UN POCO MÁS DE CINE
        </h1>
        <div className="inline-flex items-center gap-3 px-6 py-3 md:px-8 md:py-3.5 bg-black/10 rounded-full backdrop-blur-sm border border-black/20 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-black/60"></div>
          <span className="text-black/90 text-base md:text-lg lg:text-xl font-bold uppercase tracking-[0.2em]">
            Ruletona
          </span>
          <div className="w-2 h-2 rounded-full bg-black/60"></div>
        </div>
      </header>

      {/* Main content container with dark background */}
      <main className="flex-1 w-full max-w-7xl flex flex-col items-center justify-center py-8 md:py-12">
        <div className="w-full bg-background rounded-3xl shadow-2xl p-6 md:p-8 lg:p-12 flex flex-col items-center gap-8 md:gap-12 relative">
          {/* Probabilities button - top right */}
          <button
            onClick={() => setShowProbabilities(true)}
            className="absolute top-4 right-4 md:top-6 md:right-6 bg-primary text-primary-foreground px-4 py-2 md:px-6 md:py-3 rounded-lg font-bold text-sm md:text-base uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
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
        </div>
      </main>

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

export default Index;
