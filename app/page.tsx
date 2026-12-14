import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"

import { auth } from "@/auth"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Beranda",
  description:
    "Aplikasi jurnal kesiswaan untuk guru dan administrator sekolah.",
}

const containerClass = "mx-auto w-full max-w-[1248px] px-5 sm:px-6"

const modul = [
  {
    title: "Data siswa",
    desc: "Kelola biodata, kelas, dan status keaktifan setiap siswa dalam satu tempat.",
    bullets: ["Impor dari Excel", "Status aktif/keluar", "Relasi per kelas"],
  },
  {
    title: "Jadwal mengajar",
    desc: "Atur jadwal per hari, jam ke-, dan mata pelajaran tanpa spreadsheet.",
    bullets: ["Pilih hari", "Urut per jam ke", "Jam mulai & selesai"],
  },
  {
    title: "Presensi harian",
    desc: "Isi absensi langsung dari jadwal hari ini. Hadir, sakit, izin, alfa.",
    bullets: ["Input cepat", "Rekap bulanan", "Filter kelas & mapel"],
  },
  {
    title: "Jurnal pembelajaran",
    desc: "Catat kegiatan belajar mengajar setiap sesi. Materi, kegiatan, catatan.",
    bullets: [
      "Riwayat kronologis",
      "Per kelas & mapel",
      "Telusur berdasarkan tanggal",
    ],
    core: true,
  },
]

const alur = [
  {
    step: "01",
    title: "Masuk dengan akun sekolah",
    desc: "Gunakan email dan password yang diberikan administrator.",
  },
  {
    step: "02",
    title: "Siapkan data kelas & mapel",
    desc: "Tambah kelas, daftarkan siswa, dan buat daftar mata pelajaran.",
  },
  {
    step: "03",
    title: "Atur jadwal mengajar",
    desc: "Isi jadwal per hari dan jam. Urutan mengikuti jam ke.",
  },
  {
    step: "04",
    title: "Catat presensi & jurnal",
    desc: "Setiap sesi, presensi dan jurnal diisi dari jadwal yang sama.",
  },
]

// Kartu jurnal memakai data contoh. Label "CONTOH TAMPILAN" dan catatan di
// bawah kartu membuat statusnya jelas, bukan data sekolah sebenarnya.
const jurnalHariIni = [
  {
    waktu: "07:15",
    mapel: "Matematika",
    kelas: "X-1",
    materi: "Persamaan linear",
    tone: "tone-1",
  },
  {
    waktu: "08:45",
    mapel: "Bahasa Indonesia",
    kelas: "X-2",
    materi: "Teks negosiasi",
    tone: "tone-4",
  },
  {
    waktu: "10:15",
    mapel: "IPA",
    kelas: "IX-1",
    materi: "Sistem pencernaan",
    tone: "tone-6",
  },
]

