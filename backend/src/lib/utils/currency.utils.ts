import { currencyType } from "@/generated/prisma/browser";

// nilai 1 unit utama (1 dollar, 1 euro, dst) dalam rupiah
const exchangeRates: Record<currencyType, bigint> = {
  USD: 17300n,
  IDR: 1n,
  SGD: 13550n,
  EUR: 20250n,
};

// jumlah satuan terkecil dalam 1 unit utama
// IDR disimpan rupiah utuh, sisanya disimpan dalam sen
const minorUnits: Record<currencyType, bigint> = {
  USD: 100n,
  IDR: 1n,
  SGD: 100n,
  EUR: 100n,
};

// pembagian bigint selalu memotong desimal (7n / 2n = 3n)
// jadi ditambah setengah pembagi dulu, supaya hasilnya dibulatkan ke yang terdekat
const divideRounded = (value: bigint, divider: bigint): bigint => {
  const half = divider / 2n;

  if (value < 0n) return (value - half) / divider;
  return (value + half) / divider;
};

// amount dan hasilnya selalu dalam satuan terkecil mata uangnya
export function convertCurrency(
  amount: bigint,
  from: currencyType,
  to: currencyType,
): bigint {
  if (from === to) return amount;

  // contoh $2 ke IDR: 200 sen * 17300 / 100 = 34600
  // perkalian dikerjakan dulu, supaya desimalnya tidak hilang di tengah jalan
  const value = amount * exchangeRates[from] * minorUnits[to];
  const divider = exchangeRates[to] * minorUnits[from];

  return divideRounded(value, divider);
}
