import {
  ChartColumn,
  DollarSign,
  Download,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import BarChart from "../components/BarChart";
import OrdersLineChart from "../components/OrdersLineChart";
import OutcomeLineChart from "../components/OutcomeLineChart";
import PieChart from "../components/PieChart";
import SalesLineChart from "../components/SalesLineChart";
import Header from "../layouts/Header";
import { fetchTotalCost } from "../services/inventoryApi";
import { fetchOrdersByPeriod, fetchSalesByPeriod } from "../services/orderApi";
import { fetchTotalSold } from "../services/productApi";

// ... import statements remain the same

function Report() {
  const [activeTab, setActiveTab] = useState("salesTrend");
  const [period, setPeriod] = useState("daily");
  const [totalSales, setTotalSales] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalSold, setTotalSold] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [salesChange, setSalesChange] = useState(0);
  const [ordersChange, setOrdersChange] = useState(0);
  const [productChange, setProductChange] = useState(0);
  const [outcomeChange, setOutcomeChange] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [salesRes, ordersRes, soldRes, costRes] = await Promise.all([
          fetchSalesByPeriod(period),
          fetchOrdersByPeriod(period),
          fetchTotalSold(period),
          fetchTotalCost(period),
        ]);

        setTotalSales(salesRes.data.total_sales);
        setSalesChange(salesRes.data.percentage_change);

        setTotalOrders(ordersRes.data.total_orders);
        setOrdersChange(ordersRes.data.percentage_change);

        setTotalSold(soldRes.data.total_sold);
        setProductChange(soldRes.data.percentage_change);

        setTotalCost(costRes.data.total_cost);
        setOutcomeChange(costRes.data.percentage_change);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [period]);

  const Skeleton = ({ height = "h-6", width = "w-full", className = "" }) => (
    <div
      className={`bg-gray-200 animate-pulse ${height} ${width} rounded ${className}`}
    />
  );

  return (
    <div>
      <Header />

      <div className="px-4">
        {/* Header Section */}
        <div className="bg-white px-6 py-2 rounded shadow mb-4">
          <div className="flex flex-wrap items-center justify-between">
            <div className="mb-4">
              <h1 className="text-lg">Sales Reports</h1>
              <p className="text-sm text-gray-500">
                Analytics and insights for your coffee shop
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="flex border border-blue-600 text-blue-600 w-full md:w-32 p-2 rounded-md bg-transparent cursor-pointer"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <button className="flex gap-2 border border-red-600 text-red-600 w-full md:w-fit p-2 rounded-md hover:bg-red-600 hover:text-white transition-all">
                <Download /> Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
          {/* Income */}
          <div className="bg-white p-6 rounded">
            <div className="flex items-center justify-between">
              <h1>Income</h1>
              <div className="bg-green-600 text-white p-1 rounded">
                <DollarSign />
              </div>
            </div>
            {loading ? (
              <>
                <Skeleton height="h-8" width="w-32" className="mb-2" />
                <Skeleton height="h-4" width="w-24" />
              </>
            ) : (
              <div>
                <h1 className="text-xl font-bold">
                  $ {totalSales.toLocaleString()}
                </h1>
                <div
                  className={`flex gap-2 items-center text-sm ${
                    salesChange >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {salesChange >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {salesChange >= 0 ? `+${salesChange}%` : `${salesChange}%`}{" "}
                  from{" "}
                  {period === "daily"
                    ? "yesterday"
                    : period === "weekly"
                    ? "last week"
                    : period === "monthly"
                    ? "last month"
                    : "last year"}
                </div>
              </div>
            )}
          </div>

          {/* Total Orders */}
          <div className="bg-white p-6 rounded">
            <div className="flex items-center justify-between">
              <h1>Total Orders</h1>
              <div className="bg-blue-600 text-white p-1 rounded">
                <ShoppingCart />
              </div>
            </div>
            {loading ? (
              <Skeleton height="h-8" width="w-16" />
            ) : (
              <h1 className="text-xl font-bold">{totalOrders}</h1>
            )}
            {loading ? (
              <Skeleton height="h-4" width="w-20" className="mt-1" />
            ) : (
              <span
                className={`flex gap-2 items-center text-sm ${
                  ordersChange >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {ordersChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {ordersChange >= 0 ? `+${ordersChange}%` : `${ordersChange}%`}{" "}
                from{" "}
                {period === "daily"
                  ? "yesterday"
                  : period === "weekly"
                  ? "last week"
                  : period === "monthly"
                  ? "last month"
                  : "last year"}
              </span>
            )}
          </div>

          {/* Total Sold Product */}
          <div className="bg-white p-6 rounded">
            <div className="flex items-center justify-between">
              <h1>Total Sold Product</h1>
              <div className="bg-amber-600 text-white p-1 rounded">
                <ChartColumn />
              </div>
            </div>
            {loading ? (
              <Skeleton height="h-8" width="w-16" />
            ) : (
              <h1 className="text-xl font-bold">{totalSold}</h1>
            )}
            {loading ? (
              <Skeleton height="h-4" width="w-20" className="mt-1" />
            ) : (
              <span
                className={`flex gap-2 items-center text-sm ${
                  productChange >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {productChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {productChange >= 0
                  ? `+${productChange}%`
                  : `${productChange}%`}{" "}
                from{" "}
                {period === "daily"
                  ? "yesterday"
                  : period === "weekly"
                  ? "last week"
                  : period === "monthly"
                  ? "last month"
                  : "last year"}
              </span>
            )}
          </div>

          {/* Outcome */}
          <div className="bg-white p-6 rounded">
            <div className="flex items-center justify-between">
              <h1>Outcome</h1>
              <div className="bg-red-600 text-white p-1 rounded">
                <DollarSign />
              </div>
            </div>
            {loading ? (
              <Skeleton height="h-8" width="w-32" />
            ) : (
              <h1 className="text-xl font-bold">$ {totalCost}</h1>
            )}
            {loading ? (
              <Skeleton height="h-4" width="w-24" className="mt-1" />
            ) : (
              <span
                className={`flex gap-2 items-center text-sm ${
                  outcomeChange > 0 ? "text-red-600" : "text-green-600"
                }`}
              >
                {outcomeChange > 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {Math.abs(outcomeChange)}%{" "}
                {outcomeChange >= 0 ? "more than" : "less than"}{" "}
                {period === "daily"
                  ? "yesterday"
                  : period === "weekly"
                  ? "last week"
                  : period === "monthly"
                  ? "last month"
                  : "last year"}
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex justify-between bg-gray-300 p-1.5 rounded-md text-center">
          {["salesTrend", "ordersTrend", "outcomeTrend", "categories"].map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full p-2 rounded-md transition ${
                  activeTab === tab
                    ? "bg-white"
                    : "bg-transparent text-gray-600"
                }`}
              >
                {tab === "salesTrend"
                  ? "Sales Trend"
                  : tab === "ordersTrend"
                  ? "Orders Trend"
                  : tab === "outcomeTrend"
                  ? "Outcome Trend"
                  : "Categories"}
              </button>
            )
          )}
        </div>

        {/* Charts */}
        <div className="mt-4">
          {activeTab === "salesTrend" && <SalesLineChart period={period} />}
          {activeTab === "ordersTrend" && <OrdersLineChart period={period} />}
          {activeTab === "outcomeTrend" && <OutcomeLineChart period={period} />}
          {activeTab === "categories" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PieChart period={period} />
              <BarChart period={period} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Report;
