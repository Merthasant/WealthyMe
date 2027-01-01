/**
 * Ubah dan format angka mata uang.
 * Mendukung: IDR, USD, SGD, EUR
 *
 * Backend menyimpan uang dalam satuan terkecil:
 * IDR rupiah utuh (15000 = Rp15.000), sisanya sen (250 = $2.50)
 */

import type { CurrencyCode } from "../types/account.type";

// Setiap currency punya locale masing-masing biar formatnya sesuai kebiasaan
const LOCALE: Record<CurrencyCode, string> = {
  IDR: "id-ID",
  USD: "en-US",
  SGD: "en-US", // hasilnya "SGD 2.50", kalau en-SG "$2.50" sama seperti USD
  EUR: "de-DE",
};

// Jumlah angka di belakang koma
const DECIMALS: Record<CurrencyCode, number> = {
  IDR: 0,
  USD: 2,
  SGD: 2,
  EUR: 2,
};

// Dari yang diketik user ke satuan terkecil, contoh: 2.5 USD -> 250
function toMinorUnit(amount: number, currencyCode: CurrencyCode): number {
  return Math.round(amount * 10 ** DECIMALS[currencyCode]);
}

// Dari satuan terkecil ke angka yang dibaca user, contoh: 250 USD -> 2.5
function toMainUnit(amount: number, currencyCode: CurrencyCode): number {
  return amount / 10 ** DECIMALS[currencyCode];
}

// Kelipatan angka yang boleh diketik di input, IDR tidak boleh desimal
function getCurrencyStep(currencyCode: CurrencyCode): number {
  return toMainUnit(1, currencyCode);
}

// amount dalam satuan terkecil, langsung dari backend
function formatCurrency(amount: number, currencyCode: CurrencyCode): string {
  return new Intl.NumberFormat(LOCALE[currencyCode], {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: DECIMALS[currencyCode],
    maximumFractionDigits: DECIMALS[currencyCode],
  }).format(toMainUnit(amount, currencyCode));
}

// Versi pendek untuk angka di grafik, contoh: 1500000 IDR -> "Rp 1,5 jt"
function formatCompactCurrency(
  amount: number,
  currencyCode: CurrencyCode,
): string {
  return new Intl.NumberFormat(LOCALE[currencyCode], {
    style: "currency",
    currency: currencyCode,
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(toMainUnit(amount, currencyCode));
}

// Contoh pemakaian:
// formatCurrency(1500000, "IDR")   -> "Rp 1.500.000"
// formatCurrency(150000050, "USD") -> "$1,500,000.50"
// formatCurrency(250075, "SGD")    -> "SGD 2,500.75"
// formatCurrency(150000000, "EUR") -> "1.500.000,00 €"

export {
  formatCompactCurrency,
  formatCurrency,
  getCurrencyStep,
  toMainUnit,
  toMinorUnit,
};
