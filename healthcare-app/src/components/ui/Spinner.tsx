import { cn } from '../../lib/cn'

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)} aria-live="polite" aria-busy="true">
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-slate-600"
        aria-hidden="true"
      />
      <span className="text-sm text-slate-600">{label}</span>
    </span>
  )
}

