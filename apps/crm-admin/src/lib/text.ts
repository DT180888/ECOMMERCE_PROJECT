/**
 * Normalize Vietnamese text for accent-insensitive search matching.
 * Converts đ/Đ -> d and strips combining diacritical marks.
 */
export function normalizeVi(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}
