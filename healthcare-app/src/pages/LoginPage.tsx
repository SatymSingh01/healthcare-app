import { Mail, Lock } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Spinner } from '../components/ui/Spinner'
import { useAuth } from '../state/auth'

interface LoginFormValues {
  email: string
  password: string
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation() as { state?: { from?: string } }
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null)
    try {
      await login(values)
      const redirectTo = location.state?.from || '/dashboard'
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setSubmitError('Unable to sign in. Please try again.')
      console.error(error)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="mx-auto grid w-full max-w-5xl gap-10 md:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="login-heading" className="flex flex-col justify-center">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" aria-hidden="true" />
              Secure Patient Portal
            </div>
          </div>
          <h1 id="login-heading" className="mb-3 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
            Manage your healthcare in one place.
          </h1>
          <p className="mb-6 max-w-xl text-sm text-slate-600 md:text-base">
            Book appointments, review your medical history, and stay on top of prescriptions with a modern,
            responsive patient experience.
          </p>
          <ul className="mb-8 grid gap-3 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-5 w-5 rounded-full bg-sky-100 text-center text-xs font-semibold text-sky-700">
                ✓
              </span>
              <span>Book same-day and specialist appointments in a few clicks.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-5 w-5 rounded-full bg-sky-100 text-center text-xs font-semibold text-sky-700">
                ✓
              </span>
              <span>Review visit summaries, diagnoses, and prescriptions anytime.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-5 w-5 rounded-full bg-sky-100 text-center text-xs font-semibold text-sky-700">
                ✓
              </span>
              <span>Built for accessibility with keyboard navigation and high contrast.</span>
            </li>
          </ul>
        </section>

        <section className="card mx-auto flex w-full max-w-md flex-col justify-center px-6 py-8" aria-label="Sign in">
          <h2 className="mb-1 text-lg font-semibold text-slate-900">Sign in to your account</h2>
          <p className="mb-6 text-sm text-slate-600">
            Use any email and password to explore the demo experience.
          </p>

          {submitError && (
            <div
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              role="alert"
            >
              {submitError}
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
            aria-describedby={submitError ? 'login-error' : undefined}
          >
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <Input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  hasError={Boolean(errors.email)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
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
                <p id="email-error" className="mt-1 text-xs text-rose-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  hasError={Boolean(errors.password)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className="border-none px-0 shadow-none focus:ring-0"
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: { value: 6, message: 'Password must be at least 6 characters.' },
                  })}
                />
              </div>
              {errors.password && (
                <p id="password-error" className="mt-1 text-xs text-rose-600">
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
              {isSubmitting ? <Spinner label="Signing you in…" /> : 'Sign in'}
            </Button>

            <p className="pt-1 text-center text-xs text-slate-600">
              New patient?{' '}
              <Link to="/register" className="font-medium text-sky-700 underline-offset-2 hover:underline">
                Create an account
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  )
}

