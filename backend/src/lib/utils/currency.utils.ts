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

// pembagian bigint selalu memotong desimal, jadi dibulatkan manual ke yang terdekat
const divideRounded = (numerator: bigint, denominator: bigint): bigint => {
  const half = denominator / 2n;
  return numerator >= 0n
    ? (numerator + half) / denominator
    : (numerator - half) / denominator;
};

// amount dan hasilnya selalu dalam satuan terkecil mata uangnya
export function convertCurrency(
  amount: bigint,
  from: currencyType,
  to: currencyType,
): bigint {
  if (from === to) return amount;

  return divideRounded(
    amount * exchangeRates[from] * minorUnits[to],
    exchangeRates[to] * minorUnits[from],
  );
}
