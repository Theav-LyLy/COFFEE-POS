import { BadgeDollarSign, Banknote, DollarSign, QrCode, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../services/orderApi";

function CheckoutPopup({ cart, total, onClose, onOrderComplete }) {
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [promotion, setPromotion] = useState("Normal");
  const [cashReceived, setCashReceived] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const promotionOptions = ["Normal", "1 Free 1", "2 Free 1"];
  const Navigate = useNavigate();

  // Calculate adjusted total based on promotion
  const adjustedTotal = useMemo(() => {
    let totalAmount = 0;

    cart.forEach((item) => {
      let qtyToCharge = item.qty;

      if (promotion === "1 Free 1") {
        qtyToCharge = Math.ceil(item.qty / 2);
      } else if (promotion === "2 Free 1") {
        qtyToCharge = Math.ceil((item.qty / 3) * 2); // 3 cups, charge 2
      }

      totalAmount += qtyToCharge * item.price;
    });

    return totalAmount;
  }, [cart, promotion]);

  const handleCheckout = async () => {
    if (!selectedMethod) {
      alert("Please select a payment method.");
      return;
    }

    if (
      selectedMethod === "Cash" &&
      (!cashReceived || parseFloat(cashReceived) < parseFloat(adjustedTotal))
    ) {
      alert("Not enough cash received.");
      return;
    }

    const changeAmount =
      selectedMethod === "Cash"
        ? Math.max(parseFloat(cashReceived) - parseFloat(adjustedTotal), 0)
        : 0;

    const orderData = {
      cart: cart.map((item) => ({
        id: item.id,
        qty: item.qty,
        price: item.price,
      })),
      total: parseFloat(adjustedTotal),
      payment_method: selectedMethod,
      promotion: promotion,
      cash_received:
        selectedMethod === "Cash" ? parseFloat(cashReceived) : null,
      change_amount: changeAmount,
    };

    try {
      setIsSubmitting(true);
      const response = await createOrder(orderData);

      if (response.status === 201) {
        alert("✅ Order successfully created!");
        if (onOrderComplete) onOrderComplete();
        onClose();
        Navigate("/base/order");
      } else {
        alert("⚠️ Failed to submit order. Please try again.");
      }
    } catch (error) {
      console.error("Order submission error:", error);
      alert(
        "❌ Failed to create order. Please check your connection or backend."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl relative flex flex-col max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
          disabled={isSubmitting}
        >
          <X size={20} />
        </button>

        <div className="p-6 overflow-y-auto flex-1">
          <h2 className="text-lg font-semibold text-gray-800 flex gap-x-2 items-center">
            <BadgeDollarSign /> Checkout
          </h2>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-4">
            {/* Order Summary */}
            <div>
              <h1 className="font-semibold text-gray-800">Order Summary</h1>
              <div className="border border-blue-300 p-4 mt-4 rounded-xl">
                <div className="border-b-2 max-h-40 overflow-y-auto">
                  {cart.map((item) => {
                    let qtyToCharge = item.qty;
                    if (promotion === "1 Free 1")
                      qtyToCharge = Math.ceil(item.qty / 2);
                    if (promotion === "2 Free 1")
                      qtyToCharge = Math.ceil((item.qty / 3) * 2);

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between mb-2"
                      >
                        <div>
                          <p>{item.name}</p>
                          <p className="text-sm text-gray-500">x{item.qty}</p>
                        </div>
                        <p>${(qtyToCharge * item.price).toFixed(2)}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between mt-2 font-semibold">
                  <h1>Total:</h1>
                  <p>${adjustedTotal.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Payment Method + Promotion */}
            <div>
              <h1 className="font-semibold text-gray-800">Payment Method</h1>
              {["Cash", "QR Payment"].map((method) => {
                const Icon = method === "Cash" ? Banknote : QrCode;
                return (
                  <div
                    key={method}
                    onClick={() => setSelectedMethod(method)}
                    className={`border border-blue-300 p-4 mt-2 rounded-xl flex items-center gap-x-4 cursor-pointer transition ${
                      selectedMethod === method
                        ? "bg-blue-100 border-blue-500"
                        : "hover:bg-blue-50"
                    }`}
                  >
                    <div className="bg-blue-200 text-blue-600 p-2 rounded-lg">
                      <Icon />
                    </div>
                    <div>
                      <h1 className="font-semibold">{method}</h1>
                      <p className="text-sm text-gray-500">
                        {method === "Cash"
                          ? "Physical payment"
                          : "Mobile payment"}
                      </p>
                    </div>
                  </div>
                );
              })}

              {selectedMethod === "Cash" && (
                <div className="border border-blue-300 p-4 mt-2 rounded-xl animate-fadeIn">
                  <h1 className="font-semibold text-gray-800">Cash Received</h1>
                  <div className="flex items-center gap-2 bg-blue-50 p-2 border border-blue-200 rounded-md mt-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      className="bg-transparent focus:outline-none w-full"
                      placeholder="Enter amount..."
                    />
                  </div>
                  {cashReceived && (
                    <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-gray-700 space-y-2">
                      <div className="flex justify-between">
                        <span>Cash Received:</span>
                        <span className="font-semibold">
                          ${parseFloat(cashReceived).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total:</span>
                        <span className="font-semibold">
                          ${adjustedTotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-blue-200 pt-2">
                        <span>Change:</span>
                        <span
                          className={`font-semibold ${
                            parseFloat(cashReceived) < adjustedTotal
                              ? "text-red-500"
                              : "text-green-600"
                          }`}
                        >
                          $
                          {Math.max(
                            parseFloat(cashReceived) - adjustedTotal,
                            0
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Promotion Dropdown */}
              {selectedMethod && (
                <div className="border border-blue-300 p-4 mt-4 rounded-xl animate-fadeIn">
                  <h1 className="font-semibold text-gray-800">
                    Select Promotion
                  </h1>
                  <select
                    className="mt-2 w-full border border-blue-300 rounded-lg p-2 bg-blue-50"
                    value={promotion}
                    onChange={(e) => setPromotion(e.target.value)}
                  >
                    {promotionOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-3 border-t flex justify-end gap-x-4 bg-white rounded-b-2xl">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-700 py-2 px-6 rounded-md hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleCheckout}
            disabled={isSubmitting}
            className={`${
              isSubmitting ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"
            } text-white py-2 px-6 rounded-md flex items-center gap-x-2`}
          >
            <DollarSign className="w-4 h-4" />
            {isSubmitting ? "Processing..." : "Confirm Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPopup;
