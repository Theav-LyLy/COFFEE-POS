import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { getInventories, restockInventory } from "../services/inventoryApi";

function RestockInventory({ setOpen, onRestocked }) {
  const [inventories, setInventories] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [supplier, setSupplier] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getInventories()
      .then((res) => setInventories(res.data))
      .catch((err) => console.error("Error fetching inventory:", err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedId || !quantity || quantity <= 0) {
      alert("Select item and enter a valid quantity");
      return;
    }

    setLoading(true);
    try {
      await restockInventory(selectedId, {
        new_stock: parseFloat(quantity),
        new_price: price ? parseFloat(price) : undefined,
        supplier: supplier || undefined,
      });
      if (onRestocked) onRestocked();
      setOpen(false);
    } catch (err) {
      console.error("Error restocking inventory:", err);
      alert("Failed to restock inventory");
    } finally {
      setLoading(false);
    }
  };

  const selectedInventory = inventories.find(
    (inv) => inv.inventory_id === parseInt(selectedId)
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 relative">
        <button
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-semibold mb-2">Restock Inventory</h2>
        <p className="text-sm text-gray-500 mb-4">
          Add quantity to an existing item
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium mb-1">
              Select Item
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={loading}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            >
              <option value="">Choose item</option>
              {inventories.map((item) => (
                <option key={item.inventory_id} value={item.inventory_id}>
                  {item.inventory_name} ({item.current_stock} {item.unit})
                </option>
              ))}
            </select>
          </div>

          {selectedInventory && (
            <div>
              <div className="flex gap-x-4 mb-4">
                <div className="w-full">
                  <label className="block text-sm font-medium mb-1">
                    Quantity to Add
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    disabled={loading}
                    placeholder="Enter quantity"
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Current Stock: {selectedInventory.current_stock}
                  </p>
                </div>

                <div className="w-full">
                  <label className="block text-sm font-medium mb-1">
                    New Price (optional)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    disabled={loading}
                    placeholder={`Current: ${selectedInventory.price}`}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="w-full">
                <label className="block text-sm font-medium mb-1">
                  New Supplier (optional)
                </label>
                <input
                  type="text"
                  disabled={loading}
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  placeholder={`Current: ${selectedInventory.supplier}`}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={loading}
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
              {loading ? "Restocking..." : "Confirm Restock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RestockInventory;
