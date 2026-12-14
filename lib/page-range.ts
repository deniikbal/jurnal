/**
 * Daftar nomor halaman yang dipangkas: selalu tampilkan halaman pertama,
 * terakhir, dan tetangga halaman aktif, dengan elipsis sebagai pengganti
 * rentang yang dilewati.
 *
 * `page` dan `total` berbasis 1.
 */
export function pageRange(
  page: number,
  total: number
): (number | "ellipsis")[] {
  const range: (number | "ellipsis")[] = []
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - page) <= 1) {
      range.push(p)
    } else if (range[range.length - 1] !== "ellipsis") {
      range.push("ellipsis")
    }
  }
  return range
}
