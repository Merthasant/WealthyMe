import { useState } from "react";

const chartTypeList = ["bar", "line", "area"] as const;
export type ChartType = (typeof chartTypeList)[number];

const storageKey = "dashboard-chart-type";

// model grafik terakhir diingat di browser, seperti tema gelap dan terang
export const useChartType = () => {
  const [chartType, setChartType] = useState<ChartType>(
    () =>
      chartTypeList.find((type) => type === localStorage.getItem(storageKey)) ??
      "bar",
  );

  const handleChange = (type: ChartType) => {
    localStorage.setItem(storageKey, type);
    setChartType(type);
  };

  return [chartType, handleChange] as const;
};
