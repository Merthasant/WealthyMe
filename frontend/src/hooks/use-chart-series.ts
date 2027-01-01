import { useState } from "react";

// isi grafik, urutannya sama di tombol, tooltip dan grafik
export const chartSeriesList = ["income", "expense", "balance"] as const;
export type ChartSeries = (typeof chartSeriesList)[number];

const storageKey = "dashboard-chart-series";

// yang disimpan adalah yang tampil, contoh: "income,balance"
const getSavedSeries = (): ChartSeries[] => {
  const saved = localStorage.getItem(storageKey)?.split(",") ?? [];
  const series = chartSeriesList.filter((name) => saved.includes(name));
  return series.length > 0 ? series : [...chartSeriesList];
};

// income, expense dan balance yang tampil di grafik, diingat di browser
export const useChartSeries = () => {
  const [visibleSeries, setVisibleSeries] = useState(getSavedSeries);

  const toggleSeries = (name: ChartSeries) => {
    const next = chartSeriesList.filter((item) =>
      item === name ? !visibleSeries.includes(item) : visibleSeries.includes(item),
    );
    // minimal satu tetap tampil, supaya grafiknya tidak kosong
    if (next.length === 0) return;

    localStorage.setItem(storageKey, next.join(","));
    setVisibleSeries(next);
  };

  return [visibleSeries, toggleSeries] as const;
};
