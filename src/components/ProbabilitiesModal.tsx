import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { WheelItem } from "@/types/wheel";

interface ProbabilitiesModalProps {
  items: WheelItem[];
  isOpen: boolean;
  onClose: () => void;
}

export const ProbabilitiesModal = ({
  items,
  isOpen,
  onClose,
}: ProbabilitiesModalProps) => {
  const [mounted, setMounted] = useState(false);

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

  if (!isOpen || !mounted) return null;

  const totalItems = items?.length || 0;
  const probabilities = useMemo(() => {
    if (!items || items.length === 0) return [];

    const itemCounts = new Map<string, { count: number; proposedBy: string }>();

    items.forEach((item) => {
      if (!item || !item.name) return;
      const existing = itemCounts.get(item.name);
      if (existing) {
        existing.count++;
      } else {
        itemCounts.set(item.name, {
          count: 1,
          proposedBy: item.proposedBy || "Anónimo",
        });
      }
    });

    return Array.from(itemCounts.entries())
      .map(([name, data]) => ({
        name,
        count: data.count,
        probability: totalItems > 0 ? (data.count / totalItems) * 100 : 0,
        proposedBy: data.proposedBy,
      }))
      .sort((a, b) => b.probability - a.probability);
  }, [items, totalItems]);

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-card border-2 border-primary rounded-2xl p-6 md:p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-bounce-in"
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
            Probabilidades
          </h2>

          {totalItems === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Agrega items a la ruleta para ver las probabilidades
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Opción
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Cantidad
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Probabilidad
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {probabilities.map((item) => (
                    <tr
                      key={`${item.name}-${item.proposedBy}`}
                      className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-semibold text-foreground">
                            {item.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            por {item.proposedBy}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-primary font-bold">
                          {item.count}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-24 bg-secondary rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full bg-primary transition-all duration-300"
                              style={{ width: `${item.probability}%` }}
                            />
                          </div>
                          <span className="text-foreground font-bold min-w-[3rem] text-right">
                            {item.probability.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 mt-6"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
