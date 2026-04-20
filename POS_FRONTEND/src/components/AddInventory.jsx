import { X } from "lucide-react";
import { useState } from "react";
import { addInventory } from "../services/inventoryApi";

function AddInventory({ setOpen, onInventoryAdded }) {
  const [formData, setFormData] = useState({
    inventory_name: "",
    current_stock: "",
    unit: "",
    price: "",
    supplier: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.inventory_name ||
      !formData.unit ||
      !formData.current_stock ||
      !formData.price
    ) {
      setError("Please fill all required fields.");
      return;
    }

    setLoading(true);
    try {
      await addInventory({
        inventory_name: formData.inventory_name,
        current_stock: parseFloat(formData.current_stock),
        unit: formData.unit,
        price: parseFloat(formData.price),
        supplier: formData.supplier,
      });
      if (onInventoryAdded) onInventoryAdded();
      setOpen(false);
    } catch (err) {
      console.error("Error adding inventory:", err.response || err);
      setError(err.response?.data?.message || "Failed to add inventory.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 relative">
        <button
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-semibold mb-2">Add Inventory</h2>

        {error && <div className="mb-4 text-red-600 text-sm">{error}</div>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium mb-1">Item Name</label>
            <input
              type="text"
              name="inventory_name"
              value={formData.inventory_name}
              onChange={handleChange}
              placeholder="Enter Name"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <input
                type="number"
                step="any"
                min="0"
                name="current_stock"
                value={formData.current_stock}
                onChange={handleChange}
                placeholder="Enter Quantity"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Unit</label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:border-blue-400"
              >
                <option value="">Select Unit</option>
                <option value="Kg">Kg</option>
                <option value="Litters">Litters</option>
                <option value="Pcs">Pcs</option>
                <option value="Bottles">Bottles</option>
                <option value="Cans">Cans</option>
              </select>
            </div>
          </div>

          <div className="flex gap-x-4">
            <div className="w-full">
              <label className="block text-sm font-medium mb-1">Price</label>
              <input
                type="number"
                step="any"
                min="0"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter Price"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
              />
            </div>
            <div className="w-full">
              <label className="block text-sm font-medium mb-1">Supplier</label>
              <input
                type="text"
                name="supplier"
                value={formData.supplier}
                onChange={handleChange}
                placeholder="Enter Supplier"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-1 rounded-md border"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`bg-blue-500 text-white py-1 px-3 rounded-md ${
                loading ? "opacity-70 cursor-not-allowed" : "hover:bg-blue-600"
              }`}
            >
              {loading ? "Adding..." : "Add Inventory"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddInventory;
