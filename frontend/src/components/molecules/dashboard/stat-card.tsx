import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: string;
}

export default function StatCard({ label, value }: StatCardProps) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm text-muted-foreground">{label}</p>
        {/* angka yang panjang turun ke baris baru, supaya tidak terpotong */}
        <p className="mt-1 text-base font-semibold wrap-break-word sm:text-2xl xl:text-xl">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
