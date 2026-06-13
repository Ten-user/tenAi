import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'API Alchemist - Turn Free APIs into Gold',
  description: 'Combine 700+ free APIs with AI to create monetizable tools without code. No dev team required.',
  keywords: ['API', 'no-code', 'AI', 'workflow', 'automation', 'SaaS'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
