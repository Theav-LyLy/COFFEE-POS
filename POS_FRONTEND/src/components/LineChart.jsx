import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function SalesOverviewChart({ period = "daily" }) {
  const [chartData, setChartData] = useState({
    labels: [],
    sales: [],
    orders: [],
  });

  useEffect(() => {
    fetchChartData();
  }, [period]);

  const fetchChartData = async () => {
    try {
      const response = await api.get(`/sales-chart?period=${period}`);
      setChartData(response.data);
    } catch (err) {
      console.error("Error fetching chart data:", err);
    }
  };

  const maxSales = Math.max(...chartData.sales, 0);
  const maxOrders = Math.max(...chartData.orders, 0);

  // Calculate dynamic steps
  const salesStep = Math.ceil(maxSales / 5 / 50) * 50 || 50; // jumps like 0, 50, 100, 150, ...
  const orderStep = Math.ceil(maxOrders / 5 / 2) * 2 || 2; // jumps like 0, 2, 4, 6, ...

  const data = {
    labels: chartData.labels,
    datasets: [
      {
        label: "Sales ($)",
        data: chartData.sales,
        borderColor: "#4F8BFF",
        backgroundColor: "rgba(79, 139, 255, 0.15)", // soft gradient
        fill: true,
        pointBackgroundColor: "#FFF",
        pointBorderColor: "#4F8BFF",
        yAxisID: "y1",
      },
      {
        label: "Orders",
        data: chartData.orders,
        borderColor: "#FF4D4D",
        backgroundColor: "rgba(255, 77, 77, 0.15)",
        fill: true,
        pointBackgroundColor: "#FFF",
        pointBorderColor: "#FF4D4D",
        yAxisID: "y2",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "bottom" },
      tooltip: { enabled: true },
    },
    scales: {
      x: {
        grid: { color: "rgba(0,0,0,0.05)" },
        ticks: { autoSkip: true, maxTicksLimit: 12 },
      },

      y1: {
        position: "left",
        beginAtZero: true,
        ticks: {
          stepSize: salesStep,
        },
      },

      y2: {
        position: "right",
        beginAtZero: true,
        grid: { display: false },
        ticks: {
          stepSize: orderStep,
        },
      },
    },
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow-md">
      <h2 className="text-xl font-semibold text-gray-800">Sales Overview</h2>
      <p className="text-sm text-gray-500 mb-4">
        {period.charAt(0).toUpperCase() + period.slice(1)} sales and orders
      </p>
      <div className="h-[350px]">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
