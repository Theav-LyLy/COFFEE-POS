import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { getInventories, useInventory } from "../services/inventoryApi";

function EditInventory({ setOpen, inventoryId, onUpdated }) {
  const [inventory, setInventory] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!inventoryId) return;

    getInventories()
      .then((res) => {
        const item = res.data.find((inv) => inv.inventory_id === inventoryId);
        setInventory(item);
      })
      .catch((err) => console.error("Error fetching inventory:", err));
  }, [inventoryId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!quantity || quantity <= 0) {
      alert("Please enter a valid quantity used");
      return;
    }

    if (!inventory) return;

    setLoading(true);
    try {
      await useInventory(inventoryId, parseFloat(quantity));
      if (onUpdated) onUpdated(); // notify parent to refresh
      setOpen(false);
    } catch (err) {
      console.error("Error updating inventory usage:", err);
      alert("Failed to update inventory usage");
    } finally {
      setLoading(false);
    }
  };

  if (!inventory) return null; // or a loading state

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 relative">
        <button
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-semibold mb-2">Use Inventory</h2>
        <p className="text-sm text-gray-500 mb-4">Record usage of this item</p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium mb-1">Item Name</label>
            <input
              type="text"
              readOnly
              value={inventory.inventory_name}
              className="w-full border rounded-lg px-3 py-2 bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Quantity Used
            </label>
            <input
              type="number"
              min="0"
              max={inventory.current_stock}
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={loading}
              placeholder="Enter quantity used"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            />
            <p className="text-sm text-gray-500 mt-1">
              Current Stock: {inventory.current_stock}
            </p>
          </div>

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
              {loading ? "Updating..." : "Confirm Use"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditInventory;
