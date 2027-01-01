import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ChartType } from "@/hooks/use-chart-type";
import { ChartArea, ChartColumn, ChartLine } from "lucide-react";

const options = [
  { value: "bar", label: "Bar", icon: ChartColumn },
  { value: "line", label: "Line", icon: ChartLine },
  { value: "area", label: "Area", icon: ChartArea },
];

interface ChartTypeTabsProps {
  value: ChartType;
  onChange: (type: ChartType) => void;
}

// pilihan model grafik
export default function ChartTypeTabs({ value, onChange }: ChartTypeTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as ChartType)}>
      <TabsList aria-label="Chart type">
        {options.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} value={value} className="px-2">
            <Icon />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
