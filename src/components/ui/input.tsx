import * as React from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "bg-black text-white border border-zinc-700 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-1 focus:ring-white",
        className
      )}
    />
  )
}
