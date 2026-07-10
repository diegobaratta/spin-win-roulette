import { useState } from "react";
import { Plus, Trash2, Shuffle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const RESET_INSULTS = [
  "cara de verga",
  "container de choripanes",
  "verga floja",
  "cara de pija de burro con depresion",
  "hijo de primos",
  "boludo esferico",
  "cenicero de moto",
  "collecionista de cromosomas",
  "pelotudito",
  "otaku"
];

let lastInsultIndex = -1;

const getCryptoRandomIndex = (max: number, exclude = -1): number => {
  if (max <= 1) return 0;

  let index: number;
  do {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);
    index = buffer[0] % max;
  } while (index === exclude);

  return index;
};

const getResetConfirmMessage = () => {
  const insultIndex = getCryptoRandomIndex(
    RESET_INSULTS.length,
    lastInsultIndex
  );
  lastInsultIndex = insultIndex;

  const insult = RESET_INSULTS[insultIndex];
  return `¿Estás seguro que querés resetear la ruletona ${insult}?`;
};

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
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetConfirmMessage, setResetConfirmMessage] = useState("");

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

  const handleOpenResetConfirm = () => {
    setResetConfirmMessage(getResetConfirmMessage());
    setResetConfirmOpen(true);
  };

  const handleConfirmReset = () => {
    onClearItems();
    setResetConfirmOpen(false);
  };

  return (
    <div className="w-full">
      {/* Flex layout for controls */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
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
            
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              value={proposedBy}
              onChange={(e) => setProposedBy(e.target.value)}
              placeholder="Propuesto por"
              className="input-field w-full"
              maxLength={50}
            />
            <button
                type="submit"
                disabled={!itemName.trim()}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 shadow-lg hover:shadow-xl"
              >
                <Plus size={20} />
            </button>
          </div>
          <textarea
            placeholder="Pegar chat aca"
            className="input-field w-full resize-y min-h-[100px]"
            rows={4}
          />
        </form>

        {/* Divider */}
        <div className="hidden lg:block w-px bg-border/30" />

        {/* Right side controls */}
        <div className="flex flex-row lg:flex-col gap-4 w-full lg:w-72 self-start">
          {/* Spin duration */}
          <div className="flex-1 space-y-2">
            <label className="control-label block mb-2">Duración (seg)</label>
            <input
              type="number"
              value={spinDuration}
              onChange={handleDurationChange}
              min={1}
              step={0.5}
              className="input-field w-full"
            />
          </div>

          {/* Item count and actions */}
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg border border-border/30">
              <span className="text-muted-foreground text-sm">
                <span className="text-primary font-bold text-sm">
                  {itemCount}
                </span>{" "}
                <span className="text-sm uppercase tracking-wider">
                  items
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
              onClick={handleOpenResetConfirm}
              disabled={itemCount === 0}
              className="flex items-center justify-center gap-2 bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 font-medium py-3 rounded-lg text-sm"
            >
              <Trash2 size={16} />
              Resetear Ruleta
            </button>
          </div>
        </div>
      </div>

      <AlertDialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resetear ruleta</AlertDialogTitle>
            <AlertDialogDescription>{resetConfirmMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmReset}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sí, resetear
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
