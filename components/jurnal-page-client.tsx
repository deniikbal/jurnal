"use client"

import { useMemo, useState } from "react"
import { UserCheckIcon } from "lucide-react"

import { RekapKehadiranClient } from "@/components/kehadiran/rekap-kehadiran-client"
import { GradeRecap } from "@/components/grade-recap"
import { JurnalReportSection } from "@/components/jurnal/jurnal-report-section"
import { JurnalScheduleList } from "@/components/jurnal/jurnal-schedule-list"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const dayMap = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"]
const dayLabel: Record<string, string> = {
  minggu: "Min",
  senin: "Sen",
  selasa: "Sel",
  rabu: "Rab",
  kamis: "Kam",
  jumat: "Jum",
  sabtu: "Sab",
}
const dayFull: Record<string, string> = {
  minggu: "Minggu",
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
}

function today() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
}

function getDayName(date: string) {
  return dayMap[new Date(`${date}T00:00:00`).getDay()]
}

function startOfWeek(date: string) {
  const d = new Date(`${date}T00:00:00`)
  const offset = d.getDay() === 0 ? -6 : 1 - d.getDay()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function addDays(date: string, n: number) {
  const d = new Date(`${date}T00:00:00`)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function formatLongDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

function formatChipDate(date: string) {
  const [year, month, day] = date.split("-")
  return `${day}-${month}-${year}`
}

export type Schedule = {
  id: string
  day: string
  jamKe: number
  startTime: string
  endTime: string
  subjectId: string
  classroomId: string
}
export type Subject = { id: string; name: string; kode: string | null }
export type Classroom = { id: string; name: string }
export type Journal = {
  id: string
  scheduleId: string
  date: string
  jamKe: number
  startTime: string
  endTime: string
  subjectName: string
  subjectKode: string | null
  classroomId: string
  classroomName: string
  materi: string
  kegiatan: string
  catatan: string | null
}
export type Student = {
  id: string
  name: string
  nis: string | null
  classroomId: string
  status: "aktif" | "keluar"
}
export type Attendance = {
  scheduleId: string
  date: string
  siswaId: string
  status: "hadir" | "sakit" | "izin" | "alfa"
}
export type GradeWeight = {
  id: string
  name: string
  weight: number
  subjectId: string
  status: string
}
export type Assessment = {
  id: string
  title: string
  description: string | null
  date: string | null
  gradeWeightId: string
  gradeWeightName: string
  classroomId: string
  subjectId: string
}
export type Grade = { assessmentId: string; siswaId: string; score: number }

export type JurnalPageClientProps = {
  schedules: Schedule[]
  subjects: Subject[]
  classrooms: Classroom[]
  journals: Journal[]
  students: Student[]
  attendances: Attendance[]
  grades: Grade[]
  gradeWeights: GradeWeight[]
  assessments: Assessment[]
}

export function JurnalPageClient({
  schedules,
  subjects,
  classrooms,
  journals,
  students,
  attendances,
  grades,
  gradeWeights,
  assessments,
}: JurnalPageClientProps) {
  const [date, setDate] = useState(today)
  const [tab, setTab] = useState<"input" | "laporan" | "rekap" | "rekap-kehadiran">("input")

  const selectedDay = getDayName(date)
  const todayDate = useMemo(() => today(), [])
  const weekStart = useMemo(() => startOfWeek(date), [date])
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  )

  const schedulesToday = useMemo(
    () =>
      schedules
        .filter((s) => s.day === selectedDay)
        .sort(
          (a, b) => a.jamKe - b.jamKe || a.startTime.localeCompare(b.startTime)
        ),
    [schedules, selectedDay]
  )

  const journalsToday = useMemo(
    () => journals.filter((j) => j.date === date),
    [journals, date]
  )

  const filledSchedules = useMemo(
    () =>
      schedulesToday.filter((s) =>
        journalsToday.some((j) => j.scheduleId === s.id)
      ).length,
    [schedulesToday, journalsToday]
  )
  const pendingSessions = schedulesToday.length - filledSchedules

  const studentsByClassroom = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of students) {
      if (s.status !== "aktif") continue
      map.set(s.classroomId, (map.get(s.classroomId) ?? 0) + 1)
    }
    return map
  }, [students])

  const attendanceBySchedule = useMemo(() => {
    const map = new Map<string, Attendance[]>()
    for (const a of attendances) {
      if (a.date !== date) continue
      const list = map.get(a.scheduleId) ?? []
      list.push(a)
      map.set(a.scheduleId, list)
    }
    return map
  }, [attendances, date])

  const attendanceSummary = useMemo(() => {
    const counts = { hadir: 0, sakit: 0, izin: 0, alfa: 0 }
    for (const list of attendanceBySchedule.values()) {
      for (const a of list) counts[a.status] += 1
    }
    return counts
  }, [attendanceBySchedule])

  const attendanceTotal =
    attendanceSummary.hadir +
    attendanceSummary.sakit +
    attendanceSummary.izin +
    attendanceSummary.alfa
  const hadirRate =
    attendanceTotal > 0
      ? Math.round((attendanceSummary.hadir / attendanceTotal) * 100)
      : 0

  const schedulesPerDayName = useMemo(() => {
    const counts = new Map<string, number>()
    for (const s of schedules) {
      counts.set(s.day, (counts.get(s.day) ?? 0) + 1)
    }
    return counts
  }, [schedules])

  const ringkasan = [
    { label: "Sesi", value: String(schedulesToday.length).padStart(2, "0") },
    { label: "Terisi", value: String(filledSchedules).padStart(2, "0") },
    { label: "Kehadiran", value: attendanceTotal > 0 ? `${hadirRate}%` : "-" },
    { label: "Alfa", value: String(attendanceSummary.alfa).padStart(2, "0") },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 pt-2 pb-4">
      {/* Header halaman */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-2 font-mono text-[10px] leading-3.5 tracking-[0.08em] text-muted-foreground uppercase">
            <span className="size-1.5 rounded-[1px] bg-brand" aria-hidden />
            Jurnal Mengajar
          </p>
          <h1 className="text-lg leading-[26px] font-bold tracking-tight text-foreground sm:text-[22px] sm:leading-7">
            {formatLongDate(date)}
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-3 sm:self-start">
          <span
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              pendingSessions > 0 || schedulesToday.length === 0
                ? "border border-muted-foreground/70"
                : "bg-primary"
            )}
            aria-hidden
          />
          <span className="text-[12px] text-muted-foreground">
            {pendingSessions > 0
              ? `${pendingSessions} sesi belum diisi`
              : schedulesToday.length > 0
                ? "Semua sesi sudah diisi"
                : "Tidak ada sesi mengajar"}
          </span>
        </div>
      </header>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as typeof tab)}
        className="flex-col gap-4"
      >
        <TabsList
          variant="line"
          className="h-10 w-full justify-start gap-6 rounded-none border-b border-border p-0"
        >
          <TabsTrigger
            value="input"
            className="flex-none rounded-none border-x-0 border-t-0 border-b-2 border-transparent bg-transparent px-0 pt-1 pb-0 text-[13px] leading-none font-normal text-muted-foreground transition-colors hover:text-foreground data-[state=active]:border-brand data-[state=active]:text-foreground data-[state=active]:font-medium after:content-none"
          >
            Input jurnal
          </TabsTrigger>
          <TabsTrigger
            value="laporan"
            className="flex-none rounded-none border-x-0 border-t-0 border-b-2 border-transparent bg-transparent px-0 pt-1 pb-0 text-[13px] leading-none font-normal text-muted-foreground transition-colors hover:text-foreground data-[state=active]:border-brand data-[state=active]:text-foreground data-[state=active]:font-medium after:content-none"
          >
            Laporan
          </TabsTrigger>
          <TabsTrigger
            value="rekap"
            className="flex-none rounded-none border-x-0 border-t-0 border-b-2 border-transparent bg-transparent px-0 pt-1 pb-0 text-[13px] leading-none font-normal text-muted-foreground transition-colors hover:text-foreground data-[state=active]:border-brand data-[state=active]:text-foreground data-[state=active]:font-medium after:content-none"
          >
            Rekap nilai
          </TabsTrigger>
          <TabsTrigger
            value="rekap-kehadiran"
            className="gap-1.5 rounded-md px-2.5 text-xs data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
          >
            <UserCheckIcon className="size-3.5" />
            Rekap Kehadiran
          </TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_296px]">
            <div className="flex flex-col gap-4">
              {/* Rail tanggal */}
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3.5 sm:px-6">
                  <span className="text-[13px] font-medium text-foreground">
                    Pilih tanggal
                  </span>
                  <label className="relative inline-flex h-7 cursor-pointer items-center rounded-lg border border-border px-2.5 font-mono text-[11px] text-foreground transition-colors hover:bg-muted/60 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40">
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => {
                        if (e.target.value) setDate(e.target.value)
                      }}
                      aria-label="Pilih tanggal manual"
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                    <span className="pointer-events-none">
                      {formatChipDate(date)}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setDate(todayDate)}
                    disabled={date === todayDate}
                    className="rounded-md px-1 py-0.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
                  >
                    Hari ini
                  </button>

                  <div className="ml-auto flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setDate(addDays(startOfWeek(date), -7))}
                      aria-label="Minggu sebelumnya"
                      className="hidden rounded-md px-1 py-0.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-block"
                    >
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      onClick={() => setDate(addDays(startOfWeek(date), -7))}
                      aria-label="Minggu sebelumnya"
                      className="inline-flex size-7 items-center justify-center rounded-lg border border-border text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:hidden"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => setDate(addDays(startOfWeek(date), 7))}
                      aria-label="Minggu berikutnya"
                      className="hidden rounded-md px-1 py-0.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-block"
                    >
                      Berikutnya
                    </button>
                    <button
                      type="button"
                      onClick={() => setDate(addDays(startOfWeek(date), 7))}
                      aria-label="Minggu berikutnya"
                      className="inline-flex size-7 items-center justify-center rounded-lg border border-border text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:hidden"
                    >
                      ›
                    </button>
                  </div>
                </div>

                <div className="h-px bg-border" aria-hidden />

                <div className="grid grid-cols-7 gap-1 p-3 sm:p-4">
                  {weekDays.map((dayDate) => {
                    const dayName = getDayName(dayDate)
                    const sessionCount = schedulesPerDayName.get(dayName) ?? 0
                    const isActive = dayDate === date
                    return (
                      <button
                        key={dayDate}
                        type="button"
                        onClick={() => setDate(dayDate)}
                        aria-pressed={isActive}
                        aria-current={
                          dayDate === todayDate ? "date" : undefined
                        }
                        className={cn(
                          "flex h-14 flex-col items-center gap-0.5 rounded-lg py-2 transition-colors sm:h-16",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        <span
                          className={cn(
                            "font-mono text-[8px] leading-3 tracking-[0.06em] uppercase sm:text-[9px]",
                            isActive
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          )}
                        >
                          {dayLabel[dayName]}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-[13px] leading-5 tabular-nums sm:text-[15px]",
                            isActive ? "font-bold" : "font-medium"
                          )}
                        >
                          {Number(dayDate.slice(8))}
                        </span>
                        {isActive ? (
                          <span className="font-mono text-[8px] leading-3 text-primary-foreground/80 sm:text-[9px]">
                            {sessionCount} sesi
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </div>

              <JurnalScheduleList
                date={date}
                schedules={schedulesToday}
                subjects={subjects}
                classrooms={classrooms}
                journals={journals}
                students={students}
                attendances={attendances}
                grades={grades}
                gradeWeights={gradeWeights}
                assessments={assessments}
                filledCount={filledSchedules}
              />
            </div>

            {/* Kolom ringkasan */}
            <div className="flex flex-col gap-4">
              <section className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="px-4 py-3.5 sm:px-6">
                  <h2 className="text-[13px] font-semibold text-foreground">
                    Ringkasan {dayFull[selectedDay]}
                  </h2>
                </div>
                <div className="h-px bg-border" aria-hidden />
                <div className="grid grid-cols-2 gap-px bg-border">
                  {ringkasan.map((cell) => (
                    <div key={cell.label} className="bg-card px-4 py-3">
                      <p className="font-mono text-[9px] leading-3 tracking-[0.08em] text-muted-foreground uppercase">
                        {cell.label}
                      </p>
                      <p className="mt-1 font-mono text-[20px] leading-6 font-bold tabular-nums text-foreground">
                        {cell.value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="px-4 py-3.5 sm:px-6">
                  <h2 className="text-[13px] font-semibold text-foreground">
                    Presensi {dayFull[selectedDay]}
                  </h2>
                </div>
                <div className="h-px bg-border" aria-hidden />

                {schedulesToday.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {schedulesToday.map((sesi) => {
                      const list = attendanceBySchedule.get(sesi.id) ?? []
                      const hadir = list.filter(
                        (a) => a.status === "hadir"
                      ).length
                      const total =
                        studentsByClassroom.get(sesi.classroomId) ?? 0
                      return (
                        <li
                          key={sesi.id}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6"
                        >
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {sesi.startTime}
                          </span>
                          <span
                            className={cn(
                              "font-mono text-[11px]",
                              list.length > 0
                                ? "text-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {list.length > 0
                              ? `${hadir}/${total} hadir`
                              : "belum diisi"}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="px-6 py-8 text-center text-[12px] text-muted-foreground">
                    Tidak ada sesi hari ini.
                  </p>
                )}
              </section>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="laporan">
          <JurnalReportSection journals={journals} classrooms={classrooms} />
        </TabsContent>

        <TabsContent value="rekap">
          <GradeRecap
            classrooms={classrooms}
            subjects={subjects}
            students={students}
            assessments={assessments}
            grades={grades}
            gradeWeights={gradeWeights}
          />
        </TabsContent>

        <TabsContent value="rekap-kehadiran">
          <RekapKehadiranClient
            attendances={attendances}
            students={students}
            classrooms={classrooms}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
