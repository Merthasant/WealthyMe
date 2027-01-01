// batas persen untuk ganti warna health bar
const WARNING_PERCENT = 70;
const DANGER_PERCENT = 90;

// dibulatkan ke bawah, supaya 89.9% tidak tertulis 90% padahal warnanya masih kuning
export const getSpentPercent = (
  spentAmount: number,
  limitAmount: number,
): number => Math.floor((spentAmount / limitAmount) * 100);

// hijau -> kuning -> merah
export const getHealthClass = (percent: number): string => {
  if (percent >= DANGER_PERCENT) return "bg-red-600";
  if (percent >= WARNING_PERCENT) return "bg-yellow-500";
  return "bg-green-600";
};
