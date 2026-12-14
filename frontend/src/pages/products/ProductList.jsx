import React, { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import api from "../../api/axios";
import ProductForm from "../../components/products/ProductForm";
import StockAdjustModal from "../../components/products/StockAdjustModal";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errors, setErrors] = useState({});
  const [stockProduct, setStockProduct] = useState(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get("/api/products");
      setProducts(response.data.products || response.data);
    } catch (error) {
      console.error("Error al cargar Productos", error);
    }
  };

  const handleAddStock = async (quantity) => {
    await api.patch(`/api/products/${stockProduct.id}/stock`, {
      action: "add",
      quantity,
    });
    await fetchProducts();
  };

  const handleSaveProduct = async (data) => {
    try {
      setErrors({});
      if (data.id) {
        await api.put(`/api/products/${data.id}`, data);
      } else {
        await api.post("/api/products", data);
      }
      fetchProducts();
      setIsModalOpen(false);
    } catch (error) {
      if (error.response && error.response.status === 422) {
        // Capturamos los errores que envía Laravel
        setErrors(error.response.data.errors);
      } else {
        console.error("Error inesperado:", error);
      }
    }
  };

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-800">
          Gestión de Productos
        </h1>
        <button
          onClick={() => {
            setSelectedProduct(null);
            setIsModalOpen(true);
          }}
          className="whitespace-nowrap rounded-lg bg-purple-600 px-4 py-2 text-white transition hover:bg-purple-700"
        >
          + Nuevo Producto
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow">
        <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <thead className="bg-purple-800 text-white">
            <tr>
              <th className="p-4">Nombre</th>
              <th className="p-4">Marca</th>
              <th className="p-4 text-center">Stock</th>
              <th className="p-4">Precio Venta</th>
              <th className="p-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-800">
                  {product.name}
                </td>
                <td className="p-4 text-gray-600">{product.brand}</td>
                <td
                  className={`p-4 text-center font-bold ${product.stock_current <= product.stock_min ? "text-red-500" : "text-green-600"}`}
                >
                  {product.stock_current}
                </td>
                <td className="p-4 text-gray-700">
                  ${parseFloat(product.sale_price).toFixed(2)}
                </td>
                <td className="p-4 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        setStockProduct(product);
                        setIsStockModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition"
                      title="Agregar stock"
                      aria-label={`Agregar stock a ${product.name}`}
                    >
                      <Plus size={16} strokeWidth={3} />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedProduct(product);
                        setIsModalOpen(true);
                      }}
                      className="text-purple-600 hover:text-purple-800 font-medium"
                    >
                      Editar
                    </button>
                    <button className="text-red-500 hover:text-red-700 font-medium">
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      <ProductForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedProduct}
        onSubmit={handleSaveProduct}
        errors={errors}
      />

      <StockAdjustModal
        key={`${stockProduct?.id ?? "none"}-${isStockModalOpen}`}
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        product={stockProduct}
        onSubmit={handleAddStock}
      />
    </div>
  );
};

export default ProductList;
