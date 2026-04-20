import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import { fetchCategorySales } from "../services/productApi";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BarChart = ({ period }) => {
  const [categoryData, setCategoryData] = useState([]);

  useEffect(() => {
    const CategorySalesChart = async () => {
      try {
        const res = await fetchCategorySales(period);
        setCategoryData(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    if (period) CategorySalesChart();
  }, [period]);

  const data = {
    labels: categoryData.map((c) => c.category),
    datasets: [
      {
        label: "Sales ($)",
        data: categoryData.map((c) => c.sales),
        backgroundColor: "rgba(59, 130, 246, 0.6)",
        borderColor: "rgb(37, 99, 235)",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false, position: "bottom" },
      title: { display: false, text: "Category Sales Overview" },
    },
  };

  return (
    <div className="bg-white shadow-md rounded-2xl px-4 py-5">
      <h2 className="text-xl font-semibold text-gray-700">
        Category Performance
      </h2>
      <p className="mb-2 text-sm text-gray-600">
        Comparison of category sales volume
      </p>
      <Bar data={data} className="h-full" options={options} />
    </div>
  );
};

export default BarChart;
