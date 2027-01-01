// colorName yang disimpan di database -> class tailwind
// class nya harus ditulis lengkap, supaya terbaca oleh tailwind
export const COLOR_CLASS = {
  pink: "bg-pink-600",
  red: "bg-red-600",
  orange: "bg-orange-600",
  green: "bg-green-600",
  teal: "bg-teal-600",
  blue: "bg-blue-600",
  purple: "bg-purple-600",
  gray: "bg-gray-600",
} as const;

export type ColorName = keyof typeof COLOR_CLASS;

export const colorNameList = Object.keys(COLOR_CLASS) as ColorName[];

// warna yang tidak ada di daftar memakai warna primary
export const getColorClass = (colorName: string): string =>
  COLOR_CLASS[colorName as ColorName] ?? "bg-primary";

// warna yang sama dalam bentuk nilai css, untuk grafik
export const getColorValue = (colorName: string): string =>
  colorName in COLOR_CLASS
    ? `var(--color-${colorName}-600)`
    : "var(--primary)";
