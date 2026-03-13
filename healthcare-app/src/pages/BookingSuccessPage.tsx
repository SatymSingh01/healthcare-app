import { CalendarCheck2, CheckCircle2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { useAppointments } from '../state/appointments'

export function BookingSuccessPage() {
  const { appointmentId } = useParams<{ appointmentId: string }>()
  const { appointments, getDoctor } = useAppointments()
  const appointment = appointments.find((a) => a.id === appointmentId)
  const doctor = appointment ? getDoctor(appointment.doctorId) : undefined

  if (!appointment) {
    return (
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-10 text-center">
        <CalendarCheck2 className="mb-3 h-10 w-10 text-slate-400" aria-hidden="true" />
        <h1 className="mb-2 text-xl font-semibold text-slate-900">Appointment not found</h1>
        <p className="mb-6 text-sm text-slate-600">
          The appointment you tried to view could not be found. It may have been cancelled, or the URL is
          incorrect.
        </p>
        <Link to="/dashboard" className="inline-flex">
          <Button variant="primary">Go to dashboard</Button>
        </Link>
      </main>
    )
  }

  const formattedDate = new Date(`${appointment.date}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-10 text-center">
      <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
        <CheckCircle2 className="h-7 w-7 text-emerald-600" aria-hidden="true" />
      </span>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Appointment confirmed</h1>
      <p className="mb-6 text-sm text-slate-600">
        We’ve added your visit to the upcoming appointments list. You’ll receive reminders closer to your
        appointment time.
      </p>

      <section
        aria-label="Appointment summary"
        className="card mb-6 w-full text-left text-sm text-slate-900"
      >
        <dl className="grid gap-3 px-4 py-4 md:grid-cols-2 md:px-5 md:py-5">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Doctor</dt>
            <dd className="mt-1">
              {doctor?.name ?? 'Doctor'}
              {doctor?.location && (
                <span className="mt-0.5 block text-xs text-slate-600">{doctor.location}</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Specialty</dt>
            <dd className="mt-1">{appointment.specialty}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Date</dt>
            <dd className="mt-1">{formattedDate}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Time</dt>
            <dd className="mt-1">{appointment.time}</dd>
          </div>
          <div className="md:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Reason</dt>
            <dd className="mt-1">{appointment.reason || 'General consultation'}</dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/dashboard" className="inline-flex">
          <Button>Back to dashboard</Button>
        </Link>
        <Link to="/book" className="inline-flex">
          <Button variant="secondary">Book another appointment</Button>
        </Link>
      </div>
    </main>
  )
}

