import { useState, useCallback } from 'react';
import { SpinWheel } from '@/components/SpinWheel';
import { WheelControls } from '@/components/WheelControls';
import { WinnerModal } from '@/components/WinnerModal';
import type { WheelItem } from '@/types/wheel';

const Index = () => {
  const [items, setItems] = useState<WheelItem[]>([]);
  const [spinDuration, setSpinDuration] = useState(5);
  const [winner, setWinner] = useState<WheelItem | null>(null);

  const handleAddItem = useCallback((name: string, count: number, proposedBy: string) => {
    const newItems = Array(count).fill(null).map(() => ({ name, proposedBy }));
    setItems((prev) => [...prev, ...newItems]);
  }, []);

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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 gap-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-extrabold text-foreground">
          Ruleta de la <span className="text-primary">Suerte</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Agrega items y gira para elegir un ganador
        </p>
      </div>

      {/* Main content */}
      <div className="flex flex-col lg:flex-row items-center gap-12 w-full max-w-5xl">
        {/* Wheel */}
        <div className="flex-shrink-0">
          <SpinWheel
            items={items}
            spinDuration={spinDuration}
            onSpinEnd={handleSpinEnd}
          />
        </div>

        {/* Controls */}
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
    </div>
  );
};

export default Index;
