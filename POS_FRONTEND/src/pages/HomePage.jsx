import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import CheckoutPopup from "../components/CheckoutPopup";
import Header from "../layouts/Header";
import { getAllProducts } from "../services/productApi";

function HomePage() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [products, setProducts] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch products
  useEffect(() => {
    getAllProducts()
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Error fetching products", err))
      .finally(() => setLoading(false));
  }, []);

  const skeletonArray = Array.from({ length: 8 });

  // Add item to cart
  const handleAddToCart = (product) => {
    setCart((prev) => {
      const productId = product.id || product.product_id;
      const exists = prev.find(
        (item) => (item.id || item.product_id) === productId
      );

      if (exists) {
        return prev.map((item) => {
          const itemStock = item.stock || item.product_stock || Infinity;
          return (item.id || item.product_id) === productId &&
            item.qty < itemStock
            ? { ...item, qty: item.qty + 1 }
            : item;
        });
      }

      const normalizedProduct = {
        id: productId,
        product_id: product.product_id,
        name: product.product_name || product.name,
        price: product.product_price || product.price,
        stock: product.stock || product.product_stock || Infinity,
        image: product.product_image || product.image,
        qty: 1,
      };

      return [...prev, normalizedProduct];
    });
  };

  const increaseQty = (id) =>
    setCart((prev) =>
      prev.map((item) => {
        const itemStock = item.stock || item.product_stock || Infinity;
        return (item.id || item.product_id) === id && item.qty < itemStock
          ? { ...item, qty: item.qty + 1 }
          : item;
      })
    );

  const decreaseQty = (id) =>
    setCart((prev) =>
      prev
        .map((item) =>
          (item.id || item.product_id) === id
            ? { ...item, qty: item.qty - 1 }
            : item
        )
        .filter((item) => item.qty > 0)
    );

  const clearCart = () => setCart([]);

  // Categories
  const categories = [
    "All",
    ...new Set(
      products
        .map((p) => p.product_category || p.category)
        .filter((cat) => cat && cat.trim() !== "")
    ),
  ];

  const filteredProducts =
    category === "All"
      ? products
      : products.filter((p) => (p.product_category || p.category) === category);

  const total = cart
    .reduce((acc, item) => acc + item.price * item.qty, 0)
    .toFixed(2);

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full relative">
      {/* Header */}
      <Header />

      {/* Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4 px-4">
        <div className="flex gap-2 overflow-x-auto [-webkit-overflow-scrolling:touch] [scrollbar-width:none]">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-md border text-sm sm:text-base ${
                category === cat
                  ? "bg-blue-500 text-white border-blue-500"
                  : "border-blue-400 text-blue-600 hover:bg-blue-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-4 flex-1 min-h-0">
        {/* Products */}
        <div className="lg:col-span-3 flex flex-col min-h-0 px-4">
          <div className="flex-1 rounded-lg shadow-sm overflow-y-auto min-h-0 [-webkit-overflow-scrolling:touch] [scrollbar-width:none]">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {loading
                ? skeletonArray.map((_, index) => (
                    <div
                      key={index}
                      className="border bg-white rounded-lg shadow-sm p-3 sm:p-4 animate-pulse flex flex-col items-center"
                    >
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-300 rounded mb-2" />
                      <div className="w-20 h-3 bg-gray-300 rounded mb-1"></div>
                      <div className="w-20 h-3 bg-gray-300 rounded mb-1"></div>
                      <div className="w-20 h-3 bg-gray-300 rounded"></div>
                    </div>
                  ))
                : filteredProducts.map((product) => (
                    <div
                      key={product.product_id}
                      onClick={() => handleAddToCart(product)}
                      className="cursor-pointer border bg-white rounded-lg shadow-sm hover:shadow-md transition-all text-center p-3 sm:p-4 flex flex-col items-center"
                    >
                      <img
                        src={product.product_image}
                        alt={product.product_name}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover mb-2"
                      />
                      <h1 className="font-semibold text-gray-700 text-sm sm:text-base">
                        {product.product_name}
                      </h1>
                      <h2 className="font-bold text-blue-600 text-sm sm:text-base">
                        ${product.product_price}
                      </h2>
                      <span className="py-1 px-4 bg-blue-200 text-blue-600 text-xs sm:text-sm rounded-md font-semibold mt-1">
                        Sold: {product.total_sold}
                      </span>
                    </div>
                  ))}
            </div>
          </div>
        </div>

        {/* Cart (Desktop) */}
        <div className="hidden lg:flex flex-col bg-white rounded-lg shadow-md p-3 sm:p-4 max-h-screen mr-4">
          <div className="flex items-center justify-between border-b pb-3 mb-3">
            <div className="flex items-center gap-x-2">
              <ShoppingCart className="text-blue-500" />
              <h1 className="font-semibold text-gray-800">
                Cart ({cart.reduce((acc, item) => acc + item.qty, 0)})
              </h1>
            </div>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm"
              >
                <Trash2 size={16} /> Clear
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 text-gray-500">
              <ShoppingCart size={48} />
              <p className="mt-2 text-sm">Your cart is empty</p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center border-b pb-2"
                  >
                    <div className="flex flex-col">
                      <p className="font-medium text-gray-700">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        ${item.price} x {item.qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => decreaseQty(item.id)}
                        className="border rounded-full p-1 hover:bg-gray-100"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center font-semibold">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => increaseQty(item.id)}
                        className="border rounded-full p-1 hover:bg-gray-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t mt-3 pt-3">
                <div className="flex justify-between font-bold text-gray-800 mb-2">
                  <span>Total:</span>
                  <span>${total}</span>
                </div>
                <button
                  onClick={() => setShowCheckout(true)}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-md"
                >
                  Checkout
                </button>

                {showCheckout && (
                  <CheckoutPopup
                    cart={cart}
                    total={total}
                    onClose={() => setShowCheckout(false)}
                    onOrderComplete={() => setCart([])}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Floating Cart Button (Mobile) */}
      <button
        onClick={() => setShowCart(true)}
        className="lg:hidden fixed bottom-5 right-5 bg-blue-600 text-white p-4 rounded-full shadow-lg flex items-center justify-center"
      >
        <ShoppingCart size={24} />
        {cart.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-xs text-white rounded-full px-1.5">
            {cart.reduce((acc, item) => acc + item.qty, 0)}
          </span>
        )}
      </button>

      {/* Cart Drawer (Mobile) */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-end lg:hidden z-50">
          <div className="bg-white w-full sm:w-96 h-full p-4 flex flex-col shadow-lg animate-slideIn">
            <div className="flex justify-between items-center border-b pb-3 mb-3">
              <h1 className="font-semibold text-gray-800 flex items-center gap-2">
                <ShoppingCart className="text-blue-500" /> Cart
              </h1>
              <button onClick={() => setShowCart(false)}>
                <X size={20} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center flex-1 text-gray-500">
                <ShoppingCart size={40} />
                <p className="mt-2 text-sm">Your cart is empty</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center border-b pb-2"
                    >
                      <div className="flex flex-col">
                        <p className="font-medium text-gray-700">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          ${item.price} × {item.qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => decreaseQty(item.id)}
                          className="border rounded-full p-1 hover:bg-gray-100"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center font-semibold">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => increaseQty(item.id)}
                          className="border rounded-full p-1 hover:bg-gray-100"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t mt-3 pt-3">
                  <div className="flex justify-between font-bold text-gray-800 mb-2">
                    <span>Total:</span>
                    <span>${total}</span>
                  </div>
                  <button
                    onClick={() => setShowCheckout(true)}
                    className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-md"
                  >
                    Checkout
                  </button>

                  {showCheckout && (
                    <CheckoutPopup
                      cart={cart}
                      total={total}
                      onClose={() => setShowCheckout(false)}
                      onOrderComplete={() => setCart([])}
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
