import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface WheelControlsProps {
  onAddItem: (item: string, count: number) => void;
  onClearItems: () => void;
  spinDuration: number;
  onSpinDurationChange: (duration: number) => void;
  itemCount: number;
}

export const WheelControls = ({
  onAddItem,
  onClearItems,
  spinDuration,
  onSpinDurationChange,
  itemCount,
}: WheelControlsProps) => {
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName.trim()) {
      onAddItem(itemName.trim(), Math.max(1, Math.min(20, itemQuantity)));
      setItemName('');
      setItemQuantity(1);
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
                max={20}
                className="input-field w-16 text-center"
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
      </form>

      {/* Spin duration control */}
      <div className="space-y-2">
        <label className="control-label">Duración del giro (segundos)</label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={2}
            max={15}
            value={spinDuration}
            onChange={(e) => onSpinDurationChange(parseInt(e.target.value))}
            className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <span className="text-2xl font-bold text-primary w-12 text-center">
            {spinDuration}s
          </span>
        </div>
      </div>

      {/* Item count and clear */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <p className="text-muted-foreground">
          <span className="text-foreground font-semibold">{itemCount}</span> items en la ruleta
        </p>
        {itemCount > 0 && (
          <button
            onClick={onClearItems}
            className="flex items-center gap-2 text-destructive hover:text-destructive/80 transition-colors duration-200 font-medium"
          >
            <Trash2 size={18} />
            Limpiar todo
          </button>
        )}
      </div>
    </div>
  );
};
