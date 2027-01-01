const DAY_IN_MS = 24 * 60 * 60 * 1000;

// selisih timezone dengan UTC dalam milidetik, contoh Asia/Jakarta = 7 jam
const getTimezoneOffset = (timeZone: string, time: number) => {
  const date = new Date(time);
  const localTime = date.toLocaleString("en-US", { timeZone });
  const utcTime = date.toLocaleString("en-US", { timeZone: "UTC" });

  return Date.parse(`${localTime} UTC`) - Date.parse(`${utcTime} UTC`);
};

// jam 00:00 UTC diubah jadi jam 00:00 di tempat user, caranya dikurangi selisih timezone
// dihitung 2 kali, karena di beberapa negara selisihnya bisa berubah (DST)
const toUserMidnight = (timeInUtc: number, timeZone: string) => {
  const offset = getTimezoneOffset(timeZone, timeInUtc);
  return timeInUtc - getTimezoneOffset(timeZone, timeInUtc - offset);
};

// dari jam 00:00 seminggu yang lalu menurut timezone user, sampai sekarang
export const getLastWeekRange = (timeZone: string, now = Date.now()) => {
  // 1. tanggal hari ini di timezone user, format en-CA hasilnya "2026-12-28"
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone });

  // 2. mundur 7 hari, di sini jam 00:00 nya masih jam 00:00 UTC
  const startInUtc = Date.parse(today) - 7 * DAY_IN_MS;

  // 3. diubah jadi jam 00:00 di tempat user
  return [toUserMidnight(startInUtc, timeZone), now];
};

// awal bulan ini dan awal bulan depan menurut timezone user
export const getMonthRange = (timeZone: string, now = Date.now()) => {
  // contoh "2026-12-28" -> tahun 2026, bulan 12
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone });
  const [year, month] = today.split("-").map(Number);

  // bulan di Date.UTC mulai dari 0, jadi bulan ini month - 1 dan bulan depan month
  const start = Date.UTC(year, month - 1, 1);
  const end = Date.UTC(year, month, 1);

  return [toUserMidnight(start, timeZone), toUserMidnight(end, timeZone)];
};

export const isValidTimezone = (timeZone: string) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
};
