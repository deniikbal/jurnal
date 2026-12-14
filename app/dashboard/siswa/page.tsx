import type { Metadata } from "next"

import { PageHeader } from "@/components/page-header"
import { SiswaDashboard } from "@/components/siswa-dashboard"
import { getKelasForCurrentUser, getSiswaForCurrentUser } from "@/lib/dal"

export const metadata: Metadata = {
  title: "Siswa",
}

export default async function SiswaPage() {
  const [daftarSiswa, daftarKelas] = await Promise.all([
    getSiswaForCurrentUser(),
    getKelasForCurrentUser(),
  ])

  const kelasById = new Map(daftarKelas.map((item) => [item.id, item]))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Siswa"
        description="Daftar siswa per kelas: NIS, jenis kelamin, dan status keaktifan."
      />

      <SiswaDashboard
        daftarSiswa={daftarSiswa}
        daftarKelas={daftarKelas}
        kelasById={kelasById}
      />
    </div>
  )
}