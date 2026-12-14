import { and, eq, gte, lte } from "drizzle-orm"
import * as XLSX from "xlsx"

import { verifySession } from "@/lib/dal"
import { db } from "@/lib/db"
import { attendance, siswa } from "@/lib/db/schema"

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const STATUS_LABEL = {
  hadir: "Hadir",
  sakit: "Sakit",
  izin: "Izin",
  alfa: "Alfa",
} as const

const collator = new Intl.Collator("id-ID", {
  numeric: true,
  sensitivity: "base",
})

// Export kehadiran rentang tanggal: satu sheet per kelas.
export async function GET(request: Request) {
  const session = await verifySession()
  const params = new URL(request.url).searchParams
  const from = params.get("from")?.trim() ?? ""
  const to = params.get("to")?.trim() ?? ""

  if (!DATE_RE.test(from) || !DATE_RE.test(to) || from > to)
    return new Response(
      "Rentang tanggal tidak valid: from dan to wajib YYYY-MM-DD, from <= to",
      { status: 400 },
    )

  const [rows, students] = await Promise.all([
    db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.userId, session.userId),
          gte(attendance.date, from),
          lte(attendance.date, to),
        ),
      ),
    db
      .select({ id: siswa.id, nis: siswa.nis, name: siswa.name })
      .from(siswa)
      .where(eq(siswa.userId, session.userId)),
  ])

  if (!rows.length)
    return new Response("Tidak ada data kehadiran pada rentang tanggal ini", {
      status: 404,
    })

  const studentById = new Map(students.map((item) => [item.id, item]))

  const byClassroom = new Map<string, typeof rows>()
  for (const row of rows) {
    const list = byClassroom.get(row.classroomName) ?? []
    list.push(row)
    byClassroom.set(row.classroomName, list)
  }

  const wb = XLSX.utils.book_new()
  const usedSheetNames = new Map<string, number>()

  function sheetName(base: string) {
    const clean =
      base.replace(/[[\]:*?/\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 31) ||
      "Kelas"
    const count = usedSheetNames.get(clean) ?? 0
    usedSheetNames.set(clean, count + 1)
    if (!count) return clean
    const suffix = ` (${count + 1})`
    return `${clean.slice(0, 31 - suffix.length)}${suffix}`
  }

  const classEntries = Array.from(byClassroom.entries()).toSorted(([a], [b]) =>
    collator.compare(a, b),
  )

  for (const [classroomName, classRows] of classEntries) {
    const data = classRows
      .toSorted(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.jamKe - b.jamKe ||
          collator.compare(a.startTime, b.startTime) ||
          collator.compare(
            studentById.get(a.siswaId)?.name ?? "",
            studentById.get(b.siswaId)?.name ?? "",
          ),
      )
      .map((row) => {
        const student = studentById.get(row.siswaId)
        return {
          Tanggal: row.date,
          Hari: row.day,
          "Jam ke": row.jamKe,
          Mapel: row.subjectName,
          Waktu: `${row.startTime}-${row.endTime}`,
          NIS: student?.nis ?? "",
          Nama: student?.name ?? "Siswa tidak ditemukan",
          Status: STATUS_LABEL[row.status],
        }
      })

    const ws = XLSX.utils.json_to_sheet(data)
    ws["!cols"] = [
      { wch: 12 },
      { wch: 8 },
      { wch: 7 },
      { wch: 28 },
      { wch: 13 },
      { wch: 14 },
      { wch: 28 },
      { wch: 8 },
    ]
    XLSX.utils.book_append_sheet(wb, ws, sheetName(classroomName))
  }

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer

  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename=kehadiran-${from}_${to}.xlsx`,
    },
  })
}
