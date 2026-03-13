import { CalendarDays, ChevronLeft, ChevronRight, Clock, Stethoscope, UserCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import DatePicker from 'react-datepicker'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { doctors, specialties } from '../data/mock'
import { cn } from '../lib/cn'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Spinner } from '../components/ui/Spinner'
import { useAppointments } from '../state/appointments'
import { useAuth } from '../state/auth'
import type { Doctor, Specialty } from '../types/models'

type Step = 1 | 2 | 3 | 4

interface BookingFormValues {
  specialty: Specialty | ''
  doctorId: string
  date: Date | null
  time: string
  reason: string
}

function StepHeader({ step }: { step: Step }) {
  const steps = [
    { id: 1, label: 'Specialty' },
    { id: 2, label: 'Doctor' },
    { id: 3, label: 'Date & time' },
    { id: 4, label: 'Review' },
  ] as const

  return (
    <ol className="flex items-center justify-between gap-2 text-xs md:text-sm" aria-label="Booking steps">
      {steps.map((s) => {
        const isActive = s.id === step
        const isCompleted = s.id < step
        return (
          <li key={s.id} className="flex-1">
            <div
              className={cn(
                'flex items-center gap-2 rounded-full border px-3 py-1.5',
                isActive && 'border-sky-500 bg-sky-50 text-sky-800',
                isCompleted && 'border-emerald-500 bg-emerald-50 text-emerald-800',
                !isActive && !isCompleted && 'border-slate-200 bg-white text-slate-600',
              )}
            >
              <span
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold',
                  isActive && 'bg-sky-500 text-white',
                  isCompleted && 'bg-emerald-500 text-white',
                  !isActive && !isCompleted && 'bg-slate-100 text-slate-700',
                )}
                aria-hidden="true"
              >
                {isCompleted ? '✓' : s.id}
              </span>
              <span className="truncate">{s.label}</span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function getTimeSlots(doctor: Doctor | undefined, date: Date | null): string[] {
  if (!doctor || !date) return []
  const weekday = date.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6
  if (!doctor.availability.daysOfWeek.includes(weekday)) return []

  const { startHour, endHour } = doctor.availability
  const slots: string[] = []
  for (let hour = startHour; hour < endHour; hour++) {
    slots.push(`${String(hour).padStart(2, '0')}:00`)
    slots.push(`${String(hour).padStart(2, '0')}:30`)
  }
  const now = new Date()
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  if (!isToday) return slots
  return slots.filter((slot) => {
    const [h, m] = slot.split(':').map(Number)
    const slotDate = new Date(date)
    slotDate.setHours(h, m, 0, 0)
    return slotDate > now
  })
}

export function BookAppointmentPage() {
  const { patient } = useAuth()
  const { bookAppointment, getDoctor } = useAppointments()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(1)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    defaultValues: {
      specialty: '',
      doctorId: '',
      date: null,
      time: '',
      reason: '',
    },
  })

  const specialty = watch('specialty')
  const doctorId = watch('doctorId')
  const date = watch('date')
  const time = watch('time')

  const filteredDoctors = useMemo(
    () => doctors.filter((d) => (specialty ? d.specialty === specialty : true)),
    [specialty],
  )

  const selectedDoctor = useMemo(
    () => (doctorId ? doctors.find((d) => d.id === doctorId) : undefined),
    [doctorId],
  )

  const timeSlots = useMemo(() => getTimeSlots(selectedDoctor, date), [selectedDoctor, date])

  const canGoNext =
    (step === 1 && Boolean(specialty)) ||
    (step === 2 && Boolean(doctorId)) ||
    (step === 3 && Boolean(date) && Boolean(time))

  const onNext = () => {
    if (!canGoNext) return
    setStep((prev) => Math.min(4, (prev + 1) as Step))
  }

  const onBack = () => {
    setStep((prev) => Math.max(1, (prev - 1) as Step))
  }

  const onSubmit = async (values: BookingFormValues) => {
    if (!values.specialty || !values.doctorId || !values.date || !values.time) {
      return
    }
    setSubmitError(null)
    try {
      const dateIso = values.date.toISOString().slice(0, 10)
      const appointment = await bookAppointment({
        specialty: values.specialty,
        doctorId: values.doctorId,
        date: dateIso,
        time: values.time,
        reason: values.reason,
      })
      navigate(`/book/success/${appointment.id}`, { replace: true })
    } catch (error) {
      setSubmitError('Unable to book appointment. Please try again.')
      console.error(error)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
          Book an appointment
        </h1>
        <p className="text-sm text-slate-600">
          Choose a specialty, pick your doctor, and confirm a time that works best for you.
        </p>
      </header>

      <section className="card px-4 py-4 md:px-6 md:py-5">
        <StepHeader step={step} />
      </section>

      {submitError && (
        <div
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          role="alert"
        >
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {step === 1 && (
          <section aria-label="Select specialty" className="card px-4 py-4 md:px-6 md:py-6">
            <header className="mb-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 md:text-lg">
                <Stethoscope className="h-5 w-5 text-sky-600" aria-hidden="true" />
                Step 1 · Choose a specialty
              </h2>
              <p className="mt-1 text-xs text-slate-600 md:text-sm">
                We’ll show you doctors and availability based on the specialty you select.
              </p>
            </header>

            <div className="grid gap-3 sm:grid-cols-2">
              {specialties.map((spec) => {
                const id = `spec-${spec.replace(/\s+/g, '-').toLowerCase()}`
                const isSelected = specialty === spec
                return (
                  <button
                    key={spec}
                    type="button"
                    id={id}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                      'hover:border-sky-400 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
                      isSelected ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white',
                    )}
                    onClick={() => {
                      setValue('specialty', spec)
                      setValue('doctorId', '')
                      setValue('date', null)
                      setValue('time', '')
                    }}
                    aria-pressed={isSelected}
                  >
                    <span
                      className={cn(
                        'mt-0.5 h-4 w-4 rounded-full border',
                        isSelected ? 'border-sky-600 bg-sky-600' : 'border-slate-300 bg-white',
                      )}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block font-medium text-slate-900">{spec}</span>
                      <span className="mt-0.5 block text-xs text-slate-600">
                        Typical wait time: 1–3 days
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            {errors.specialty && (
              <p className="mt-2 text-xs text-rose-600">{errors.specialty.message}</p>
            )}
          </section>
        )}

        {step === 2 && (
          <section aria-label="Choose doctor" className="card px-4 py-4 md:px-6 md:py-6">
            <header className="mb-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 md:text-lg">
                <UserCircle2 className="h-5 w-5 text-sky-600" aria-hidden="true" />
                Step 2 · Choose your doctor
              </h2>
              <p className="mt-1 text-xs text-slate-600 md:text-sm">
                We’ve filtered doctors based on your selected specialty.
              </p>
            </header>

            {filteredDoctors.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                No doctors are available for this specialty right now. Please go back and choose another
                specialty.
              </p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2" aria-label="Available doctors">
                {filteredDoctors.map((doc) => {
                  const isSelected = doctorId === doc.id
                  return (
                    <li key={doc.id}>
                      <button
                        type="button"
                        className={cn(
                          'flex w-full gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                          'hover:border-sky-400 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
                          isSelected ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white',
                        )}
                        onClick={() => setValue('doctorId', doc.id)}
                        aria-pressed={isSelected}
                      >
                        <img
                          src={doc.photoUrl}
                          alt={doc.name}
                          className="mt-0.5 h-10 w-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{doc.name}</p>
                          <p className="text-xs text-slate-600">
                            {doc.location} • Speaks {doc.languages.join(', ')}
                          </p>
                          <p className="mt-1 text-xs font-medium text-emerald-700">
                            {doc.acceptingNewPatients ? 'Accepting new patients' : 'Currently full'}
                          </p>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            {errors.doctorId && (
              <p className="mt-2 text-xs text-rose-600">{errors.doctorId.message}</p>
            )}
          </section>
        )}

        {step === 3 && (
          <section aria-label="Select date and time" className="card px-4 py-4 md:px-6 md:py-6">
            <header className="mb-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 md:text-lg">
                <CalendarDays className="h-5 w-5 text-sky-600" aria-hidden="true" />
                Step 3 · Choose date and time
              </h2>
              <p className="mt-1 text-xs text-slate-600 md:text-sm">
                Select a date that works for you. Available time slots are based on your doctor’s schedule.
              </p>
            </header>

            <div className="grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div>
                <Label htmlFor="date">Date</Label>
                <div className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                  <DatePicker
                    id="date"
                    selected={date}
                    onChange={(d) => {
                      setValue('date', d)
                      setValue('time', '')
                    }}
                    minDate={new Date()}
                    inline
                    aria-label="Select appointment date"
                  />
                </div>
                {errors.date && (
                  <p className="mt-1 text-xs text-rose-600">{errors.date.message as string}</p>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="time">Time</Label>
                  <div className="mt-1 grid gap-2">
                    {timeSlots.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        No time slots are available for this date. Choose another day or doctor.
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {timeSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            className={cn(
                              'rounded-xl border px-2 py-1.5 font-medium transition-colors',
                              'hover:border-sky-400 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
                              time === slot ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 bg-white',
                            )}
                            onClick={() => setValue('time', slot)}
                            aria-pressed={time === slot}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.time && (
                    <p className="mt-1 text-xs text-rose-600">{errors.time.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="reason">Visit reason (optional)</Label>
                  <Input
                    id="reason"
                    type="text"
                    placeholder="e.g. follow-up for lab results"
                    {...register('reason')}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {step === 4 && (
          <section aria-label="Review and confirm" className="card px-4 py-4 md:px-6 md:py-6">
            <header className="mb-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 md:text-lg">
                <Clock className="h-5 w-5 text-sky-600" aria-hidden="true" />
                Step 4 · Review and confirm
              </h2>
              <p className="mt-1 text-xs text-slate-600 md:text-sm">
                Verify your appointment details before confirming. You can always reschedule later.
              </p>
            </header>

            <dl className="grid gap-4 text-sm md:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Patient</dt>
                <dd className="mt-1 text-slate-900">{patient?.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Specialty</dt>
                <dd className="mt-1 text-slate-900">{specialty || 'Not selected'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Doctor</dt>
                <dd className="mt-1 text-slate-900">
                  {selectedDoctor ? `${selectedDoctor.name} (${selectedDoctor.location})` : 'Not selected'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Date & time</dt>
                <dd className="mt-1 text-slate-900">
                  {date
                    ? `${date.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })} at ${time || '—'}`
                    : 'Not selected'}
                </dd>
              </div>
              <div className="md:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Reason</dt>
                <dd className="mt-1 text-slate-900">{watch('reason') || 'General consultation'}</dd>
              </div>
            </dl>
          </section>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onBack}
              disabled={step === 1 || isSubmitting}
              aria-disabled={step === 1 || isSubmitting}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
            {step < 4 && (
              <Button
                type="button"
                size="sm"
                onClick={onNext}
                disabled={!canGoNext || isSubmitting}
                aria-disabled={!canGoNext || isSubmitting}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>

          {step === 4 && (
            <Button
              type="submit"
              size="sm"
              className="self-stretch sm:self-auto"
              disabled={isSubmitting}
              aria-disabled={isSubmitting}
            >
              {isSubmitting ? <Spinner label="Booking appointment…" /> : 'Confirm appointment'}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

