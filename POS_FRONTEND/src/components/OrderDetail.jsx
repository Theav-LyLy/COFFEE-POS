import { X } from "lucide-react";
import { useEffect, useState } from "react";

function OrderDetail({ setOpen, order }) {
  const [orders, setOrders] = useState({
    order_id: order?.order_id || "",
    status: order.status || "",
    order_date: order.order_date || "",
    order_time: order.order_time || "",
    payment_type: order.payment_type || "",
    total_amount: order.total_amount || "",
    promotion: order.promotion || "",
    items: [],
  });
  useEffect(() => {
    if (order) {
      setOrders({
        order_id: order.order_id || "",
        status: order.status || "",
        order_date: order.order_date || "",
        order_time: order.order_time || "",
        payment_type: order.payment_type || "",
        total_amount: order.total_amount || "",
        promotion: order.promotion || "",
        items: order.items || [],
      });
    }
  }, [order]);

  function convertToAMPM(timeString) {
    if (!timeString) return "";

    const [hours, minutes] = timeString.split(":");
    const h = parseInt(hours);

    const suffix = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;

    return `${hour12.toString().padStart(2, "0")}:${minutes} ${suffix}`;
  }
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 relative">
        <button
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-4">
          <h2 className="text-lg font-semibold">
            Order Details - ORD {orders.order_id}
          </h2>
          <p className="text-sm text-gray-500">
            Complete information about this order
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 pb-4 border-b">
          <div>
            <h1 className="text-gray-500 mb-1">Promotion Type</h1>
            <p>{orders.promotion}</p>
          </div>
          <div>
            <h1 className="text-gray-500 mb-1">Status</h1>
            <span
              className={`px-2 py-1 rounded font-semibold ${
                order.status === "Completed"
                  ? "bg-green-200 text-green-600"
                  : order.status === "Cancelled"
                  ? "bg-red-200 text-red-600"
                  : "bg-amber-200 text-amber-600"
              }`}
            >
              {order.status}
            </span>
          </div>
          <div>
            <h1 className="text-gray-500 mb-1">Date</h1>
            <p>{orders.order_date}</p>
          </div>
          <div>
            <h1 className="text-gray-500 mb-1">Time</h1>
            <p>{convertToAMPM(orders.order_time)}</p>
          </div>
          <div>
            <h1 className="text-gray-500 mb-1">Payment Method</h1>
            <p>{orders.payment_type}</p>
          </div>
          <div>
            <h1 className="text-gray-500 mb-1">Total Amount</h1>
            <p>$ {orders.total_amount.toFixed(2)}</p>
          </div>
        </div>

        <div className="mt-4 pb-4 border-b h-52 overflow-auto">
          <h1>Order Items</h1>

          {orders.items.map((item) => (
            <div
              key={item.order_item_id}
              className="flex justify-between bg-blue-100 rounded-md px-3 py-2 mt-4"
            >
              <div className="">
                <h1>{item.product?.product_name}</h1>
                <p>Quantity: {item.quantity}</p>
              </div>
              <p>$ {(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-between items-center">
          <h1 className="text-[16px] font-semibold">Total</h1>
          <h1 className="text-lg font-semibold">
            $ {order.total_amount.toFixed(2)}
          </h1>
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
