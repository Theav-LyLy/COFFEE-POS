import { ArcElement, Chart as ChartJS, Legend, Title, Tooltip } from "chart.js";
import { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import { fetchCategorySales } from "../services/productApi";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

const PieChart = ({ period }) => {
  const [categoryData, setCategoryData] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetchCategorySales(period);
        setCategoryData(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    if (period) fetchProducts();
  }, [period]);

  const data = {
    labels: categoryData.map((c) => c.category),
    datasets: [
      {
        label: "Category Sales",
        data: categoryData.map((c) => c.sales),
        backgroundColor: [
          "rgba(59, 130, 246, 0.6)", // blue
          "rgba(34, 197, 94, 0.6)", // green
          "rgba(234, 179, 8, 0.6)", // yellow
          "rgba(244, 63, 94, 0.6)", // red
          "rgba(168, 85, 247, 0.6)", // purple
        ].slice(0, categoryData.length),
        borderColor: "white",
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "right" },
      title: { display: false, text: "Sales by Category" },
    },
  };

  return (
    <div className="bg-white shadow-md rounded-2xl p-4">
      <h2 className="text-xl font-semibold text-gray-700">Sales by Category</h2>
      <p className="mb-2 text-sm text-gray-600">
        Distribution of sales across product categories
      </p>
      <div className="h-72 mt-8">
        <Pie
          data={data}
          options={{
            ...options,
            maintainAspectRatio: false,
          }}
        />
      </div>
    </div>
  );
};

export default PieChart;
