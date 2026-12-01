import { useId, useState } from "react";
import Modal from "../Modal";

/**
 * Modal para ingresar unidades al inventario de un producto.
 * Solo permite sumar stock; las restas se producen por ventas o citas.
 */
const StockAdjustModal = ({ isOpen, onClose, product, onSubmit }) => {
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const inputId = "stock-adjust-quantity-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const formId = "stock-adjust-form-" + useId().replace(/[^a-zA-Z0-9]/g, "");

  const currentStock = product?.stock_current ?? 0;
  const parsedQuantity = Number(quantity);
  const nextStock =
    quantity && parsedQuantity > 0 ? currentStock + parsedQuantity : currentStock;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!quantity || parsedQuantity < 1) {
      setError("Ingresa una cantidad mayor a 0.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSubmit(parsedQuantity);
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message || "No se pudo agregar el stock."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Agregar stock"
      eyebrow="Inventario"
      formId={formId}
      submitLabel={saving ? "Agregando..." : "Agregar"}
      submitDisabled={saving || !quantity}
      cancelDisabled={saving}
      maxWidth="max-w-md"
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-purple-100 bg-purple-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Producto
          </p>
          <p className="font-semibold text-purple-950">
            {product?.name ?? ""}
          </p>
          <p className="mt-2 text-sm text-gray-600">
            Stock actual:{" "}
            <span className="font-bold text-purple-900">{currentStock}</span>
          </p>
        </div>

        <div>
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700"
          >
            Cantidad a agregar
          </label>
          <input
            id={inputId}
            name="quantity"
            type="text"
            inputMode="numeric"
            autoFocus
            value={quantity}
            onChange={(e) =>
              setQuantity(e.target.value.replace(/[^0-9]/g, ""))
            }
            className="w-full border p-2 rounded"
            placeholder="Ej. 10"
          />
          {quantity && parsedQuantity > 0 && (
            <span className="text-green-600 text-xs mt-1 block font-medium">
              Nuevo stock: {nextStock}
            </span>
          )}
          {error && (
            <span className="text-red-500 text-xs mt-1 block">{error}</span>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default StockAdjustModal;
