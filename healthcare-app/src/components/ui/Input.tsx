import * as React from 'react'
import { cn } from '../../lib/cn'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, hasError, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        'h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400',
        'border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20',
        hasError && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
        className,
      )}
      {...props}
    />
  )
})

