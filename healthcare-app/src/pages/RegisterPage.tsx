import { Mail, Lock, User } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Spinner } from '../components/ui/Spinner'
import { useAuth } from '../state/auth'

interface RegisterFormValues {
  name: string
  email: string
  password: string
}

export function RegisterPage() {
  const { register: registerPatient } = useAuth()
  const navigate = useNavigate()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: { name: '', email: '', password: '' },
  })

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null)
    try {
      await registerPatient(values)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setSubmitError('Unable to create account. Please try again.')
      console.error(error)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="mx-auto grid w-full max-w-5xl gap-10 md:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="register-heading" className="flex flex-col justify-center">
          <h1
            id="register-heading"
            className="mb-3 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl"
          >
            New patient registration.
          </h1>
          <p className="mb-6 max-w-xl text-sm text-slate-600 md:text-base">
            Create a mock account to experience the full appointment booking and medical record workflows.
          </p>
          <div className="grid gap-4 text-sm text-slate-700">
            <div>
              <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Highlights
              </h2>
              <ul className="space-y-1">
                <li>• Production-style React + TypeScript codebase.</li>
                <li>• Accessible, responsive design with Tailwind CSS.</li>
                <li>• Local state & localStorage powered mock backend.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="card mx-auto flex w-full max-w-md flex-col justify-center px-6 py-8" aria-label="New patient registration">
          <h2 className="mb-1 text-lg font-semibold text-slate-900">Create your account</h2>
          <p className="mb-6 text-sm text-slate-600">
            This is a demo only — no real healthcare data is stored.
          </p>

          {submitError && (
            <div
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              role="alert"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <Label htmlFor="name">Full name</Label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  hasError={Boolean(errors.name)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                  className="border-none px-0 shadow-none focus:ring-0"
                  {...register('name', {
                    required: 'Name is required.',
                    minLength: { value: 2, message: 'Name must be at least 2 characters.' },
                  })}
                />
              </div>
              {errors.name && (
                <p id="name-error" className="mt-1 text-xs text-rose-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="reg-email">Email</Label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <Input
                  id="reg-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  hasError={Boolean(errors.email)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'reg-email-error' : undefined}
                  className="border-none px-0 shadow-none focus:ring-0"
                  {...register('email', {
                    required: 'Email is required.',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address.',
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p id="reg-email-error" className="mt-1 text-xs text-rose-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="reg-password">Password</Label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <Input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  hasError={Boolean(errors.password)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'reg-password-error' : undefined}
                  className="border-none px-0 shadow-none focus:ring-0"
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: { value: 6, message: 'Password must be at least 6 characters.' },
                  })}
                />
              </div>
              {errors.password && (
                <p id="reg-password-error" className="mt-1 text-xs text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="mt-2 w-full justify-center"
              disabled={isSubmitting}
              aria-disabled={isSubmitting}
            >
              {isSubmitting ? <Spinner label="Creating your account…" /> : 'Create account'}
            </Button>

            <p className="pt-1 text-center text-xs text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-sky-700 underline-offset-2 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  )
}

