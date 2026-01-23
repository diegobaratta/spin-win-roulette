import { useEffect, useState } from "react";
import { Download, Plus, Trash2, Upload } from "lucide-react";
import { readJsonStorage, writeJsonStorage } from "@/lib/storage";

interface PendingItem {
  id: string;
  name: string;
  quantity: number;
  notes: string;
}

const STORAGE_KEY = "ruletona.pendingItems";

const isPendingItemArray = (value: unknown): value is PendingItem[] => {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.quantity === "number" &&
      typeof item.notes === "string"
  );
};

const loadPendingItems = (): PendingItem[] => {
  return readJsonStorage<PendingItem[]>(STORAGE_KEY, [], isPendingItemArray);
};

export const PendientesTab = () => {
  const [items, setItems] = useState<PendingItem[]>(() => loadPendingItems());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<PendingItem | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEY, items);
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
    setIsNewItem(true);
  };

  const handleEdit = (item: PendingItem) => {
    setEditingId(item.id);
    setEditForm({ ...item });
    setIsNewItem(false);
  };

  const handleSave = () => {
    if (!editForm) return;
    setItems(items.map((item) => (item.id === editingId ? editForm : item)));
    setEditingId(null);
    setEditForm(null);
    setIsNewItem(false);
  };

  const handleCancel = () => {
    if (isNewItem && editingId) {
      setItems(items.filter((item) => item.id !== editingId));
    }
    setEditingId(null);
    setEditForm(null);
    setIsNewItem(false);
  };

  const handleDelete = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditForm(null);
      setIsNewItem(false);
    }
  };

  const handleFieldChange = (
    field: keyof PendingItem,
    value: string | number
  ) => {
    if (!editForm) return;
    setEditForm({ ...editForm, [field]: value });
  };

  const handleExport = () => {
    if (items.length === 0) return;
    const escape = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;
    const header = ["Nombre", "Cantidad", "Notas"].map(escape).join(",");
    const rows = items.map((item) =>
      [item.name, item.quantity, item.notes].map(escape).join(",")
    );
    const csv = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pendientes.xlsx.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".csv";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const text = (event.target?.result as string) || "";
          // Remove BOM if present
          const csvText = text.replace(/^\uFEFF/, "");
          const lines = csvText.split("\n").filter((line) => line.trim());

          if (lines.length < 2) {
            alert("El archivo CSV está vacío o no tiene el formato correcto.");
            return;
          }

          // Skip header row
          const dataLines = lines.slice(1);
          const importedItems: PendingItem[] = [];

          for (const line of dataLines) {
            // Parse CSV line handling quoted values
            const values: string[] = [];
            let current = "";
            let inQuotes = false;

            for (let i = 0; i < line.length; i++) {
              const char = line[i];
              if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                  // Escaped quote
                  current += '"';
                  i++;
                } else {
                  // Toggle quote state
                  inQuotes = !inQuotes;
                }
              } else if (char === "," && !inQuotes) {
                values.push(current);
                current = "";
              } else {
                current += char;
              }
            }
            values.push(current); // Add last value

            if (values.length >= 3) {
              const name = values[0]?.trim() || "";
              const quantity = parseInt(values[1]?.trim() || "1", 10) || 1;
              const notes = values[2]?.trim() || "";

              if (name) {
                importedItems.push({
                  id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                  name,
                  quantity,
                  notes,
                });
              }
            }
          }

          if (importedItems.length === 0) {
            alert("No se pudieron importar items del archivo CSV.");
            return;
          }

          // Merge with existing items (add imported items to the list)
          setItems([...items, ...importedItems]);
          alert(`Se importaron ${importedItems.length} item(s) exitosamente.`);
        } catch (error) {
          console.error("Error importing CSV:", error);
          alert("Error al importar el archivo CSV. Verifica que el formato sea correcto.");
        }
      };
      reader.readAsText(file, "utf-8");
    };
    input.click();
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Pendientes</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleImport}
            className="bg-secondary text-foreground px-4 py-2 rounded-lg font-semibold hover:bg-secondary/80 transition-all duration-200 flex items-center gap-2"
          >
            <Upload size={20} />
            Importar
          </button>
          <button
            onClick={handleExport}
            disabled={items.length === 0}
            className="bg-secondary text-foreground px-4 py-2 rounded-lg font-semibold hover:bg-secondary/80 transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={20} />
            Exportar
          </button>
          <button
            onClick={handleAdd}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 flex items-center gap-2"
          >
            <Plus size={20} />
            Agregar
          </button>
        </div>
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
                  #FREEHACKKPO
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  #FREEHACKKPO
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  #FREEHACKKPO
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  #FREEHACKKPO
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
                          onChange={(e) =>
                            handleFieldChange("name", e.target.value)
                          }
                          className="input-field w-full"
                          placeholder="Nombre"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          value={editForm?.quantity || 1}
                          onChange={(e) =>
                            handleFieldChange(
                              "quantity",
                              parseInt(e.target.value) || 1
                            )
                          }
                          min={1}
                          className="input-field w-20 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={editForm?.notes || ""}
                          onChange={(e) =>
                            handleFieldChange("notes", e.target.value)
                          }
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
                            #FREEHACKKPO
                          </button>
                          <button
                            onClick={handleCancel}
                            className="bg-secondary text-foreground px-3 py-1.5 rounded text-sm font-medium hover:bg-secondary/80"
                          >
                            #FREEHACKKPO
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4 font-medium">
                        {item.name || "-"}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-primary font-bold">
                          {item.quantity}
                        </span>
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
                            #FREEHACKKPO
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
