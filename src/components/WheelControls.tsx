import { useState } from 'react';
import { Plus, Trash2, Shuffle } from 'lucide-react';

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
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState(1);
  const [proposedBy, setProposedBy] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName.trim()) {
      onAddItem(itemName.trim(), Math.max(1, itemQuantity), proposedBy.trim() || 'Anónimo');
      setItemName('');
      setItemQuantity(1);
      setProposedBy('');
    }
  };

  const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value > 0) {
      onSpinDurationChange(value);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Add item form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="control-label">Agregar Item</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Nombre del item..."
              className="input-field flex-1"
              maxLength={30}
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={itemQuantity}
                onChange={(e) => setItemQuantity(parseInt(e.target.value) || 1)}
                min={1}
                className="input-field w-20 text-center"
              />
              <span className="text-muted-foreground text-sm">×</span>
            </div>
            <button
              type="submit"
              disabled={!itemName.trim()}
              className="bg-primary text-primary-foreground px-4 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="control-label">Propuesto por</label>
          <input
            type="text"
            value={proposedBy}
            onChange={(e) => setProposedBy(e.target.value)}
            placeholder="Nombre del usuario..."
            className="input-field w-full"
            maxLength={50}
          />
        </div>
      </form>

      {/* Spin duration control */}
      <div className="space-y-2">
        <label className="control-label">Duración del giro (segundos)</label>
        <input
          type="number"
          value={spinDuration}
          onChange={handleDurationChange}
          min={1}
          step={0.5}
          className="input-field w-full"
          placeholder="Ej: 5, 10, 30..."
        />
      </div>

      {/* Item count and actions */}
      <div className="flex flex-col gap-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">
            <span className="text-foreground font-semibold">{itemCount}</span> items en la ruleta
          </p>
          {itemCount > 0 && (
            <button
              onClick={onShuffleItems}
              className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors duration-200 font-medium"
            >
              <Shuffle size={18} />
              Aleatorizar
            </button>
          )}
        </div>
        
        {/* Reset button - always visible */}
        <button
          onClick={onClearItems}
          disabled={itemCount === 0}
          className="w-full flex items-center justify-center gap-2 bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 font-semibold py-3 rounded-lg"
        >
          <Trash2 size={18} />
          Resetear Ruleta
        </button>
      </div>
    </div>
  );
};
