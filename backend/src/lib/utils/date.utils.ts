const DAY_IN_MS = 24 * 60 * 60 * 1000;

// selisih waktu lokal timezone tersebut dengan UTC, dalam milidetik
const getTimezoneOffset = (timeZone: string, time: number) => {
  const seconds = Math.floor(time / 1000) * 1000;
  const local = new Date(seconds).toLocaleString("en-US", { timeZone });
  return new Date(`${local} UTC`).getTime() - seconds;
};

// dari jam 00:00 seminggu yang lalu menurut timezone user, sampai sekarang
// tidak bergantung pada timezone server
export const getLastWeekRange = (timeZone: string, now = Date.now()) => {
  const localNow = now + getTimezoneOffset(timeZone, now);
  const localStart =
    Math.floor(localNow / DAY_IN_MS) * DAY_IN_MS - 7 * DAY_IN_MS;

  // offset dihitung ulang, karena bisa berbeda kalau ada pergantian DST
  const offset = getTimezoneOffset(
    timeZone,
    localStart - getTimezoneOffset(timeZone, now),
  );
  return [localStart - offset, now];
};

export const isValidTimezone = (timeZone: string) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
};
