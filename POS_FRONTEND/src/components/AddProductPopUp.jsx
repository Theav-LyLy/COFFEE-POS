import { X } from "lucide-react";
import { useState } from "react";
import { addProduct } from "../services/productApi";

function AddProductPopUp({ setOpen, onProductAdded }) {
  const [formData, setFormData] = useState({
    product_name: "",
    product_category: "",
    product_price: "",
    product_image: null,
  });

  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "product_image") {
      const file = files[0];
      setFormData({ ...formData, product_image: files[0] });

      if (file) {
        const imageUrl = URL.createObjectURL(file);
        setImage(imageUrl);
      } else {
        setImage(null);
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create FormData
      const data = new FormData();
      data.append("product_name", formData.product_name);
      data.append("product_category", formData.product_category);
      data.append("product_price", formData.product_price);

      if (formData.product_image) {
        data.append("product_image", formData.product_image);
      }

      // Send image + data
      await addProduct(data);

      // Reset form
      setFormData({
        product_name: "",
        product_category: "",
        product_price: "",
        product_image: null,
      });

      setImage(null);
      setOpen(false);
      if (onProductAdded) onProductAdded();
    } catch (err) {
      console.error("Error adding product:", err);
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

        <h2 className="text-xl font-semibold mb-4">Add Product</h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium mb-1">
              Product Name
            </label>
            <input
              type="text"
              name="product_name"
              value={formData.product_name}
              onChange={handleChange}
              required
              placeholder="Enter product name"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              name="product_category"
              value={formData.product_category}
              onChange={handleChange}
              required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            >
              <option value="">Select category</option>
              <option value="coffee">Coffee</option>
              <option value="tea">Tea</option>
              <option value="dessert">Dessert</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Price</label>
            <input
              type="number"
              name="product_price"
              value={formData.product_price}
              onChange={handleChange}
              step="0.01"
              min="0"
              required
              placeholder="Enter price"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Image</label>
            {image && (
              <div className="my-3">
                <img
                  src={image}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-lg border"
                />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              name="product_image"
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div className="flex gap-4 justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-blue-600 text-white py-2 px-4 rounded-md disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProductPopUp;
