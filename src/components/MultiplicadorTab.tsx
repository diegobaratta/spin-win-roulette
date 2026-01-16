import { useState, useCallback, useMemo, useEffect } from "react";
import { SpinWheel } from "@/components/SpinWheel";
import { WinnerModal } from "@/components/WinnerModal";
import { Plus, Trash2, Shuffle } from "lucide-react";
import type { WheelItem } from "@/types/wheel";

interface MultiplierItem {
  name: string;
  quantity: number;
}

const DEFAULT_MULTIPLIERS: MultiplierItem[] = [
  { name: "x1", quantity: 25 },
  { name: "x2", quantity: 12 },
  { name: "x3", quantity: 7 },
  { name: "x5", quantity: 3 },
  { name: "TIRADA ESPECIAL", quantity: 2 },
];

const STORAGE_KEY = "ruletona.multipliers";

// Shuffle array function
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const loadMultipliers = (): MultiplierItem[] => {
  if (typeof window === "undefined") return shuffleArray([...DEFAULT_MULTIPLIERS]);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return shuffleArray([...DEFAULT_MULTIPLIERS]);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return shuffleArray([...DEFAULT_MULTIPLIERS]);
    const sanitized = parsed.filter(
      (item) =>
        item &&
        typeof item.name === "string" &&
        typeof item.quantity === "number" &&
        item.quantity >= 1
    );
    return sanitized.length > 0
      ? sanitized
      : shuffleArray([...DEFAULT_MULTIPLIERS]);
  } catch {
    return shuffleArray([...DEFAULT_MULTIPLIERS]);
  }
};

export const MultiplicadorTab = () => {
  const [multipliers, setMultipliers] = useState<MultiplierItem[]>(() => {
    // Initialize from localStorage or shuffled defaults
    return loadMultipliers();
  });
  const [spinDuration, setSpinDuration] = useState(5);
  const [winner, setWinner] = useState<WheelItem | null>(null);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQuantity, setNewItemQuantity] = useState<string | number>(1);
  const [shuffleKey, setShuffleKey] = useState(0); // Force re-shuffle when changed

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(multipliers));
  }, [multipliers]);

  // Convert multipliers to wheel items (expanding by quantity and shuffling)
  const items = useMemo(() => {
    const wheelItems: WheelItem[] = [];
    multipliers.forEach((multiplier) => {
      for (let i = 0; i < multiplier.quantity; i++) {
        wheelItems.push({
          name: multiplier.name,
          proposedBy: "Sistema",
        });
      }
    });
    // Shuffle the expanded items so they're distributed throughout the wheel
    return shuffleArray(wheelItems);
  }, [multipliers, shuffleKey]);

  const handleSpinEnd = useCallback((selectedItem: WheelItem) => {
    setWinner(selectedItem);
  }, []);

  const handleCloseModal = useCallback(() => {
    setWinner(null);
  }, []);

  const handleAddItem = () => {
    if (!newItemName.trim()) return;
    const quantity =
      typeof newItemQuantity === "string"
        ? parseInt(newItemQuantity) || 1
        : newItemQuantity || 1;
    setMultipliers([
      ...multipliers,
      { name: newItemName.trim(), quantity: Math.max(1, quantity) },
    ]);
    setNewItemName("");
    setNewItemQuantity(1);
  };

  const handleNewQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string or valid numbers
    if (value === "" || /^\d+$/.test(value)) {
      setNewItemQuantity(value === "" ? "" : parseInt(value));
    }
  };

  const handleRemoveItem = (index: number) => {
    // Don't allow removing if only one item left
    if (multipliers.length <= 1) return;
    setMultipliers(multipliers.filter((_, i) => i !== index));
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    if (quantity < 1) return;
    setMultipliers(
      multipliers.map((item, i) =>
        i === index ? { ...item, quantity } : item
      )
    );
  };

  const handleShuffle = () => {
    // Force re-shuffle by updating shuffleKey (triggers items recalculation and shuffle)
    setShuffleKey((prev) => prev + 1);
  };

  const handleReset = () => {
    setMultipliers(shuffleArray([...DEFAULT_MULTIPLIERS]));
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Multiplicador</h2>
        <button
          onClick={handleReset}
          className="bg-secondary text-foreground px-4 py-2 rounded-lg font-semibold hover:bg-secondary/80 transition-all duration-200 text-sm"
        >
          Restaurar predeterminados
        </button>
      </div>

      {/* Main content container with dark background */}
      <div className="w-full bg-background rounded-3xl shadow-2xl p-6 md:p-8 lg:p-12 flex flex-col items-center gap-8 md:gap-12 relative">
        {/* Wheel - Centered and prominent */}
        <div className="flex-shrink-0">
          <SpinWheel
            items={items}
            spinDuration={spinDuration}
            onSpinEnd={handleSpinEnd}
          />
        </div>

        {/* Controls */}
        <div className="w-full space-y-4">
          {/* Add item */}
          <div className="flex gap-3">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Nombre del multiplicador..."
              className="input-field flex-1"
              onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
            />
            <div className="flex items-center gap-1 text-muted-foreground bg-secondary/50 rounded-lg px-3 border border-border/50">
              <span className="text-sm font-medium">×</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={newItemQuantity}
                onChange={handleNewQuantityChange}
                className="bg-transparent border-0 w-12 text-center text-foreground focus:outline-none focus:ring-0 p-0"
                placeholder="1"
              />
            </div>
            <button
              onClick={handleAddItem}
              disabled={!newItemName.trim()}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
            >
              <Plus size={20} />
              Agregar
            </button>
          </div>

          {/* Items list */}
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <label className="control-label block">Items en la ruleta</label>
              <button
                onClick={handleShuffle}
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors text-sm font-medium"
              >
                <Shuffle size={16} />
                Mezclar
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {multipliers.map((multiplier, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-3 bg-secondary/30 rounded-lg border border-border/30"
                >
                  <span className="font-medium text-foreground flex-1">
                    {multiplier.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">×</span>
                    <input
                      type="number"
                      value={multiplier.quantity}
                      onChange={(e) =>
                        handleQuantityChange(
                          index,
                          parseInt(e.target.value) || 1
                        )
                      }
                      min={1}
                      className="input-field w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  <button
                    onClick={() => handleRemoveItem(index)}
                    disabled={multipliers.length <= 1}
                    className="text-destructive hover:text-destructive/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ml-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <div className="text-sm text-muted-foreground text-center pt-2">
              Total: <span className="text-primary font-bold">{items.length}</span> items en la ruleta
            </div>
          </div>

          {/* Spin duration */}
          <div className="space-y-2">
            <label className="control-label block mb-2">
              Duración del giro (segundos)
            </label>
            <input
              type="number"
              value={spinDuration}
              onChange={(e) => setSpinDuration(parseFloat(e.target.value) || 5)}
              min={1}
              step={0.5}
              className="input-field w-full"
            />
          </div>
        </div>
      </div>

      {/* Winner Modal */}
      <WinnerModal winner={winner} onClose={handleCloseModal} showProposedBy={false} />
    </div>
  );
};
