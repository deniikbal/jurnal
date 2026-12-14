import { FileSpreadsheetIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type KehadiranExportFormProps = {
  /** Rentang awal, format YYYY-MM-DD. */
  from: string
  /** Rentang akhir, format YYYY-MM-DD. */
  to: string
}

/**
 * Tombol unduh rekap kehadiran (satu sheet per kelas) untuk rentang tanggal.
 * Form GET biasa: tanpa JS, hasilnya langsung diunduh oleh route export.
 */
export function KehadiranExportForm({ from, to }: KehadiranExportFormProps) {
  return (
    <form
      action="/api/kehadiran/export"
      method="get"
      className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center"
    >
      <Input
        type="date"
        name="from"
        defaultValue={from}
        required
        className="h-9 w-full border-border/80 bg-background text-sm shadow-none sm:w-auto"
        aria-label="Tanggal awal export"
      />
      <span className="hidden text-xs text-muted-foreground sm:inline">–</span>
      <Input
        type="date"
        name="to"
        defaultValue={to}
        required
        className="h-9 w-full border-border/80 bg-background text-sm shadow-none sm:w-auto"
        aria-label="Tanggal akhir export"
      />
      <Button type="submit" variant="outline" size="default" className="h-9 text-sm">
        <FileSpreadsheetIcon />
        Export Excel
      </Button>
    </form>
  )
}
