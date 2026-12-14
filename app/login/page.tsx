import type { Metadata } from "next"
import Link from "next/link"

import { LoginForm } from "./login-form"

export const metadata: Metadata = {
  title: "Masuk",
}

const containerClass = "mx-auto w-full max-w-[1248px] px-5 sm:px-6"

const modul = "01 Data siswa · 02 Jadwal · 03 Presensi · 04 Jurnal"

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b border-border bg-background">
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

          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-sm px-3 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            Beranda
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <div
          className={`${containerClass} grid gap-y-6 py-8 pb-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center lg:gap-x-12 lg:py-16 xl:gap-x-[200px]`}
        >
          <section aria-labelledby="login-brand">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-[1px] bg-primary"
              />
              <p className="font-mono text-[10px] leading-3.5 tracking-[0.12em] text-muted-foreground">
                AKSES AKUN SEKOLAH
              </p>
            </div>

            <h1
              id="login-brand"
              className="mt-3 text-[32px] leading-[1.24] font-bold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[1.2] lg:mt-6 lg:text-[56px] lg:leading-none"
            >
              Catat jurnal kelas,
              <br />
              <span className="relative isolate inline-block">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-[-4px] inset-y-[4px] -z-10 rounded-[2px] bg-brand-soft lg:inset-x-[-6px] lg:inset-y-[6px]"
                />
                tanpa ribet.
              </span>
            </h1>

            <p className="mt-5 max-w-[520px] text-sm leading-[1.65] text-muted-foreground lg:mt-6 lg:text-[15px] lg:leading-[26px]">
              Data siswa, jadwal, presensi, dan jurnal dalam satu alur.
            </p>

            <div className="mt-10 hidden border-t border-border pt-5 lg:block">
              <p className="font-mono text-[10px] leading-3.5 text-muted-foreground">
                {modul}
              </p>
            </div>
          </section>

          <section aria-labelledby="login-title" className="w-full">
            <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
              <p className="font-mono text-[10px] leading-3.5 tracking-[0.12em] text-muted-foreground">
                MASUK
              </p>
              <h2
                id="login-title"
                className="mt-2 text-[21px] leading-7 font-bold tracking-[-0.015em] text-foreground lg:text-2xl lg:leading-8"
              >
                Masuk ke akun sekolah
              </h2>
              <p className="mt-1.5 text-[13px] leading-[19px] text-muted-foreground lg:mt-2 lg:leading-5">
                Gunakan akun yang diberikan administrator sekolah.
              </p>

              <div className="mt-5 lg:mt-8">
                <LoginForm />
              </div>

              <div className="mt-5 border-t border-border pt-4 lg:mt-6">
                <p className="text-xs leading-[17px] text-muted-foreground lg:leading-[18px]">
                  Lupa password atau belum punya akun? Hubungi administrator
                  sekolah.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-border">
        <div
          className={`${containerClass} flex flex-col gap-2 py-6 text-[11px] leading-4 text-muted-foreground sm:flex-row sm:items-center sm:justify-between`}
        >
          <p>Jurnal Kesiswaan &middot; Aplikasi untuk sekolah</p>
          <p className="sm:text-right">
            Dibuat untuk pencatatan kelas yang lebih terstruktur.
          </p>
        </div>
      </footer>
    </div>
  )
}
