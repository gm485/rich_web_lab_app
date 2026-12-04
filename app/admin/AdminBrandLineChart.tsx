"use client";

import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { BrandStockDatum } from "./AdminBrandBarChart";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function AdminBrandLineChart({ data }: { data: BrandStockDatum[] }) {
  const chartData = {
    labels: data.map(({ brand }) => brand),
    datasets: [
      {
        label: "Laptops in stock",
        data: data.map(({ count }) => count),
        borderColor: "#15803d",
        backgroundColor: "rgba(21, 128, 61, 0.16)",
        pointBackgroundColor: "#15803d",
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.25,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: "bottom" as const },
      tooltip: { enabled: true },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0, stepSize: 1 },
      },
    },
  };

  return (
    <div className="adminChartPlot" role="img" aria-label="Line chart showing laptop quantities by brand">
      <Line data={chartData} options={options} />
    </div>
  );
}
