import * as React from 'react'
import { cn } from '@/lib/utils'

export function Button({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
    >
      {children}
    </button>
  )
}
