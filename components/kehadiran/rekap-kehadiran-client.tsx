"use client"

import { useMemo, useState } from "react"
import { CalendarIcon } from "lucide-react"

import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { cn } from "@/lib/utils"
import type {
  Attendance,
  Classroom,
  Student,
} from "@/components/jurnal-page-client"

const STATUS_PRIORITY: Record<string, number> = {
  alfa: 3,
  sakit: 2,
  izin: 1,
  hadir: 0,
}
const STATUS_CLASS: Record<string, string> = {
  hadir: "text-emerald-700 dark:text-emerald-400",
  sakit: "text-amber-700 dark:text-amber-400",
  izin: "text-sky-700 dark:text-sky-400",
  alfa: "text-rose-700 dark:text-rose-400",
}

function formatDateShort(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "numeric",
  })
}

export function RekapKehadiranClient({
  attendances,
  students,
  classrooms,
}: {
  attendances: Attendance[]
  students: Student[]
  classrooms: Classroom[]
}) {
  const [kelasId, setKelasId] = useState("all")

  const studentById = new Map(students.map((s) => [s.id, s]))
  const classroomById = new Map(classrooms.map((c) => [c.id, c]))

  const filteredStudents = useMemo(() => {
    if (kelasId === "all") return students
    return students.filter((s) => s.classroomId === kelasId)
  }, [students, kelasId])

  const dates = useMemo(() => {
    const set = new Set<string>()
    for (const a of attendances) {
      const s = studentById.get(a.siswaId)
      if (!s) continue
      if (kelasId !== "all" && s.classroomId !== kelasId) continue
      set.add(a.date)
    }
    return Array.from(set).sort()
  }, [attendances, students, kelasId, studentById])

  const statusByKey = useMemo(() => {
    const map = new Map<string, string>()
    for (const a of attendances) {
      const s = studentById.get(a.siswaId)
      if (!s) continue
      if (kelasId !== "all" && s.classroomId !== kelasId) continue
      const key = `${a.siswaId}|${a.date}`
      const cur = map.get(key)
      if (!cur || STATUS_PRIORITY[a.status] > STATUS_PRIORITY[cur]) {
        map.set(key, a.status)
      }
    }
    return map
  }, [attendances, students, kelasId, studentById])

  if (filteredStudents.length === 0 || dates.length === 0) {
    return (
      <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        <div className="border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Rekap Kehadiran per Kelas
            </h2>
            <p className="text-xs text-muted-foreground">
              Matriks kehadiran siswa per tanggal.
            </p>
          </div>
          <Select
            value={kelasId}
            onValueChange={setKelasId}
          >
            <SelectTrigger
              className="w-[14rem] text-sm"
              aria-label="Pilih kelas"
            >
              <SelectValue placeholder="Semua kelas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua kelas</SelectItem>
              {classrooms.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Empty className="mx-4 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarIcon />
            </EmptyMedia>
            <EmptyTitle>Belum ada data kehadiran.</EmptyTitle>
          </EmptyHeader>
        </Empty>
      </section>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-medium text-foreground">
            Rekap Kehadiran per Kelas
          </h2>
          <p className="text-xs text-muted-foreground">
            Setiap kolom = satu tanggal, isi = status kehadiran siswa.
          </p>
        </div>
        <Select
          value={kelasId}
          onValueChange={setKelasId}
        >
          <SelectTrigger
            className="w-[14rem] text-sm"
            aria-label="Pilih kelas"
          >
            <SelectValue placeholder="Semua kelas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua kelas</SelectItem>
            {classrooms.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto border-b px-4">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10 text-center">No</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead className="w-16 text-center">NIS</TableHead>
              <TableHead className="w-20 text-center">Kelas</TableHead>
              {dates.map((date) => (
                <TableHead
                  key={date}
                  className="w-12 text-center text-xs font-medium text-foreground"
                >
                  {formatDateShort(date)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.map((s, i) => {
              const classroomName =
                classroomById.get(s.classroomId)?.name ?? "-"
              return (
                <TableRow key={s.id}>
                  <TableCell className="text-center text-xs text-muted-foreground tabular-nums pl-4">
                    {i + 1}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-foreground">
                    {s.name}
                    {s.nis ? (
                      <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
                        {s.nis}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-center text-xs text-muted-foreground tabular-nums">
                    {s.nis ?? "-"}
                  </TableCell>
                  <TableCell className="text-center text-xs text-muted-foreground">
                    {classroomName}
                  </TableCell>
                  {dates.map((date) => {
                    const status = statusByKey.get(`${s.id}|${date}`)
                    return (
                      <TableCell
                        key={date}
                        className={cn(
                          "text-center text-xs font-medium tabular-nums",
                          status ? STATUS_CLASS[status] : "text-muted-foreground"
                        )}
                      >
                        {status ? status.toUpperCase() : "–"}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
