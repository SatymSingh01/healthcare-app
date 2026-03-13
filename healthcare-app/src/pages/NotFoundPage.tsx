import { ArrowLeft, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-center">
      <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <SearchX className="h-8 w-8 text-slate-500" aria-hidden="true" />
      </span>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mb-6 max-w-md text-sm text-slate-600">
        The page you’re looking for doesn’t exist or has moved. Check the URL or return to a safe starting
        point.
      </p>
      <Link to="/dashboard" className="inline-flex">
        <Button variant="secondary">
          <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
          Back to dashboard
        </Button>
      </Link>
    </main>
  )
}

