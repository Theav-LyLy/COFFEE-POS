import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { fetchOrdersChart } from "../services/orderApi";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler // <- register Filler
);

export default function OrdersLineChart({ period = "daily" }) {
  const [chartData, setChartData] = useState({
    labels: [],
    orders: [],
  });

  useEffect(() => {
    fetchChartData();
  }, [period]);

  const fetchChartData = async () => {
    try {
      const response = await fetchOrdersChart(period);
      setChartData(response.data);
    } catch (err) {
      console.error("Error fetching chart data:", err);
    }
  };

  const maxOrders =
    chartData.orders.length > 0 ? Math.max(...chartData.orders) : 0;
  const orderStep = Math.ceil(maxOrders / 5 / 2) * 2 || 2;

  const data = {
    labels: chartData.labels,
    datasets: [
      {
        label: "Orders",
        data: chartData.orders,
        borderColor: "#08CB00",
        backgroundColor: "rgb(8, 203, 0, 0.20)",
        fill: true,
        tension: .5,
        pointBackgroundColor: "#FFF",
        pointBorderColor: "#08CB00",
        yAxisID: "y1",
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
        grid: { display: true },
        ticks: { stepSize: orderStep },
      },
    },
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow-md">
      <h2 className="text-xl font-semibold text-gray-800">Sales Overview</h2>
      <p className="text-sm text-gray-500 mb-4">
        {period.charAt(0).toUpperCase() + period.slice(1)} orders
      </p>
      <div className="h-[350px]">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