const statistik = [
  { nilai: "24", label: "Siswa" },
  { nilai: "3", label: "Kelas" },
  { nilai: "7", label: "Mapel" },
]

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const masukUrl = session?.user ? "/dashboard" : "/login"
  const masukLabel = session?.user ? "Buka dashboard" : "Masuk sekarang"
  const masukHeaderLabel = session?.user ? "Dashboard" : "Masuk"

  return (
    <main className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div
          className={`${containerClass} flex h-[68px] items-center justify-between lg:h-[72px]`}
        >
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2.5 rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-lg bg-primary text-[15px] font-bold text-primary-foreground"
            >
              J
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-bold text-foreground">
                Jurnal
              </span>
              <span className="block text-[11px] leading-3.5 text-muted-foreground">
                Kesiswaan
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="flex items-center">
            <a
              href="#modul"
              className="hidden h-11 items-center rounded-sm px-3 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:inline-flex"
            >
              Modul
            </a>
            <a
              href="#alur"
              className="hidden h-11 items-center rounded-sm px-3 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:inline-flex"
            >
              Alur
            </a>
            <span
              aria-hidden="true"
              className="mx-2 hidden h-6 w-px bg-border sm:block"
            />
            <Button
              asChild
              className="h-11 min-w-[84px] px-4 text-[13px] font-semibold sm:min-w-[104px] lg:h-[38px]"
            >
              <Link href={masukUrl}>{masukHeaderLabel}</Link>
            </Button>
          </nav>
        </div>
      </header>

      <section className="bg-background">
        <div
          className={`${containerClass} grid gap-y-8 pt-7 pb-14 sm:pt-10 sm:pb-20 xl:grid-cols-[minmax(0,1fr)_520px] xl:gap-x-10 xl:gap-y-0 xl:pt-14 xl:pb-32`}
        >
          <div className="min-w-0 xl:pt-5">
            <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-[1px] bg-primary"
              />
              <p>Untuk guru dan administrator sekolah</p>
            </div>

            <h1 className="mt-4 text-[36px] leading-[1.16] font-bold tracking-[-0.03em] text-foreground sm:text-5xl xl:mt-5 xl:text-[64px] xl:leading-none">
              Catat jurnal kelas,
              <br />
              <span className="relative isolate inline-block">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-[-6px] inset-y-[5px] -z-10 rounded-[3px] bg-brand-soft"
                />
                tanpa ribet.
              </span>
            </h1>

            <p className="mt-6 max-w-[520px] text-[15px] leading-[1.65] text-muted-foreground sm:text-base">
              Satu tempat untuk mengelola data siswa, jadwal mengajar, presensi
              harian, dan jurnal pembelajaran. Masuk dengan akun yang diberikan
              sekolah.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-1 sm:flex-row sm:items-center sm:gap-6">
              <Button
                asChild
                className="h-12 w-full px-6 text-sm font-semibold sm:w-auto"
              >
                <Link href={masukUrl}>{masukLabel}</Link>
              </Button>
              <a
                href="#modul"
                className="inline-flex h-11 items-center justify-start rounded-sm px-0 text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                Lihat modul
              </a>
            </div>

            <p className="mt-4 text-[11px] leading-4 text-muted-foreground">
              Akun dibuat oleh administrator sekolah.
            </p>
          </div>

          <div className="w-full max-w-[520px] xl:justify-self-end">
            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-mono text-[11px] leading-3.5 tracking-[0.12em] text-muted-foreground">
                  JURNAL HARIAN
                </p>
                <p className="text-right font-mono text-[10px] leading-3.5 tracking-[0.07em] text-muted-foreground">
                  CONTOH TAMPILAN
                </p>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-4">
                <p className="font-mono text-[13px] leading-[18px] text-foreground">
                  Senin, 9 November 2026
                </p>
                <p className="text-right font-mono text-[10px] leading-[18px] text-muted-foreground">
                  Minggu ke-2
                </p>
              </div>

              <div className="mt-4 border-t border-border">
                {jurnalHariIni.map((item) => (
                  <div
                    key={item.mapel}
                    className="flex items-center gap-3 border-b border-border py-5 last:border-0 sm:gap-4"
                  >
                    <p className="w-11 shrink-0 font-mono text-xs leading-4">
                      {item.waktu}
                    </p>
                    <span
                      aria-hidden="true"
                      className={`${item.tone} h-11 w-[3px] shrink-0 rounded-full bg-[var(--tone)]`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] leading-5 font-semibold">
                        {item.mapel}
                      </p>
                      <p className="mt-1 truncate text-xs leading-4 text-muted-foreground">
                        Kelas {item.kelas} &middot; {item.materi}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-[var(--subject-6)]"
                      />
                      <span className="text-[10px] leading-4 text-muted-foreground">
                        Terisi
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 border-t border-border pt-5">
                {statistik.map((item, index) => (
                  <div
                    key={item.label}
                    className={
                      index > 0 ? "border-l border-border pl-5" : undefined
                    }
                  >
                    <p className="font-mono text-[22px] leading-7 font-bold">
                      {item.nilai}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-4 text-muted-foreground">
              Pratinjau antarmuka. Data di atas adalah contoh.
            </p>
          </div>
        </div>
      </section>

      <section id="modul" className="scroll-mt-[88px]">
        <div className={containerClass}>
          <div className="border-t border-border pt-14 pb-12 lg:pt-20 lg:pb-14">
            <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-x-[60px] lg:gap-y-0">
              <div>
                <p className="font-mono text-[11px] leading-4 text-muted-foreground">
                  01
                </p>
                <h2 className="mt-6 text-[26px] leading-[1.23] font-bold tracking-[-0.02em] text-foreground sm:text-3xl lg:text-[32px] lg:leading-[1.19] lg:tracking-[-0.025em]">
                  Empat modul, satu alur kerja.
                </h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Setiap modul berdiri sendiri tapi saling terhubung. Data yang
                  Anda masukkan di satu modul langsung tersedia di modul lain.
                </p>
              </div>

              <ol className="lg:mt-6">
                {modul.map((item, index) => (
                  <li
                    key={item.title}
                    className="relative isolate border-b border-border pb-8 last:border-0 last:pb-10 lg:pb-12 lg:last:pb-12"
                  >
                    {item.core ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-[-16px] inset-y-0 -z-10 rounded-xl bg-secondary"
                      />
                    ) : null}

                    <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-5 lg:grid-cols-[40px_minmax(0,1fr)] lg:gap-x-0">
                      <span className="pt-0.5 font-mono text-[11px] leading-4 text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h3 className="text-[17px] leading-6 font-bold text-foreground lg:text-lg">
                            {item.title}
                          </h3>
                          {item.core ? (
                            <span className="font-mono text-[10px] leading-4 tracking-[0.08em] text-brand-ink">
                              MODUL INTI
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
                          {item.desc}
                        </p>
                        <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">
                          {item.bullets.join(" · ")}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section id="alur" className="scroll-mt-[88px]">
        <div className={containerClass}>
          <div className="border-t border-border pt-14 pb-12 lg:pt-20 lg:pb-32">
            <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-x-[60px] lg:gap-y-0">
              <div>
                <p className="font-mono text-[11px] leading-4 text-muted-foreground">
                  02
                </p>
                <h2 className="mt-6 text-[26px] leading-[1.23] font-bold tracking-[-0.02em] text-foreground sm:text-3xl lg:text-[32px] lg:leading-[1.19] lg:tracking-[-0.025em]">
                  Dari akun pertama sampai jurnal pertama.
                </h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Urutan yang sama untuk setiap guru.
                </p>
              </div>

              <div className="lg:pt-12">
                <div className="relative hidden lg:block">
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-[5px] right-[calc(25%_-_5px)] h-px bg-border"
                  />
                  <ol className="grid grid-cols-4">
                    {alur.map((item) => (
                      <li
                        key={item.step}
                        className="relative pr-8 pt-7 last:pr-0"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-[-5px] left-0 size-2.5 rounded-full bg-primary"
                        />
                        <p className="font-mono text-[10px] leading-4 text-muted-foreground">
                          {item.step}
                        </p>
                        <h3 className="mt-1.5 min-h-[44px] text-base leading-[1.35] font-bold text-foreground">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-[13px] leading-5 text-muted-foreground">
                          {item.desc}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>

                <ol className="relative ml-1 lg:hidden">
                  {alur.map((item, index) => (
                    <li
                      key={item.step}
                      className="relative pb-10 pl-7 last:pb-0"
                    >
                      {index < alur.length - 1 ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-[9px] bottom-[-9px] left-[0.5px] w-px bg-border"
                        />
                      ) : null}
                      <span
                        aria-hidden="true"
                        className="absolute top-1 -left-[4px] size-2.5 rounded-full bg-primary"
                      />
                      <p className="font-mono text-[10px] leading-4 text-muted-foreground">
                        {item.step}
                      </p>
                      <h3 className="mt-1.5 text-[15px] leading-[1.35] font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-5 text-muted-foreground">
                        {item.desc}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-4 pb-16 lg:pt-16 lg:pb-20">
        <div className={containerClass}>
          <div className="rounded-2xl bg-brand-soft px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
            <p className="font-mono text-[10px] leading-4 tracking-[0.12em] text-brand-ink">
              MULAI
            </p>
            <h2 className="mt-4 max-w-[760px] text-[26px] leading-[1.3] font-bold tracking-[-0.02em] text-brand-ink sm:text-[32px] sm:leading-[1.25]">
              Siap mencatat pembelajaran hari ini?
            </h2>
            <p className="mt-4 max-w-[560px] text-[13px] leading-[1.65] text-brand-ink sm:text-sm">
              Masuk dengan akun yang diberikan sekolah, dan mulai isi jurnal
              pertama Anda.
            </p>
            <Button
              asChild
              className="mt-8 h-12 w-full bg-primary-foreground px-6 text-sm font-semibold text-primary hover:bg-primary-foreground/90 sm:w-auto"
            >
              <Link href={masukUrl}>{masukLabel}</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div
          className={`${containerClass} flex flex-col gap-2 py-7 text-[11px] leading-4 text-muted-foreground sm:flex-row sm:items-center sm:justify-between`}
        >
          <p>Jurnal Kesiswaan &middot; Aplikasi untuk sekolah</p>
          <p className="sm:text-right">
            Dibuat untuk pencatatan kelas yang lebih terstruktur.
          </p>
        </div>
      </footer>
    </main>
  )
}
