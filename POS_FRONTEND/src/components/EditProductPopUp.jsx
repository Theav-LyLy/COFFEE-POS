import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { updateProduct } from "../services/productApi";

function EditProductPopUp({ setOpen, product, onProductUpdated }) {
  const [formData, setFormData] = useState({
    product_name: product?.product_name || "",
    product_category: product?.product_category || "",
    product_price: product?.product_price || "",
    product_image: null,
  });
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(product?.product_image || null);

  useEffect(() => {
    if (product) {
      setFormData({
        product_name: product.product_name || "",
        product_category: product.product_category || "",
        product_price: product.product_price || "",
        product_image: null,
      });
      setImage(product.product_image || null);
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prevFormData) => ({
        ...prevFormData,
        product_image: file,
      }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("_method", "PUT");
      formDataToSend.append("product_name", formData.product_name);
      formDataToSend.append(
        "product_category",
        formData.product_category || product?.product_category || ""
      );
      formDataToSend.append(
        "product_price",
        String(parseFloat(formData.product_price))
      );

      if (formData.product_image instanceof File) {
        formDataToSend.append("product_image", formData.product_image);
      }

      await updateProduct(product.product_id, formDataToSend);

      onProductUpdated?.();
      setOpen(false);
    } catch (err) {
      console.error(
        "Error updating product:",
        err.response?.data || err.message
      );
      alert(
        err.response?.data?.message ||
          "Failed to update product. Please try again."
      );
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

        <h2 className="text-xl font-semibold mb-4">Update Product</h2>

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
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
              placeholder="Enter product name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              name="product_category"
              value={formData.product_category}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
              required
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
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
              placeholder="Enter price"
              step="0.01"
              min="0"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Image</label>
            {image && (
              <img
                src={image}
                alt="Product preview"
                className="w-32 h-32 object-cover rounded-lg mb-2"
              />
            )}
            <input
              type="file"
              name="product_image"
              accept="image/*"
              onChange={handleImageChange}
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

export default EditProductPopUp;
