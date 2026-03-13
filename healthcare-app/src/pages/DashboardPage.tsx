import { CalendarClock, FileText, Pill, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { medicalRecords } from '../data/mock'
import { cn } from '../lib/cn'
import { useAppointments } from '../state/appointments'
import { useAuth } from '../state/auth'
import type { Appointment } from '../types/models'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

function StatCard(props: { label: string; value: string | number; icon: React.ReactNode; accent: string }) {
  return (
    <article className="card flex items-center gap-4 px-4 py-3 md:px-5 md:py-4">
      <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl', props.accent)} aria-hidden="true">
        {props.icon}
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{props.label}</p>
        <p className="text-xl font-semibold text-slate-900">{props.value}</p>
      </div>
    </article>
  )
}

function UpcomingAppointmentRow({ appointment }: { appointment: Appointment }) {
  const { getDoctor } = useAppointments()
  const doctor = getDoctor(appointment.doctorId)

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm md:flex-row md:items-center md:justify-between md:px-5 md:py-4">
      <div>
        <p className="font-medium text-slate-900">
          {doctor?.name ?? 'Doctor'} • <span className="text-sky-700">{appointment.specialty}</span>
        </p>
        <p className="mt-0.5 text-xs text-slate-600">
          {formatDate(appointment.date)} at {formatTime(appointment.time)}
        </p>
        {doctor?.location && <p className="mt-0.5 text-xs text-slate-500">{doctor.location}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
          Scheduled
        </span>
        <Link
          to="/book"
          className="text-xs font-medium text-sky-700 underline-offset-2 hover:underline"
          aria-label="Reschedule or book another appointment"
        >
          Manage
        </Link>
      </div>
    </li>
  )
}

export function DashboardPage() {
  const { patient } = useAuth()
  const { getUpcomingForPatient } = useAppointments()

  const patientRecords = medicalRecords.filter((r) => r.patientId === patient?.id)
  const upcomingAppointments = patient ? getUpcomingForPatient(patient.id) : []

  const activePrescriptions = new Set<string>()
  patientRecords.forEach((r) => r.prescription.forEach((p) => activePrescriptions.add(p)))

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {patient?.name ?? 'Patient'}.
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Quickly review upcoming visits and your recent medical history.
          </p>
        </div>
        <Link
          to="/book"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Book new appointment
        </Link>
      </header>

      <section aria-label="Quick stats" className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Upcoming appointments"
          value={upcomingAppointments.length}
          icon={<CalendarClock className="h-5 w-5 text-sky-700" />}
          accent="bg-sky-50"
        />
        <StatCard
          label="Medical records"
          value={patientRecords.length}
          icon={<FileText className="h-5 w-5 text-emerald-700" />}
          accent="bg-emerald-50"
        />
        <StatCard
          label="Active prescriptions"
          value={activePrescriptions.size}
          icon={<Pill className="h-5 w-5 text-violet-700" />}
          accent="bg-violet-50"
        />
      </section>

      <section aria-labelledby="upcoming-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="upcoming-heading" className="text-sm font-semibold text-slate-900 md:text-base">
            Upcoming appointments
          </h2>
          <Link
            to="/book"
            className="text-xs font-medium text-sky-700 underline-offset-2 hover:underline"
          >
            Book another
          </Link>
        </div>

        {upcomingAppointments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            You have no upcoming appointments.{' '}
            <Link to="/book" className="font-medium text-sky-700 underline-offset-2 hover:underline">
              Book your first visit.
            </Link>
          </p>
        ) : (
          <ul className="space-y-2" aria-label="List of upcoming appointments">
            {upcomingAppointments.slice(0, 5).map((appointment) => (
              <UpcomingAppointmentRow key={appointment.id} appointment={appointment} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recent-records-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="recent-records-heading" className="text-sm font-semibold text-slate-900 md:text-base">
            Recent records
          </h2>
          <Link
            to="/records"
            className="text-xs font-medium text-sky-700 underline-offset-2 hover:underline"
          >
            View medical records
          </Link>
        </div>

        {patientRecords.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No medical records are available yet. After your first visit, summaries will appear here.
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-3" aria-label="Recent medical records">
            {patientRecords.slice(0, 3).map((record) => (
              <li key={record.id} className="card px-4 py-3 text-sm md:px-5 md:py-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {record.specialty}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{record.diagnosis}</p>
                <p className="mt-1 text-xs text-slate-600">
                  {record.doctorName} • {formatDate(record.date)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

