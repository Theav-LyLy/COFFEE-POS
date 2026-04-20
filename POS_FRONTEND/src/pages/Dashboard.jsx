import {
  AlertTriangle,
  Coffee,
  DollarSign,
  Lightbulb,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import BestSelling from "../components/BestSelling";
import Header from "../layouts/Header";
import { getInventories } from "../services/inventoryApi";
import { getDashboardToday } from "../services/orderApi";
import { getProducts } from "../services/productApi";

function Dashboard() {
  const [inventories, setInventories] = useState([]);
  const [products, setProducts] = useState([]);
  const [ordersToday, setOrdersToday] = useState([]);
  const [bestSellingToday, setBestSellingToday] = useState(null);
  const [totalSalesToday, setTotalSalesToday] = useState(0);
  const [percentageChange, setPercentageChange] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [invRes, prodRes, salesRes] = await Promise.all([
          getInventories(),
          getProducts(),
          getDashboardToday(),
        ]);

        setInventories(invRes.data);
        setProducts(prodRes.data);
        setOrdersToday(salesRes.data.orders_today || []);
        setBestSellingToday(salesRes.data.best_selling_today || null);
        setTotalSalesToday(Number(salesRes.data.today_sales) || 0);
        setPercentageChange(Number(salesRes.data.percentage_change) || 0);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const Skeleton = ({ height = "h-6", width = "w-full" }) => (
    <div className={`bg-gray-200 animate-pulse ${height} ${width} rounded`} />
  );

  const convertToAMPM = (timeString) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const h = parseInt(hours);
    const suffix = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12.toString().padStart(2, "0")}:${minutes} ${suffix}`;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 px-4">
        {/* Total Sales Today */}
        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Total Sales</h1>
            <div className="bg-green-600 text-white p-1 rounded">
              <DollarSign />
            </div>
          </div>

          {loading ? (
            <Skeleton height="h-8" width="w-32" />
          ) : (
            <div>
              <h1 className="text-xl font-bold">
                ${totalSalesToday.toFixed(2)}
              </h1>
              <p
                className={`flex items-center gap-x-2 mt-2 text-sm ${
                  percentageChange >= 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                {percentageChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {Math.abs(percentageChange)}%{" "}
                {percentageChange >= 0 ? "increase" : "decrease"} from yesterday
              </p>
            </div>
          )}
        </div>

        {/* Best Selling */}
        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Best Selling Product</h1>
            <div className="bg-amber-600 text-white p-1 rounded">
              <Coffee />
            </div>
          </div>

          {loading ? (
            <Skeleton height="h-8" width="w-32" />
          ) : bestSellingToday ? (
            <div>
              <h1 className="text-xl font-bold">
                {bestSellingToday.product.product_name}
              </h1>
              <p className="flex items-center mt-2 text-sm">
                {bestSellingToday.total_sold} sold today
              </p>
            </div>
          ) : (
            <p className="text-sm mt-2 text-gray-500">No sales today</p>
          )}
        </div>

        {/* Low Stock */}
        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Low Stock Alerts</h1>
            <div className="bg-red-600 text-white p-1 rounded">
              <AlertTriangle />
            </div>
          </div>

          {loading ? (
            <Skeleton height="h-8" width="w-32" />
          ) : (
            <div>
              <h1 className="text-xl font-bold">
                {
                  inventories.filter(
                    (item) =>
                      item.status === "Low" ||
                      item.status === "Out of Stock" ||
                      item.status === "Critical"
                  ).length
                }
              </h1>
              <p className="flex items-center mt-2 text-sm">
                Items need restocking
              </p>
            </div>
          )}
        </div>

        {/* Orders Today */}
        <div className="bg-white p-4 rounded">
          <div className="flex items-center justify-between">
            <h1>Total Orders</h1>
            <div className="bg-blue-600 text-white p-1 rounded">
              <ShoppingCart />
            </div>
          </div>

          {loading ? (
            <Skeleton height="h-8" width="w-32" />
          ) : (
            <div>
              <h1 className="text-xl font-bold">{ordersToday.length}</h1>
              <p className="flex items-center mt-2 text-sm">Today's orders</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-4">
        {/* Left: Recent Orders */}
        <div className="bg-white mt-4 p-4 rounded-lg h-fit">
          <div className="flex items-center gap-x-2 mb-4">
            <Lightbulb className="text-yellow-500" />
            <div>
              <h1 className="font-semibold">Recent Orders</h1>
              <p className="text-sm text-gray-500">Latest customer orders</p>
            </div>
          </div>

          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-blue-100 py-2 px-4 mt-2 rounded-md animate-pulse h-16"
                />
              ))
            : ordersToday.slice(0, 5).map((order) => (
                <div
                  key={order.order_id}
                  className="bg-blue-100 py-2 px-4 mt-2 rounded-md flex items-center justify-between"
                >
                  <div>
                    <p>#{order.order_id}</p>
                    <div className="flex gap-x-2 text-sm font-semibold text-gray-600">
                      {order.items.map((item) => (
                        <div key={item.order_item_id}>
                          {item.quantity}x {item.product.product_name}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-end">
                    <h1 className="text-gray-600">
                      ${order.total_amount.toFixed(2)}
                    </h1>
                    <p className="text-sm font-semibold text-gray-600">
                      {convertToAMPM(order.order_time)}
                    </p>
                  </div>
                </div>
              ))}
        </div>

        {/* Right: Best Selling Chart */}
        <BestSelling loading={loading} products={products} />
      </div>
    </div>
  );
}

export default Dashboard;
