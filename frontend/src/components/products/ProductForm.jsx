import React, { useState, useEffect, useId } from "react";
import Modal from "../Modal";

const emptyProduct = {
  name: "",
  brand: "",
  description: "",
  stock_current: "",
  stock_min: "",
  purchase_price: "",
  sale_price: "",
  type: "uso_interno", // valor por defecto
};

// Normaliza la data que viene de la BD para que los campos de texto nunca sean
// null/undefined (evita el warning de React: "value prop ... should not be null").
const buildInitialData = (data) => ({
  ...emptyProduct,
  ...(data || {}),
  name: data?.name ?? "",
  brand: data?.brand ?? "",
  description: data?.description ?? "",
  stock_current: data?.stock_current ?? "",
  stock_min: data?.stock_min ?? "",
  purchase_price: data?.purchase_price ?? "",
  sale_price: data?.sale_price ?? "",
  type: data?.type ?? "uso_interno",
});

const ProductForm = ({ isOpen, onClose, initialData, onSubmit, errors = {} }) => {
  const [formData, setFormData] = useState(buildInitialData(initialData));
  const formId = "product-form-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const isEditing = !!(initialData && initialData.id);

  useEffect(() => {
    setFormData(buildInitialData(initialData));
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    // El stock solo admite enteros; los precios sí admiten decimales.
    const integerFields = ['stock_current', 'stock_min'];
    const decimalFields = ['purchase_price', 'sale_price'];

    if (integerFields.includes(name)) {
      const cleanValue = value.replace(/[^0-9]/g, '');

      setFormData((prev) => ({ ...prev, [name]: cleanValue }));
    } else if (decimalFields.includes(name)) {
      const cleanValue = value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');

      setFormData((prev) => ({ ...prev, [name]: cleanValue }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Al editar, el stock actual no se envía: solo se modifica desde el
    // botón "+ Agregar stock" (endpoint de ajuste de inventario).
    const payload = { ...formData };
    if (isEditing) delete payload.stock_current;

    onSubmit(payload);
  };

  const renderError = (field) =>
    errors[field] ? (
      <span className="text-red-500 text-xs mt-1 block">
        {errors[field][0]}
      </span>
    ) : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Editar Producto" : "Nuevo Producto"}
      formId={formId}
      submitLabel={isEditing ? "Actualizar" : "Crear"}
      maxWidth="max-w-lg"
    >
    <form id={formId} onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Nombre y Marca */}
      <div className="col-span-2">
        <label className="block text-sm font-medium text-gray-700">
          Nombre del Producto
        </label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />
        {renderError("name")}
      </div>

      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700">Marca</label>
        <input
          name="brand"
          value={formData.brand}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />
        {renderError("brand")}
      </div>

      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700">Tipo</label>
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        >
          <option value="uso_interno">Uso Interno</option>
          <option value="venta_publico">Venta Al Publico</option>
          <option value="mixto">Mixto</option>
        </select>
        {renderError("type")}
      </div>

      {/* Stock */}
      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700">
          Stock Actual
        </label>
        <input
          type="text"
          name="stock_current"
          value={formData.stock_current}
          onChange={handleChange}
          disabled={isEditing}
          className={`w-full border p-2 rounded ${
            isEditing
              ? "bg-gray-100 text-gray-500 cursor-not-allowed"
              : ""
          }`}
          placeholder="0"
        />
        {isEditing && (
          <span className="text-gray-500 text-xs mt-1 block">
            El stock se modifica con el botón{" "}
            <span className="font-semibold">+ Agregar stock</span>.
          </span>
        )}
        {renderError("stock_current")}
      </div>

      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700">
          Stock Mínimo
        </label>
        <input
          type="text"
          name="stock_min"
          value={formData.stock_min}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          placeholder="0"
        />
        {renderError("stock_min")}
      </div>

      {/* Precios */}
      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700">
          Precio Compra
        </label>
        <div className="flex items-center w-full border border-gray-300 rounded focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-500 overflow-hidden bg-white">
          <span className="px-3 text-gray-500 bg-gray-50 border-r border-gray-300">$</span>
          <input
            type="text"
            name="purchase_price"
            value={formData.purchase_price}
            onChange={handleChange}
            className="w-full p-2 outline-none"
            placeholder="0,00"
          />
        </div>
        {renderError("purchase_price")}
      </div>

      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700">
          Precio Venta
        </label>
          <div className="flex items-center w-full border border-gray-300 rounded focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-500 overflow-hidden bg-white">
            <span className="px-3 text-gray-500 bg-gray-50 border-r border-gray-300">$</span>
            <input
              type="text"
              step="0.01"
              name="sale_price"
              value={formData.sale_price}
              onChange={handleChange}
              className="w-full p-2 outline-none"
              placeholder="0,00"
            />
          </div>
        {renderError("sale_price")}
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium text-gray-700">
          Descripción
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          rows="2"
        />
        {renderError("description")}
      </div>
    </form>
    </Modal>
  );
};

export default ProductForm;
