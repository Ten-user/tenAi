// components/ui/card.tsx
import { HTMLAttributes } from 'react'

export function Card({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`glass p-6 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardHover({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`glass-card p-6 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function Badge({
  className = '',
  children,
  tone = 'default',
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: 'default' | 'success' | 'warn' | 'info' }) {
  const tones: Record<string, string> = {
    default: 'bg-white/10 text-gray-300',
    success: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
    warn: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
    info: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30',
  }
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
