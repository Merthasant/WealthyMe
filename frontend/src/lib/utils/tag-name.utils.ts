const MAX_LENGTH = 30;

// Ubah yang diketik user jadi nama tag seperti hashtag
// contoh: "#Makan Siang!" -> "makan-siang"
export const toTagName = (text: string): string =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}_-]/gu, "")
    .slice(0, MAX_LENGTH);

// Tambah tag dari yang diketik user, yang kosong atau sudah ada diabaikan
export const addTagName = (names: string[], text: string): string[] => {
  const name = toTagName(text);
  if (!name || names.includes(name)) return names;
  return [...names, name];
};
