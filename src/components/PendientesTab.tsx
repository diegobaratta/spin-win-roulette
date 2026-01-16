import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface PendingItem {
  id: string;
  name: string;
  quantity: number;
  notes: string;
}

const STORAGE_KEY = "ruletona.pendingItems";

const loadPendingItems = (): PendingItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.quantity === "number" &&
        typeof item.notes === "string"
    );
  } catch {
    return [];
  }
};

export const PendientesTab = () => {
  const [items, setItems] = useState<PendingItem[]>(() => loadPendingItems());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<PendingItem | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const handleAdd = () => {
    const newItem: PendingItem = {
      id: Date.now().toString(),
      name: "",
      quantity: 1,
      notes: "",
    };
    setItems([...items, newItem]);
    setEditingId(newItem.id);
    setEditForm({ ...newItem });
  };

  const handleEdit = (item: PendingItem) => {
    setEditingId(item.id);
    setEditForm({ ...item });
  };

  const handleSave = () => {
    if (!editForm) return;
    setItems(items.map((item) => (item.id === editingId ? editForm : item)));
    setEditingId(null);
    setEditForm(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const handleDelete = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleFieldChange = (field: keyof PendingItem, value: string | number) => {
    if (!editForm) return;
    setEditForm({ ...editForm, [field]: value });
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Pendientes</h2>
        <button
          onClick={handleAdd}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 flex items-center gap-2"
        >
          <Plus size={20} />
          Agregar
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No hay items pendientes. Agrega uno para comenzar.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Nombre
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Cantidad
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Notas
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                >
                  {editingId === item.id ? (
                    <>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={editForm?.name || ""}
                          onChange={(e) => handleFieldChange("name", e.target.value)}
                          className="input-field w-full"
                          placeholder="Nombre"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          value={editForm?.quantity || 1}
                          onChange={(e) =>
                            handleFieldChange("quantity", parseInt(e.target.value) || 1)
                          }
                          min={1}
                          className="input-field w-20 text-center"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={editForm?.notes || ""}
                          onChange={(e) => handleFieldChange("notes", e.target.value)}
                          className="input-field w-full"
                          placeholder="Notas"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={handleSave}
                            className="bg-primary text-primary-foreground px-3 py-1.5 rounded text-sm font-medium hover:bg-primary/90"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={handleCancel}
                            className="bg-secondary text-foreground px-3 py-1.5 rounded text-sm font-medium hover:bg-secondary/80"
                          >
                            Cancelar
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4 font-medium">{item.name || "-"}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-primary font-bold">{item.quantity}</span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {item.notes || "-"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="text-destructive hover:text-destructive/80 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
