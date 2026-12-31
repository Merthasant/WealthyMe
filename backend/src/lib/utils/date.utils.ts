const DAY_IN_MS = 24 * 60 * 60 * 1000;

// selisih timezone dengan UTC dalam milidetik, contoh Asia/Jakarta = 7 jam
const getTimezoneOffset = (timeZone: string, time: number) => {
  const date = new Date(time);
  const localTime = date.toLocaleString("en-US", { timeZone });
  const utcTime = date.toLocaleString("en-US", { timeZone: "UTC" });

  return Date.parse(`${localTime} UTC`) - Date.parse(`${utcTime} UTC`);
};

// dari jam 00:00 seminggu yang lalu menurut timezone user, sampai sekarang
export const getLastWeekRange = (timeZone: string, now = Date.now()) => {
  // 1. tanggal hari ini di timezone user, format en-CA hasilnya "2026-12-28"
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone });

  // 2. mundur 7 hari, di sini jam 00:00 nya masih jam 00:00 UTC
  const startInUtc = Date.parse(today) - 7 * DAY_IN_MS;

  // 3. dikurangi selisih timezone, supaya jadi jam 00:00 di tempat user
  // dihitung 2 kali, karena di beberapa negara selisihnya bisa berubah (DST)
  const offset = getTimezoneOffset(timeZone, startInUtc);
  const start = startInUtc - getTimezoneOffset(timeZone, startInUtc - offset);

  return [start, now];
};

export const isValidTimezone = (timeZone: string) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
};
