"use client"

import { AttendanceDialog } from "@/components/attendance-dialog"
import { GradeDialog } from "@/components/grade-dialog"
import { JournalDialog } from "@/components/journal-dialog"

import { subjectToneClass } from "@/lib/subject-tone"
import { cn } from "@/lib/utils"
import type {
  Assessment,
  Attendance,
  Classroom,
  Grade,
  GradeWeight,
  Journal,
  Schedule,
  Student,
  Subject,
} from "@/components/jurnal-page-client"

type Props = {
  date: string
  schedules: Schedule[]
  subjects: Subject[]
  classrooms: Classroom[]
  journals: Journal[]
  students: Student[]
  attendances: Attendance[]
  grades: Grade[]
  gradeWeights: GradeWeight[]
  assessments: Assessment[]
  /** Jumlah sesi yang sudah terisi jurnal (untuk penghitung di header). */
  filledCount: number
}

const rowButtonClass = "h-11 px-3 text-xs sm:h-9 sm:w-auto sm:text-[11px]"

export function JurnalScheduleList({
  date,
  schedules,
  subjects,
  classrooms,
  journals,
  students,
  attendances,
  grades,
  gradeWeights,
  assessments,
  filledCount,
}: Props) {
  const subjectById = new Map(subjects.map((s) => [s.id, s]))
  const classroomById = new Map(classrooms.map((c) => [c.id, c]))

  const collator = new Intl.Collator("id-ID", {
    numeric: true,
    sensitivity: "base",
  })

  const studentsByClassroom = new Map<string, Student[]>()
  for (const s of students.filter((s) => s.status === "aktif")) {
    const list = studentsByClassroom.get(s.classroomId) ?? []
    list.push(s)
    studentsByClassroom.set(s.classroomId, list)
  }

  const attendancesOnDate = attendances.filter((a) => a.date === date)
  const attendanceBySchedule = new Map<string, Attendance[]>()
  for (const a of attendancesOnDate) {
    const list = attendanceBySchedule.get(a.scheduleId) ?? []
    list.push(a)
    attendanceBySchedule.set(a.scheduleId, list)
  }

  const assessmentsByKey = new Map<string, Assessment[]>()
  for (const a of assessments) {
    const key = `${a.classroomId}:${a.subjectId}`
    const list = assessmentsByKey.get(key) ?? []
    list.push(a)
    assessmentsByKey.set(key, list)
  }

  const scoresByAssessment = new Map<string, Record<string, number>>()
  for (const g of grades) {
    const scores = scoresByAssessment.get(g.assessmentId) ?? {}
    scores[g.siswaId] = g.score
    scoresByAssessment.set(g.assessmentId, scores)
  }

  const weightsBySubject = new Map<string, GradeWeight[]>()
  for (const w of gradeWeights.filter((w) => w.status === "aktif")) {
    const list = weightsBySubject.get(w.subjectId) ?? []
    list.push(w)
    weightsBySubject.set(w.subjectId, list)
  }

  const journalsToday = journals.filter((j) => j.date === date)
  const journalBySchedule = new Map(journalsToday.map((j) => [j.scheduleId, j]))

  if (schedules.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
        <p className="text-[13px] font-medium text-foreground">
          Tidak ada sesi mengajar
        </p>
        <p className="mx-auto mt-1 max-w-md text-[12px] text-muted-foreground">
          Pilih hari lain di pemilih tanggal, atau tambahkan jadwal mengajar
          terlebih dahulu.
        </p>
      </div>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <h2 className="text-sm font-semibold text-foreground">Sesi hari ini</h2>
        <span className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
          {filledCount} dari {schedules.length} terisi
        </span>
      </div>
      <div className="h-px bg-border" aria-hidden />

      <ul className="divide-y divide-border">
        {schedules.map((schedule) => {
          const subject = subjectById.get(schedule.subjectId)
          const classroom = classroomById.get(schedule.classroomId)
          const journal = journalBySchedule.get(schedule.id)
          const scheduleAttendances = attendanceBySchedule.get(schedule.id) ?? []
          const scheduleWeights = weightsBySubject.get(schedule.subjectId) ?? []

          // Sengaja tanpa useMemo: nilai ini dihitung di dalam map, dan hook
          // tidak boleh dipanggil di dalam loop (jumlah sesi berubah saat
          // tanggal diganti, yang membuat urutan hook ikut berubah).
          const subjectClassrooms = classrooms.filter((c) =>
            schedules.some(
              (s) =>
                s.subjectId === schedule.subjectId && s.classroomId === c.id
            )
          )
          const studentCountsByClassroom: Record<string, number> = {}
          for (const c of subjectClassrooms) {
            studentCountsByClassroom[c.id] = (
              studentsByClassroom.get(c.id) ?? []
            ).length
          }
          const isFilled = !!journal

          const classStudents = (
            studentsByClassroom.get(schedule.classroomId) ?? []
          )
            .slice()
            .sort((a, b) => collator.compare(a.name, b.name))
          const attendanceStatuses = Object.fromEntries(
            scheduleAttendances.map((a) => [a.siswaId, a.status])
          )
          const hadirCount = scheduleAttendances.filter(
            (a) => a.status === "hadir"
          ).length
          const scheduleAssessments = (
            assessmentsByKey.get(
              `${schedule.classroomId}:${schedule.subjectId}`
            ) ?? []
          )
            .slice()
            .sort((a, b) =>
              (a.date ?? "").localeCompare(b.date ?? "") ||
              collator.compare(a.title, b.title)
            )
          const scheduleScoresByAssessment = Object.fromEntries(
            scheduleAssessments.map((a) => [
              a.id,
              scoresByAssessment.get(a.id) ?? {},
            ])
          )
          const allSubjectAssessments = assessments.filter(
            (a) => a.subjectId === schedule.subjectId
          )

          return (
            <li
              key={schedule.id}
              className="flex flex-col gap-1.5 px-4 py-3 sm:px-6 lg:grid lg:grid-cols-[auto_54px_minmax(0,210px)_minmax(0,160px)_auto] lg:items-center lg:gap-4"
            >
              {/* Waktu + jam */}
              <div className="flex items-center justify-between gap-3 lg:contents">
                <span className="flex flex-col lg:w-[96px]">
                  <span className="font-mono text-[12px] leading-4.5 tabular-nums text-foreground">
                    {schedule.startTime}
                  </span>
                  <span className="font-mono text-[10px] leading-3.5 text-muted-foreground">
                    s.d. {schedule.endTime}
                  </span>
                </span>
                <span className="inline-flex h-5 items-center rounded-full bg-secondary px-2.5 font-mono text-[9px] text-secondary-foreground">
                  JAM {String(schedule.jamKe).padStart(2, "0")}
                </span>
              </div>

              {/* Mapel + meta kelas */}
              <span className="flex min-w-0 items-start gap-2 lg:items-center lg:w-[210px]">
                <span
                  className={cn(
                    "subject-dot mt-1 size-2 shrink-0 rounded-full lg:mt-0",
                    subjectToneClass(schedule.subjectId)
                  )}
                  aria-hidden
                />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] leading-[18px] font-medium text-foreground">
                    {subject?.name ?? "Mapel tidak ditemukan"}
                  </span>
                  <span className="block truncate font-mono text-[10px] leading-[14px] text-muted-foreground">
                    {classroom?.name ?? "?"}
                    {scheduleAttendances.length > 0
                      ? ` · ${hadirCount}/${classStudents.length} hadir`
                      : ""}
                  </span>
                </span>
              </span>

              {/* Materi */}
              <span
                className={cn(
                  "truncate text-[12px] leading-[18px]",
                  isFilled ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {isFilled ? journal.materi || journal.kegiatan : "Belum diisi"}
              </span>

              {/* Aksi */}
              <div className="grid grid-cols-2 gap-2 lg:flex lg:justify-end">
                <JournalDialog
                  date={date}
                  schedule={schedule}
                  subjectName={subject?.name ?? "Mapel tidak ditemukan"}
                  classroomName={classroom?.name ?? "Kelas tidak ditemukan"}
                  journal={journal}
                  historyJournals={journals.filter(
                    (j) => j.classroomId === schedule.classroomId
                  )}
                  triggerLabel={journal ? "Ubah jurnal" : "Isi jurnal"}
                  triggerVariant={journal ? "outline" : "default"}
                  triggerClassName={cn(
                    rowButtonClass,
                    "col-span-2 sm:col-span-1"
                  )}
                />
                <AttendanceDialog
                  date={date}
                  schedule={schedule}
                  subjectName={subject?.name ?? "Mapel tidak ditemukan"}
                  classroomName={classroom?.name ?? "Kelas tidak ditemukan"}
                  students={classStudents}
                  statuses={attendanceStatuses}
                  triggerLabel="Presensi"
                  triggerVariant="outline"
                  triggerClassName={rowButtonClass}
                />
                <GradeDialog
                  schedule={schedule}
                  subjectName={subject?.name ?? "Mapel tidak ditemukan"}
                  classroomName={classroom?.name ?? "Kelas tidak ditemukan"}
                  students={classStudents}
                  weights={scheduleWeights}
                  assessments={scheduleAssessments}
                  scoresByAssessment={scheduleScoresByAssessment}
                  allClassrooms={subjectClassrooms}
                  allAssessments={allSubjectAssessments}
                  studentCountsByClassroom={studentCountsByClassroom}
                  allScoresByAssessment={Object.fromEntries(
                    scoresByAssessment
                  )}
                  triggerLabel="Nilai"
                  triggerVariant="outline"
                  triggerClassName={rowButtonClass}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
