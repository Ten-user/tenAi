// components/site-header.tsx
import Link from 'next/link'
import { Sparkles } from 'lucide-react'

const LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/studio', label: 'Studio' },
  { href: '/explore', label: 'Explore APIs' },
  { href: '/marketplace', label: 'Marketplace' },
]

export function SiteHeader({ active }: { active?: string }) {
  return (
    <header className="relative z-10 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold">
            API <span className="neon-text">Alchemist</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`transition-colors ${
                active === link.href ? 'text-cyan-300' : 'text-gray-400 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/studio" className="btn-primary text-sm py-2">
          New Tool
        </Link>
      </div>
    </header>
  )
}
