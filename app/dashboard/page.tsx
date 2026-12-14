import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  getCurrentUser,
  getJournalsForCurrentUser,
  getKelasForCurrentUser,
  getSchedulesForCurrentUser,
  getSiswaForCurrentUser,
  getSubjectsForCurrentUser,
} from "@/lib/dal"
import { subjectToneClass } from "@/lib/subject-tone"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Dashboard",
}

const DAY_KEYS = [
  "minggu",
  "senin",
  "selasa",
  "rabu",
  "kamis",
  "jumat",
  "sabtu",
] as const

type DayKey = (typeof DAY_KEYS)[number]

function getGreeting(date: Date) {
  const hour = date.getHours()
  if (hour < 11) return "Selamat pagi"
  if (hour < 15) return "Selamat siang"
  if (hour < 18) return "Selamat sore"
  return "Selamat malam"
}

function isToday(isoDate: string, today: Date) {
  const d = new Date(isoDate)
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  )
}

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

function formatDateLong(date: Date) {
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

function formatDateShort(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  })
}

const quickActions = [
  {
    href: "/dashboard/jurnal",
    title: "Buat jurnal",
    hint: "Catat pembelajaran",
  },
  {
    href: "/dashboard/kehadiran",
    title: "Presensi",
    hint: "Isi absensi siswa",
  },
  {
    href: "/dashboard/jadwal",
    title: "Jadwal",
    hint: "Lihat jadwal mengajar",
  },
  {
    href: "/dashboard/siswa",
    title: "Data siswa",
    hint: "Kelola daftar siswa",
  },
]

