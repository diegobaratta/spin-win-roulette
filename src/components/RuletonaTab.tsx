import { useState, useCallback, useEffect } from "react";
import { SpinWheel } from "@/components/SpinWheel";
import { WheelControls } from "@/components/WheelControls";
import { WinnerModal } from "@/components/WinnerModal";
import { ProbabilitiesModal } from "@/components/ProbabilitiesModal";
import { ItemsEditorModal } from "@/components/ItemsEditorModal";
import { shuffleArray } from "@/lib/array";
import { readJsonStorage, writeJsonStorage } from "@/lib/storage";
import type { WheelItem } from "@/types/wheel";

const STORAGE_KEY = "ruletona.items";
const STORAGE_DURATION_KEY = "ruletona.spinDuration";

const isWheelItemArray = (value: unknown): value is WheelItem[] => {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      item &&
      typeof item.name === "string" &&
      typeof item.proposedBy === "string"
  );
};

const loadItems = (): WheelItem[] => {
  return readJsonStorage<WheelItem[]>(STORAGE_KEY, [], isWheelItemArray);
};

const loadSpinDuration = (): number => {
  const stored = readJsonStorage<number>(STORAGE_DURATION_KEY, 5, (value): value is number => 
    typeof value === "number" && value > 0
  );
  return stored;
};

export const RuletonaTab = () => {
  const [items, setItems] = useState<WheelItem[]>(() => loadItems());
  const [spinDuration, setSpinDuration] = useState(() => loadSpinDuration());
  const [winner, setWinner] = useState<WheelItem | null>(null);
  const [showProbabilities, setShowProbabilities] = useState(false);
  const [showItemsEditor, setShowItemsEditor] = useState(false);

  // Persist items to localStorage
  useEffect(() => {
    writeJsonStorage(STORAGE_KEY, items);
  }, [items]);

  // Persist spin duration to localStorage
  useEffect(() => {
    writeJsonStorage(STORAGE_DURATION_KEY, spinDuration);
  }, [spinDuration]);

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

  const handleApplyItems = useCallback((nextItems: WheelItem[]) => {
    setItems(nextItems);
  }, []);

  return (
    <div className="flex flex-col items-center gap-8 md:gap-12 relative">
      <div className="w-full flex items-center justify-center md:justify-start">
        <h2 className="text-2xl font-bold text-foreground">Ruletona</h2>
      </div>
      {/* Action buttons - top right */}
      <div className="absolute top-0 right-0 flex flex-col gap-2">
        <button
          onClick={() => setShowProbabilities(true)}
          className="bg-primary text-primary-foreground px-4 py-2 md:px-6 md:py-3 rounded-lg font-bold text-sm md:text-base uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
        >
          Probabilidades
        </button>
        <button
          onClick={() => setShowItemsEditor(true)}
          className="bg-secondary text-foreground px-4 py-2 md:px-6 md:py-3 rounded-lg font-bold text-sm md:text-base uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
        >
          Editar películas
        </button>
      </div>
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
      <ItemsEditorModal
        items={items}
        isOpen={showItemsEditor}
        onClose={() => setShowItemsEditor(false)}
        onApply={handleApplyItems}
      />
    </div>
  );
};
