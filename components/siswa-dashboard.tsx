"use client"

import { useCallback, useMemo, useState } from "react"
import { UserCheckIcon, UsersIcon, VenusIcon, MarsIcon } from "lucide-react"

import { StatCard } from "@/components/stat-card"
import { SiswaTableClient } from "@/components/siswa-table-client"
import { buildKelasSlugMaps } from "@/lib/utils"

type Siswa = {
  id: string
  name: string
  nis: string | null
  classroomId: string
  jenisKelamin: "laki-laki" | "perempuan"
  status: "aktif" | "keluar"
  createdAt: Date
}

type Kelas = {
  id: string
  name: string
}

type SiswaDashboardProps = {
  daftarSiswa: Siswa[]
  daftarKelas: Kelas[]
  kelasById: Map<string, Kelas>
}

export function SiswaDashboard({
  daftarSiswa,
  daftarKelas,
  kelasById,
}: SiswaDashboardProps) {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [jenisKelamin, setJenisKelamin] = useState("all")
  const [selectedKelas, setSelectedKelas] = useState("all")

  const { idBySlug } = useMemo(
    () => buildKelasSlugMaps(daftarKelas),
    [daftarKelas]
  )
  const selectedClassroomId = useMemo(() => {
    if (selectedKelas === "all") return "all"
    return idBySlug.get(selectedKelas) ?? "all"
  }, [selectedKelas, idBySlug])

  const filteredSiswa = useMemo(() => {
    return daftarSiswa.filter((item) => {
      const query = search.toLowerCase()
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.nis?.toLowerCase().includes(query)
      const matchClassroom =
        selectedClassroomId === "all" ||
        item.classroomId === selectedClassroomId
      const matchStatus = status === "all" || item.status === status
      const matchJK =
        jenisKelamin === "all" || item.jenisKelamin === jenisKelamin
      return matchSearch && matchClassroom && matchStatus && matchJK
    })
  }, [daftarSiswa, search, selectedClassroomId, status, jenisKelamin])

  const totalSiswa = filteredSiswa.length
  const totalAktif = filteredSiswa.filter(
    (item) => item.status === "aktif"
  ).length
  const totalKeluar = filteredSiswa.filter(
    (item) => item.status === "keluar"
  ).length
  const totalLaki = filteredSiswa.filter(
    (item) => item.jenisKelamin === "laki-laki"
  ).length
  const totalPerempuan = filteredSiswa.filter(
    (item) => item.jenisKelamin === "perempuan"
  ).length

  const persen = (n: number) =>
    totalSiswa > 0
      ? `${Math.round((n / totalSiswa) * 100)}% dari total`
      : "Belum ada data"

  const isKelasFiltered = selectedKelas !== "all"

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value)
  }, [])

  const handleStatusChange = useCallback((value: string) => {
    setStatus(value)
  }, [])

  const handleJenisKelaminChange = useCallback((value: string) => {
    setJenisKelamin(value)
  }, [])

  const handleKelasChange = useCallback((value: string) => {
    setSelectedKelas(value)
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label="Total siswa"
          value={totalSiswa}
          hint={
            isKelasFiltered
              ? `Siswa di kelas terpilih`
              : "Seluruh siswa terdaftar"
          }
          icon={UsersIcon}
          emphasis
        />
        <StatCard
          label="Aktif"
          value={totalAktif}
          hint={persen(totalAktif)}
          icon={UserCheckIcon}
          active={status === "aktif"}
          onClick={() => setStatus(status === "aktif" ? "all" : "aktif")}
        />
        <StatCard
          label="Keluar"
          value={totalKeluar}
          hint={persen(totalKeluar)}
          active={status === "keluar"}
          onClick={() => setStatus(status === "keluar" ? "all" : "keluar")}
        />
        <StatCard
          label="Laki-laki"
          value={totalLaki}
          hint={persen(totalLaki)}
          icon={MarsIcon}
          active={jenisKelamin === "laki-laki"}
          onClick={() =>
            setJenisKelamin(
              jenisKelamin === "laki-laki" ? "all" : "laki-laki"
            )
          }
        />
        <StatCard
          label="Perempuan"
          value={totalPerempuan}
          hint={persen(totalPerempuan)}
          icon={VenusIcon}
          active={jenisKelamin === "perempuan"}
          onClick={() =>
            setJenisKelamin(
              jenisKelamin === "perempuan" ? "all" : "perempuan"
            )
          }
        />
      </section>

      <SiswaTableClient
        daftarSiswa={daftarSiswa}
        daftarKelas={daftarKelas}
        kelasById={kelasById}
        search={search}
        kelas={selectedKelas}
        status={status}
        jenisKelamin={jenisKelamin}
        filter="natural"
        onSearchChange={handleSearchChange}
        onKelasChange={handleKelasChange}
        onStatusChange={handleStatusChange}
        onJenisKelaminChange={handleJenisKelaminChange}
        onFilterChange={() => {}}
      />
    </div>
  )
}