export default async function DashboardPage() {
  const [
    user,
    daftarKelas,
    daftarSiswa,
    daftarMapel,
    daftarJurnal,
    daftarJadwal,
  ] = await Promise.all([
    getCurrentUser(),
    getKelasForCurrentUser(),
    getSiswaForCurrentUser(),
    getSubjectsForCurrentUser(),
    getJournalsForCurrentUser(),
    getSchedulesForCurrentUser(),
  ])

  const today = new Date()
  const todayKey: DayKey = DAY_KEYS[today.getDay()]
  const nowMinutes = today.getHours() * 60 + today.getMinutes()
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`

  const siswaAktif = daftarSiswa.filter((item) => item.status === "aktif")
  const siswaPerKelas = daftarKelas
    .map((kelas) => ({
      id: kelas.id,
      name: kelas.name,
      count: siswaAktif.filter((s) => s.classroomId === kelas.id).length,
    }))
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {
        numeric: true,
        sensitivity: "base",
      })
    )
  const maxSiswa = Math.max(...siswaPerKelas.map((k) => k.count), 1)

  const subjectMap = new Map(daftarMapel.map((m) => [m.id, m]))
  const classroomMap = new Map(daftarKelas.map((k) => [k.id, k]))

  const jadwalHariIni = daftarJadwal
    .filter((s) => s.day === todayKey)
    .sort((a, b) => a.jamKe - b.jamKe)
    .map((s) => ({
      id: s.id,
      jamKe: s.jamKe,
      startTime: s.startTime,
      endTime: s.endTime,
      subjectId: s.subjectId,
      subjectName: subjectMap.get(s.subjectId)?.name ?? "Mata pelajaran",
      classroomName: classroomMap.get(s.classroomId)?.name ?? "Kelas",
    }))

  // Jurnal hari ini menentukan sesi mana yang sudah terisi.
  const scheduleIdTerisi = new Set(
    daftarJurnal
      .filter((j) => j.date === todayIso)
      .map((j) => j.scheduleId)
  )
  const sesiTerisi = jadwalHariIni.filter((s) => scheduleIdTerisi.has(s.id)).length

  const sesiAktif = jadwalHariIni.find(
    (s) =>
      nowMinutes >= toMinutes(s.startTime) && nowMinutes <= toMinutes(s.endTime)
  )
  const sesiBerikutnya = jadwalHariIni.find(
    (s) => toMinutes(s.startTime) > nowMinutes
  )

  const jurnalTerbaru = [...daftarJurnal]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)
  const jurnalHariIni = daftarJurnal.filter((j) => j.date === todayIso).length

  const firstName = user?.name?.split(" ")[0] ?? "User"
  const roleLabel = user?.role === "admin" ? "Administrator" : "Guru"

  const stats = [
    {
      label: "Jurnal",
      value: daftarJurnal.length,
      sub: jurnalHariIni > 0 ? `${jurnalHariIni} dibuat hari ini` : "Belum ada jurnal hari ini",
      focal: false,
    },
    {
      label: "Siswa aktif",
      value: siswaAktif.length,
      sub: `${daftarKelas.length} kelas`,
      focal: true,
    },
    {
      label: "Kelas",
      value: daftarKelas.length,
      sub: "Rombongan belajar",
      focal: false,
    },
    {
      label: "Mata pelajaran",
      value: daftarMapel.length,
      sub: "Mapel terdaftar",
      focal: false,
    },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 pt-2 pb-4">
      {/* Header halaman */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-2 font-mono text-[10px] leading-3.5 tracking-[0.08em] text-muted-foreground uppercase">
            <span className="size-1.5 rounded-[1px] bg-brand" aria-hidden />
            Ringkasan hari ini
          </p>
          <h1 className="text-lg leading-[26px] font-bold tracking-tight text-foreground sm:text-[22px] sm:leading-7">
            {getGreeting(today)}, {firstName}
          </h1>
          <p className="text-[11px] text-muted-foreground">
            {formatDateLong(today)} · {roleLabel}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button
            asChild
            className="order-2 h-11 w-full rounded-lg text-sm font-semibold sm:order-1 sm:w-auto"
          >
            <Link href="/dashboard/jurnal">Isi jurnal</Link>
          </Button>

          <div className="order-1 w-full rounded-xl border border-border bg-card px-3.5 py-3 sm:order-2 sm:w-[320px]">
            {sesiAktif ? (
              <>
                <p className="flex items-center gap-2 font-mono text-[10px] leading-3.5 tracking-[0.08em] text-muted-foreground uppercase">
                  <span className="size-2 rounded-full bg-primary" aria-hidden />
                  Sedang mengajar
                </p>
                <p className="mt-1 text-[13px] font-semibold text-foreground">
                  Jam ke-{sesiAktif.jamKe} · {sesiAktif.subjectName}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {sesiAktif.startTime} - {sesiAktif.endTime} · Kelas{" "}
                  {sesiAktif.classroomName}
                </p>
              </>
            ) : sesiBerikutnya ? (
              <>
                <p className="flex items-center gap-2 font-mono text-[10px] leading-3.5 tracking-[0.08em] text-muted-foreground uppercase">
                  <span
                    className="size-2 rounded-full border border-muted-foreground/70"
                    aria-hidden
                  />
                  Sesi berikutnya
                </p>
                <p className="mt-1 text-[13px] font-semibold text-foreground">
                  Jam ke-{sesiBerikutnya.jamKe} · {sesiBerikutnya.subjectName}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {sesiBerikutnya.startTime} - {sesiBerikutnya.endTime} · Kelas{" "}
                  {sesiBerikutnya.classroomName}
                </p>
              </>
            ) : (
              <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <span
                  className="size-2 rounded-full border border-muted-foreground/70"
                  aria-hidden
                />
                Tidak ada jadwal hari ini
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Strip statistik */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card px-4 py-3">
            <p className="font-mono text-[10px] leading-3.5 tracking-[0.08em] text-muted-foreground uppercase">
              {stat.label}
            </p>
            <p
              className={cn(
                "mt-1 font-mono leading-none font-bold tabular-nums text-foreground",
                stat.focal ? "text-[26px]" : "text-[22px]"
              )}
            >
              {stat.value}
            </p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Konten utama */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          {/* Agenda hari ini */}
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
              <h2 className="text-sm font-semibold text-foreground">
                Agenda hari ini
              </h2>
              <Link
                href="/dashboard/jadwal"
                className="text-[12px] text-muted-foreground transition-colors hover:text-foreground"
              >
                Buka jadwal
              </Link>
            </div>
            <div className="h-px bg-border" aria-hidden />

            {jadwalHariIni.length > 0 ? (
              <>
                <ul className="divide-y divide-border">
                  {jadwalHariIni.map((sesi) => {
                    const terisi = scheduleIdTerisi.has(sesi.id)
                    return (
                      <li
                        key={sesi.id}
                        className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
                      >
                        <div className="flex items-center justify-between gap-3 sm:contents">
                          <span className="font-mono text-[12px] tabular-nums text-foreground sm:w-[104px]">
                            {sesi.startTime} - {sesi.endTime}
                          </span>
                          <span className="inline-flex h-5 items-center rounded-full bg-secondary px-2.5 font-mono text-[9px] text-secondary-foreground">
                            JAM {String(sesi.jamKe).padStart(2, "0")}
                          </span>
                        </div>

                        <span className="flex min-w-0 items-center gap-2 sm:w-[190px]">
                          <span
                            className={cn(
                              "subject-dot size-2 shrink-0 rounded-full",
                              subjectToneClass(sesi.subjectId)
                            )}
                            aria-hidden
                          />
                          <span className="truncate text-[13px] font-medium text-foreground">
                            {sesi.subjectName}
                          </span>
                        </span>

                        <div className="flex items-center justify-between gap-3 sm:contents">
                          <span className="font-mono text-[10px] text-muted-foreground sm:w-[52px]">
                            {sesi.classroomName}
                          </span>
                          <span className="flex items-center gap-2 sm:ml-auto">
                            <span
                              className={cn(
                                "size-1.5 shrink-0 rounded-full",
                                terisi ? "bg-emerald-500" : "bg-muted-foreground/40"
                              )}
                              aria-hidden
                            />
                            <span className="text-[11px] text-muted-foreground">
                              {terisi ? "Terisi" : "Belum diisi"}
                            </span>
                          </span>
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <div className="h-px bg-border" aria-hidden />
                <p className="px-4 py-3 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase sm:px-6">
                  {jadwalHariIni.length} sesi · {sesiTerisi} terisi
                </p>
              </>
            ) : (
              <div className="px-6 py-10 text-center">
                <p className="text-[13px] font-medium text-foreground">
                  Tidak ada sesi hari ini
                </p>
                <p className="mx-auto mt-1 max-w-md text-[12px] text-muted-foreground">
                  Jadwal hari ini belum ada. Atur jadwal mengajar di halaman
                  Jadwal, atau pilih hari lain lewat halaman Jurnal.
                </p>
              </div>
            )}
          </section>

          {/* Jurnal terbaru */}
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
              <h2 className="text-sm font-semibold text-foreground">
                Jurnal terbaru
              </h2>
              {jurnalTerbaru.length > 0 ? (
                <Link
                  href="/dashboard/jurnal"
                  className="text-[12px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  Lihat semua
                </Link>
              ) : null}
            </div>
            <div className="h-px bg-border" aria-hidden />

            {jurnalTerbaru.length > 0 ? (
              <ul className="divide-y divide-border">
                {jurnalTerbaru.map((j) => (
                  <li
                    key={j.id}
                    className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
                  >
                    <span className="font-mono text-[11px] text-muted-foreground sm:w-[56px]">
                      {isToday(j.date, today) ? "Hari ini" : formatDateShort(j.date)}
                    </span>
                    <span className="text-[13px] font-medium text-foreground sm:w-[200px]">
                      {j.subjectName}
                    </span>
                    <span className="truncate text-[12px] text-muted-foreground">
                      {j.classroomName} · {j.materi}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground sm:ml-auto">
                      {j.startTime}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-6 py-10 text-center">
                <p className="text-[13px] font-medium text-foreground">
                  Belum ada jurnal
                </p>
                <p className="mx-auto mt-1 max-w-md text-[12px] text-muted-foreground">
                  Catat kegiatan mengajar harian agar mudah ditelusuri.
                </p>
                <Button asChild className="mt-4 h-10 rounded-lg">
                  <Link href="/dashboard/jurnal">Buat jurnal pertama</Link>
                </Button>
              </div>
            )}
          </section>
        </div>

        {/* Kolom samping */}
        <div className="flex flex-col gap-4">
          {/* Aksi cepat */}
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="px-4 py-3.5 sm:px-6">
              <h2 className="text-sm font-semibold text-foreground">Aksi cepat</h2>
            </div>
            <div className="h-px bg-border" aria-hidden />
            <ul className="divide-y divide-border">
              {quickActions.map((action) => (
                <li key={action.href}>
                  <Link
                    href={action.href}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-muted/60 sm:px-6"
                  >
                    <span className="text-[13px] font-medium text-foreground">
                      {action.title}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {action.hint}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Siswa per kelas */}
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
              <h2 className="text-sm font-semibold text-foreground">
                Siswa per kelas
              </h2>
              <Link
                href="/dashboard/kelas"
                className="text-[12px] text-muted-foreground transition-colors hover:text-foreground"
              >
                Kelola
              </Link>
            </div>
            <div className="h-px bg-border" aria-hidden />

            {siswaPerKelas.length > 0 ? (
              <ul className="space-y-3 px-4 py-3.5 sm:px-6">
                {siswaPerKelas.map((item) => (
                  <li key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] font-medium text-foreground">
                        {item.name}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        {item.count} siswa
                      </span>
                    </div>
                    <span className="block h-1 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.round((item.count / maxSiswa) * 100)}%`,
                        }}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-6 py-8 text-center">
                <p className="text-[13px] font-medium text-foreground">
                  Belum ada data kelas
                </p>
                <p className="mx-auto mt-1 max-w-xs text-[12px] text-muted-foreground">
                  Tambahkan kelas untuk mulai mengelola siswa dan jadwal.
                </p>
                <Button asChild className="mt-4 h-10 rounded-lg">
                  <Link href="/dashboard/kelas">Tambah kelas</Link>
                </Button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
