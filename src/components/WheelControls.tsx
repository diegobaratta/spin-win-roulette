import { useState } from "react";
import { Plus, Trash2, Shuffle } from "lucide-react";

interface WheelControlsProps {
  onAddItem: (item: string, count: number, proposedBy: string) => void;
  onClearItems: () => void;
  onShuffleItems: () => void;
  spinDuration: number;
  onSpinDurationChange: (duration: number) => void;
  itemCount: number;
}

export const WheelControls = ({
  onAddItem,
  onClearItems,
  onShuffleItems,
  spinDuration,
  onSpinDurationChange,
  itemCount,
}: WheelControlsProps) => {
  const [itemName, setItemName] = useState("");
  const [itemQuantity, setItemQuantity] = useState<string | number>(1);
  const [proposedBy, setProposedBy] = useState("");
  const [clipboardText, setClipboardText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName.trim()) {
      const quantity =
        typeof itemQuantity === "string"
          ? parseInt(itemQuantity) || 1
          : itemQuantity || 1;
      onAddItem(
        itemName.trim(),
        Math.max(1, quantity),
        proposedBy.trim() || "Anónimo"
      );
      setItemName("");
      setItemQuantity(1);
      setProposedBy("");
    }
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string or valid numbers
    if (value === "" || /^\d+$/.test(value)) {
      setItemQuantity(value === "" ? "" : value);
    }
  };

  const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value > 0) {
      onSpinDurationChange(value);
    }
  };

  return (
    <div className="w-full">
      {/* Flex layout for controls */}
      <div className="flex flex-col lg:flex-row gap-6 lg:items-start">
        {/* Add item form */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4">
          <label className="control-label block mb-2">Agregar Película</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Película"
              className="input-field flex-1 min-w-0"
            />
            <div className="flex items-center gap-2 text-muted-foreground bg-secondary/50 rounded-lg px-3 border border-border/50">
              <span className="text-sm font-medium">×</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={itemQuantity}
                onChange={handleQuantityChange}
                className="bg-transparent border-0 w-12 text-center text-foreground focus:outline-none focus:ring-0 p-0"
                placeholder="1"
              />
            </div>
            <button
              type="submit"
              disabled={!itemName.trim()}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 shadow-lg hover:shadow-xl"
            >
              <Plus size={20} />
            </button>
          </div>
          <input
            type="text"
            value={proposedBy}
            onChange={(e) => setProposedBy(e.target.value)}
            placeholder="Propuesto por"
            className="input-field w-full"
            maxLength={50}
          />
          <textarea
            value={clipboardText}
            onChange={(e) => setClipboardText(e.target.value)}
            placeholder="Pegar texto del chat aca"
            rows={5}
            className="input-field w-full resize-y min-h-[120px]"
          />
        </form>

        {/* Divider */}
        <div className="hidden lg:block w-px bg-border/30" />

        {/* Right side controls */}
        <div className="flex flex-row lg:flex-col gap-4 lg:w-72 lg:items-start lg:self-start">
          {/* Spin duration */}
          <div className="flex-1 lg:flex-none lg:w-full space-y-2">
            <label className="control-label block mb-2">Duración (seg)</label>
            <input
              type="number"
              value={spinDuration}
              onChange={handleDurationChange}
              min={1}
              step={0.5}
              className="input-field w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          {/* Item count and actions */}
          <div className="flex-1 lg:flex-none lg:w-full flex flex-col gap-3">
            <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg border border-border/30">
              <span className="text-muted-foreground text-sm">
                <span className="text-primary font-bold text-sm">
                  {itemCount}
                </span>{" "}
                <span className="text-sm uppercase tracking-wider">
                  películas
                </span>
              </span>
              {itemCount > 0 && (
                <button
                  onClick={onShuffleItems}
                  className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                >
                  <Shuffle size={16} />
                  <span className="hidden sm:inline">Mezclar</span>
                </button>
              )}
            </div>
            <button
              onClick={onClearItems}
              disabled={itemCount === 0}
              className="flex items-center justify-center gap-2 bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 font-medium py-3 rounded-lg text-sm"
            >
              <Trash2 size={16} />
              Resetear Ruleta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
