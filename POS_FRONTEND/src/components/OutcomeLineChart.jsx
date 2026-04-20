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
import { fetchOutcomeChart } from "../services/inventoryApi";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function OutcomeLineChart({ period = "daily" }) {
  const [chartData, setChartData] = useState({ labels: [], outcome: [] });

  useEffect(() => {
    fetchChartData();
  }, [period]);

  const fetchChartData = async () => {
    try {
      const response = await fetchOutcomeChart(period);
      setChartData(response.data);
      console.error("Error fetching outcome chart data:", err);
    } catch (err) {
      console.error("Error fetching chart data: ", err);
    }
  };

  const maxOutcome = Math.max(...chartData.outcome, 0);
  const outcomeStep = Math.ceil(maxOutcome / 5 / 2) * 2 || 2;

  const data = {
    labels: chartData.labels,
    datasets: [
      {
        label: "Outcome Cost",
        data: chartData.outcome,
        borderColor: "#EF4444",
        backgroundColor: "rgba(239, 68, 68, 0.2)",
        fill: true,
        tension: .5,
        pointBackgroundColor: "#FFF",
        pointBorderColor: "#EF4444",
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
      y: {
        beginAtZero: true,
        grid: { display: true },
        ticks: { stepSize: outcomeStep },
      },
    },
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow-md">
      <h2 className="text-xl font-semibold text-gray-800">Outcome Overview</h2>
      <p className="text-sm text-gray-500 mb-4">
        {period.charAt(0).toUpperCase() + period.slice(1)} outcome
      </p>
      <div className="h-[350px]">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
