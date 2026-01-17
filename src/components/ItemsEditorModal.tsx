import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Trash2, X } from "lucide-react";
import type { WheelItem } from "@/types/wheel";

interface EditableItem {
  id: string;
  name: string;
  proposedBy: string;
  quantity: number;
}

interface ItemsEditorModalProps {
  items: WheelItem[];
  isOpen: boolean;
  onClose: () => void;
  onApply: (items: WheelItem[]) => void;
}

export const ItemsEditorModal = ({
  items,
  isOpen,
  onClose,
  onApply,
}: ItemsEditorModalProps) => {
  const [mounted, setMounted] = useState(false);
  const [editableItems, setEditableItems] = useState<EditableItem[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleEscape);
      return () => window.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen, onClose]);

  const groupedItems = useMemo(() => {
    const grouped = new Map<string, EditableItem>();
    let order = 0;
    items.forEach((item) => {
      if (!item || !item.name) return;
      const proposedBy = item.proposedBy ?? "";
      const key = `${item.name}||${proposedBy}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.quantity += 1;
      } else {
        grouped.set(key, {
          id: `item-${order}`,
          name: item.name,
          proposedBy,
          quantity: 1,
        });
        order += 1;
      }
    });
    return Array.from(grouped.values());
  }, [items]);

  useEffect(() => {
    if (isOpen) {
      setEditableItems(groupedItems);
    }
  }, [groupedItems, isOpen]);

  const handleQuantityChange = (index: number, value: string) => {
    if (value === "" || /^\d+$/.test(value)) {
      const quantity = value === "" ? 0 : parseInt(value, 10);
      setEditableItems((prev) =>
        prev.map((item, i) => (i === index ? { ...item, quantity } : item))
      );
    }
  };

  const handleNameChange = (index: number, value: string) => {
    setEditableItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, name: value } : item))
    );
  };

  const handleNameBlur = (index: number) => {
    setEditableItems((prev) =>
      prev.map((item, i) =>
        i === index && item.name.trim() !== item.name
          ? { ...item, name: item.name.trim() }
          : item
      )
    );
  };

  const handleProposedByChange = (index: number, value: string) => {
    setEditableItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, proposedBy: value } : item))
    );
  };

  const handleProposedByBlur = (index: number) => {
    setEditableItems((prev) =>
      prev.map((item, i) =>
        i === index && item.proposedBy.trim() !== item.proposedBy
          ? { ...item, proposedBy: item.proposedBy.trim() }
          : item
      )
    );
  };

  const handleQuantityBlur = (index: number) => {
    setEditableItems((prev) =>
      prev.map((item, i) =>
        i === index && item.quantity < 1 ? { ...item, quantity: 1 } : item
      )
    );
  };

  const handleRemove = (index: number) => {
    setEditableItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleApply = () => {
    const nextItems: WheelItem[] = [];
    editableItems.forEach((item) => {
      for (let i = 0; i < item.quantity; i += 1) {
        nextItems.push({ name: item.name, proposedBy: item.proposedBy });
      }
    });
    onApply(nextItems);
    onClose();
  };

  if (!isOpen || !mounted) return null;

  const totalItems = editableItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-card border-2 border-primary rounded-2xl p-6 md:p-8 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={24} />
        </button>

        <div className="space-y-4">
          <h2 className="text-2xl md:text-3xl font-bold text-primary uppercase tracking-wider text-center">
            Películas en la ruleta
          </h2>

          {editableItems.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No hay películas agregadas todavía.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Película
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Propuesta por
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Cantidad
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {editableItems.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleNameChange(index, e.target.value)}
                          onBlur={() => handleNameBlur(index)}
                          className="input-field w-full text-sm py-2 px-3 font-semibold text-foreground"
                          placeholder="Nombre de película..."
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={item.proposedBy}
                          onChange={(e) =>
                            handleProposedByChange(index, e.target.value)
                          }
                          onBlur={() => handleProposedByBlur(index)}
                          className="input-field w-full text-sm py-2 px-3 text-muted-foreground"
                          placeholder="Anónimo"
                        />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={item.quantity === 0 ? "" : item.quantity}
                          onChange={(e) =>
                            handleQuantityChange(index, e.target.value)
                          }
                          onBlur={() => handleQuantityBlur(index)}
                          className="input-field w-20 text-center text-sm py-2 px-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleRemove(index)}
                          className="text-destructive hover:text-destructive/80 transition-colors p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="text-sm text-muted-foreground text-center">
            Total:{" "}
            <span className="text-primary font-bold">{totalItems}</span>{" "}
            items en la ruleta
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <button
              onClick={onClose}
              className="w-full bg-secondary text-foreground px-8 py-3 rounded-lg font-semibold hover:bg-secondary/80 transition-all duration-200"
            >
              Cancelar
            </button>
            <button
              onClick={handleApply}
              className="w-full bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200"
            >
              Guardar cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
