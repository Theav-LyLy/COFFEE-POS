import { Box, Edit, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import AddProductPopUp from "../components/AddProductPopUp";
import EditProductPopUp from "../components/EditProductPopUp";
import Header from "../layouts/Header";
import { getProducts } from "../services/productApi";

function Products() {
  const [open, setOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchProduct, setSearchProduct] = useState("");

  // ✅ Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = (productId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProduct(productId);
          Swal.fire({
            title: "Deleted!",
            text: "Your product has been deleted.",
            icon: "success",
            confirmButtonColor: "#2563eb",
          });
          fetchProducts();
        } catch (err) {
          console.error("Error deleting product: ", err);
          Swal.fire({
            title: "Error!",
            text: "Failed to delete product. Please try again.",
            icon: "error",
            confirmButtonColor: "#dc2626",
          });
        }
      }
    });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ✅ Reset page when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [searchProduct]);

  // Skeleton row for loading
  const SkeletonRow = () => (
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, idx) => (
        <td key={idx} className="px-6 py-3">
          <div className="bg-gray-200 h-4 w-20 rounded"></div>
        </td>
      ))}
    </tr>
  );

  const filteredProduct = searchProduct
    ? products.filter((product) =>
        product.product_name
          .toLowerCase()
          .includes(searchProduct.trim().toLowerCase())
      )
    : products;

  // ✅ Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProduct.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredProduct.length / itemsPerPage);

  return (
    <div>
      <Header />

      {/* POPUPS */}
      {open && (
        <AddProductPopUp setOpen={setOpen} onProductAdded={fetchProducts} />
      )}

      {updateOpen && selectedProduct && (
        <EditProductPopUp
          setOpen={setUpdateOpen}
          product={selectedProduct}
          onProductUpdated={fetchProducts}
        />
      )}

      <div className="px-4">
        <div className="bg-white p-4 rounded shadow mb-4">
          <div className="flex items-center flex-wrap gap-4 justify-between">
            <div className="flex items-center gap-2 bg-blue-50 p-2 w-full md:max-w-72 border border-blue-200 rounded-md">
              <Search className="w-4 h-4" />
              <input
                type="text"
                value={searchProduct}
                onChange={(e) => setSearchProduct(e.target.value)}
                className="bg-transparent focus:outline-none w-full"
                placeholder="Search Products..."
              />
            </div>

            <button
              onClick={() => setOpen(true)}
              className="bg-blue-600 text-white w-full md:w-fit flex justify-center items-center gap-x-2 px-2 py-1.5 rounded-md"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        </div>
      </div>

      <div className="px-4">
        <div className="bg-white mt-4 p-6 rounded-lg h-fit">
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5" />
            <h1 className="text-lg">Best Selling Product</h1>
          </div>
          <p className="text-sm text-gray-500">
            {filteredProduct.length} Products found
          </p>

          <div className="overflow-x-auto mt-4">
            <table className="min-w-full rounded-lg overflow-hidden shadow-sm">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Image
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b whitespace-nowrap">
                    Total Sold
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Created At
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <SkeletonRow key={index} />
                  ))
                ) : currentProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-3 text-xl font-semibold text-center text-red-600"
                    >
                      Product Not Found
                    </td>
                  </tr>
                ) : (
                  currentProducts.map((product) => (
                    <tr
                      key={product.product_id}
                      className="hover:bg-blue-50 transition duration-200"
                    >
                      <td className="px-6 py-3 text-sm text-gray-800 whitespace-nowrap">
                        {product.product_name}
                      </td>

                      <td className="px-6 py-3 text-sm text-gray-800">
                        <img
                          width={50}
                          src={product.product_image}
                          alt=""
                          className="rounded"
                        />
                      </td>

                      <td className="px-6 py-3 text-sm text-gray-800">
                        {product.product_category}
                      </td>

                      <td className="px-6 py-3 text-sm text-gray-800 whitespace-nowrap">
                        $ {product.product_price}
                      </td>

                      <td className="px-6 py-3 text-sm text-gray-800 whitespace-nowrap">
                        {product.total_sold} sold
                      </td>

                      <td className="px-6 py-3 text-sm text-gray-800 whitespace-nowrap">
                        {new Date(product.created_at).toLocaleString()}
                      </td>

                      <td className="px-6 py-3 text-sm text-gray-800 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedProduct(product);
                            setUpdateOpen(true);
                          }}
                          className="text-blue-600"
                        >
                          <Edit className="w-5 h-5" />
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteProduct(product.product_id)
                          }
                          className="text-red-500 ms-4"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* SIMPLE PAGINATION */}
            <div className="flex justify-between items-center gap-4 mt-4">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className={`px-3 py-1 ${
                  currentPage === 1
                    ? "cursor-not-allowed disabled:opacity-50"
                    : ""
                }`}
              >
                Previous
              </button>

              <div>
                <span>{currentPage}</span> of <span>{totalPages}</span>
              </div>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className={`px-3 py-1 ${
                  currentPage === totalPages
                    ? "cursor-not-allowed disabled:opacity-50"
                    : ""
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Products;
