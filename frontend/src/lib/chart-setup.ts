import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Legend, Tooltip);

export const gridColor = "#e4e6f0";
export const tickColor = "#8890d2";
export const mutedColor = "#5860a8";
