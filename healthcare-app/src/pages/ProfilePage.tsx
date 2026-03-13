import { Calendar, Droplets, Info, PhoneCall, ShieldCheck, User } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { useAuth } from '../state/auth'

export function ProfilePage() {
  const { patient } = useAuth()

  if (!patient) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <p className="text-sm text-slate-600">No profile information is available.</p>
      </main>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your key clinical and emergency contact information up to date.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => alert('Editing is mocked in this demo.')}
          aria-label="Edit profile (mocked)"
        >
          Edit profile
        </Button>
      </header>

      <section
        aria-label="Patient information"
        className="card grid gap-6 px-4 py-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:px-5 md:py-5"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-4 md:border-b-0 md:pb-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-700">
            <User className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{patient.name}</p>
            <p className="text-xs text-slate-600">{patient.email}</p>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>This is a mock profile used for demo purposes only.</span>
          </div>
          <p className="text-xs text-slate-500">
            In a production system this page would allow patients to manage contact preferences, pharmacy
            information, and other clinical details.
          </p>
        </div>
      </section>

      <section
        aria-label="Clinical summary"
        className="grid gap-4 md:grid-cols-3"
      >
        <article className="card px-4 py-3 text-sm md:px-5 md:py-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-sky-600" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Date of birth
            </h2>
          </div>
          <p className="mt-2 text-sm text-slate-900">
            {new Date(patient.dob).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </article>

        <article className="card px-4 py-3 text-sm md:px-5 md:py-4">
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-rose-600" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Blood type
            </h2>
          </div>
          <p className="mt-2 text-sm text-slate-900">{patient.bloodType}</p>
        </article>

        <article className="card px-4 py-3 text-sm md:px-5 md:py-4">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Allergies
            </h2>
          </div>
          <p className="mt-2 text-sm text-slate-900">
            {patient.allergies.length > 0 ? patient.allergies.join(', ') : 'None recorded'}
          </p>
        </article>
      </section>

      <section
        aria-label="Emergency contact"
        className="card flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-5 md:py-4"
      >
        <div>
          <div className="flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-rose-600" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Emergency contact
            </h2>
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {patient.emergencyContact.name}{' '}
            <span className="font-normal text-slate-600">
              ({patient.emergencyContact.relationship})
            </span>
          </p>
          <p className="mt-1 text-sm text-slate-800">{patient.emergencyContact.phone}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => alert('Emergency contact editing is mocked in this demo.')}
        >
          Update contact
        </Button>
      </section>
    </div>
  )
}

