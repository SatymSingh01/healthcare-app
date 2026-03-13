import { DownloadCloud, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { medicalRecords } from '../data/mock'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { useAuth } from '../state/auth'
import type { MedicalRecord } from '../types/models'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function MedicalRecordsPage() {
  const { patient } = useAuth()
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const patientRecords = medicalRecords.filter((r) => r.patientId === patient?.id)

  const filtered = useMemo(
    () =>
      patientRecords.filter((r) => {
        const q = query.trim().toLowerCase()
        if (!q) return true
        return (
          r.doctorName.toLowerCase().includes(q) ||
          r.diagnosis.toLowerCase().includes(q) ||
          r.specialty.toLowerCase().includes(q)
        )
      }),
    [patientRecords, query],
  )

  const handleDownload = (record: MedicalRecord) => {
    // Mock download behavior
    // In a real app this would trigger a file download.
    alert(`Pretending to download record: ${record.id}`)
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
          Medical records
        </h1>
        <p className="text-sm text-slate-600">
          Review visit summaries, diagnoses, and prescriptions. Use search to quickly find a specific record.
        </p>
      </header>

      <section
        aria-label="Search records"
        className="card flex flex-col gap-4 px-4 py-4 md:flex-row md:items-end md:justify-between md:px-5 md:py-4"
      >
        <div className="w-full max-w-xs">
          <Label htmlFor="record-search">Search by doctor, diagnosis, or specialty</Label>
          <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <Input
              id="record-search"
              type="search"
              placeholder="e.g. cardiology, Patel, eczema"
              className="border-none px-0 shadow-none focus:ring-0"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section aria-label="Record list" className="space-y-3">
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No records match your search. Try a different doctor name, diagnosis, or specialty.
          </p>
        ) : (
          <ul className="space-y-3">
            {filtered.map((record) => {
              const isExpanded = expandedId === record.id
              return (
                <li key={record.id} className="card px-4 py-3 text-sm md:px-5 md:py-4">
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        {record.specialty}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">{record.diagnosis}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {record.doctorName} • {formatDate(record.date)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setExpandedId(isExpanded ? null : record.id)}
                        aria-expanded={isExpanded}
                        aria-controls={`record-details-${record.id}`}
                      >
                        {isExpanded ? 'Hide details' : 'View details'}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleDownload(record)}
                        aria-label={`Download record for ${record.diagnosis}`}
                      >
                        <DownloadCloud className="h-4 w-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Download</span>
                      </Button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div
                      id={`record-details-${record.id}`}
                      className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-800"
                    >
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Visit notes
                      </p>
                      <p className="mt-1 text-sm text-slate-800">{record.notes}</p>

                      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                        Prescription
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-800">
                        {record.prescription.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

