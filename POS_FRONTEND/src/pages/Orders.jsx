import {
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  Eye,
  ShoppingCart,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import OrderDetail from "../components/OrderDetail";
import Header from "../layouts/Header";
import api from "../services/api";
import { getOrders, getTotalSales } from "../services/orderApi";

function Orders() {
  const [open, setOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [totalSales, setTotalSales] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchOrder, setSearchOrder] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await getOrders();
        setOrders(res.data);
      } catch (err) {
        console.error("Error fetching orders:", err);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    const fetchTotalSales = async () => {
      try {
        const res = await getTotalSales();
        setTotalSales(Number(res.data.total_sales) || 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTotalSales();
  }, []);

  const markCompleted = async (id) => {
    try {
      const order = orders.find((o) => o.order_id === id);
      if (!order) return;

      await api.patch(`/orders/${id}/complete`);

      // Update orders array locally
      setOrders((prev) =>
        prev.map((o) => (o.order_id === id ? { ...o, status: "Completed" } : o))
      );

      // Update total sales immediately
      setTotalSales((prev) => prev + Number(order.total_amount));
    } catch (err) {
      console.error("Error marking order completed:", err);
    }
  };

  const markCancelled = async (id) => {
    try {
      await api.patch(`/orders/${id}/cancel`);

      setOrders((prev) =>
        prev.map((o) => (o.order_id === id ? { ...o, status: "Cancelled" } : o))
      );
      // Cancelled orders do not affect total sales
    } catch (err) {
      console.error("Error marking order cancelled:", err);
    }
  };

  const SkeletonRow = () => (
    <tr className="animate-pulse">
      {Array.from({ length: 8 }).map((_, i) => (
        <td key={i} className="px-2 py-3">
          <div className="bg-gray-200 h-4 w-20 rounded" />
        </td>
      ))}
    </tr>
  );

  function convertToAMPM(timeString) {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const h = parseInt(hours);
    const suffix = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12.toString().padStart(2, "0")}:${minutes} ${suffix}`;
  }

  const filteredOrders = searchOrder
    ? orders.filter((order) => order.order_date === searchOrder)
    : orders;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchOrder]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  return (
    <div>
      <Header />

      {/* TOP STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4 px-4">
        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Revenue</h1>
            <div className="bg-purple-600 text-white p-1 rounded">
              <DollarSign />
            </div>
          </div>
          {loading ? (
            <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
          ) : (
            <h1 className="text-xl font-bold">${totalSales.toFixed(2)}</h1>
          )}
        </div>

        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Cancelled</h1>
            <div className="bg-red-600 text-white p-1 rounded">
              <AlertTriangle />
            </div>
          </div>
          {loading ? (
            <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
          ) : (
            <h1 className="text-xl font-bold">
              {orders.filter((o) => o.status === "Cancelled").length}
            </h1>
          )}
        </div>

        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Pending</h1>
            <div className="bg-amber-600 text-white p-1 rounded">
              <Clock />
            </div>
          </div>
          {loading ? (
            <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
          ) : (
            <h1 className="text-xl font-bold">
              {orders.filter((o) => o.status === "Pending").length}
            </h1>
          )}
        </div>

        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Completed</h1>
            <div className="bg-green-600 text-white p-1 rounded">
              <CheckCircle />
            </div>
          </div>
          {loading ? (
            <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
          ) : (
            <h1 className="text-xl font-bold">
              {orders.filter((o) => o.status === "Completed").length}
            </h1>
          )}
        </div>
      </div>

      {/* SEARCH */}
      <div className="px-4">
        <input
          type="date"
          value={searchOrder}
          onChange={(e) => setSearchOrder(e.target.value)}
          className="w-full md:max-w-72 border border-blue-200 rounded-md px-4 py-2 text-sm text-gray-700 focus:outline-none"
        />
      </div>

      {/* TABLE */}
      <div className="px-4">
        <div className="bg-white mt-4 p-6 rounded-lg">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <h1 className="text-lg">Orders</h1>
          </div>
          <p className="text-sm text-gray-500">
            {filteredOrders.length} orders found
          </p>

          <div className="overflow-x-auto mt-4">
            <table className="min-w-full rounded-lg shadow-sm">
              <thead>
                <tr>
                  <th className="px-2 py-3 text-left border-b whitespace-nowrap">
                    Order #
                  </th>
                  <th className="px-2 py-3 text-left border-b">Date</th>
                  <th className="px-2 py-3 text-left border-b">Time</th>
                  <th className="px-2 py-3 text-left border-b">Total</th>
                  <th className="px-2 py-3 text-left border-b">Promotions</th>
                  <th className="px-2 py-3 text-left border-b">Status</th>
                  <th className="px-2 py-3 text-left border-b">Payment</th>
                  <th className="px-2 py-3 text-right border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <SkeletonRow key={i} />
                    ))
                  : currentOrders.map((order) => (
                      <tr
                        key={order.order_id}
                        className="hover:bg-blue-50 transition"
                      >
                        <td className="px-2 py-3 whitespace-nowrap">
                          ORD-{order.user_order_number}
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap">
                          {order.order_date}
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap">
                          {convertToAMPM(order.order_time)}
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap">
                          $ {order.total_amount.toFixed(2)}
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap">
                          {order.promotion}
                        </td>
                        <td className="px-2 py-3">
                          <span
                            className={`px-3 py-1 rounded font-semibold ${
                              order.status === "Completed"
                                ? "bg-green-200 text-green-600"
                                : order.status === "Cancelled"
                                ? "bg-red-200 text-red-600"
                                : "bg-amber-200 text-amber-600"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-2 py-3">{order.payment_type}</td>
                        <td className="px-2 py-3 text-right flex justify-end gap-3">
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setOpen(true);
                            }}
                          >
                            <Eye className="w-5 h-5" />
                          </button>

                          {order.status !== "Completed" &&
                            order.status !== "Cancelled" && (
                              <>
                                <button
                                  onClick={() => markCompleted(order.order_id)}
                                  className="text-green-500"
                                >
                                  <CheckCircle className="w-5 h-5" />
                                </button>

                                <button
                                  onClick={() => markCancelled(order.order_id)}
                                  className="text-red-500"
                                >
                                  <XCircle className="w-5 h-5" />
                                </button>
                              </>
                            )}
                        </td>
                      </tr>
                    ))}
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

            {open && <OrderDetail setOpen={setOpen} order={selectedOrder} />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Orders;
