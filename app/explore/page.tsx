// app/explore/page.tsx
'use client'

import { useMemo, useState } from 'react'
import { SiteHeader } from '@/components/site-header'
import { CardHover, Badge } from '@/components/ui/card'
import { API_CATEGORIES, API_REGISTRY } from '@/lib/registry/apis'
import { Search, ArrowRight, ExternalLink } from 'lucide-react'
import Link from 'next/link'

export default function ExplorePage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | 'All'>('All')

  const filtered = useMemo(() => {
    return API_REGISTRY.filter((api) => {
      const matchesQuery =
        !query ||
        api.name.toLowerCase().includes(query.toLowerCase()) ||
        api.description.toLowerCase().includes(query.toLowerCase())
      const matchesCategory = category === 'All' || api.category === category
      return matchesQuery && matchesCategory
    })
  }, [query, category])

  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <SiteHeader active="/explore" />

      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Explore the <span className="neon-text">Free API Registry</span>
          </h1>
          <p className="text-gray-400 max-w-2xl">
            A curated catalog of free, no-key public APIs — the building blocks the AI Alchemist
            and the visual Studio use to assemble your tools.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search APIs by name or description..."
              className="input-field pl-10"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field md:w-56"
          >
            <option value="All">All categories</option>
            {API_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Showing {filtered.length} of {API_REGISTRY.length} APIs
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((api) => (
            <CardHover key={api.id}>
              <div className="flex items-start justify-between mb-3">
                <Badge tone="info">{api.category}</Badge>
                <Badge tone="success">Free</Badge>
              </div>
              <h3 className="font-semibold text-lg mb-1">{api.name}</h3>
              <p className="text-sm text-gray-400 mb-4">{api.description}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {api.outputFields.slice(0, 3).map((f) => (
                  <span key={f.key} className="text-xs px-2 py-1 rounded-md bg-white/5 text-gray-400">
                    {f.key}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between text-sm">
                {api.docs ? (
                  <a
                    href={api.docs}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gray-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    Docs <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span />
                )}
                <Link
                  href={`/studio?apiId=${api.id}`}
                  className="text-cyan-300 hover:text-cyan-200 flex items-center gap-1 font-medium"
                >
                  Use in Studio <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </CardHover>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            No APIs match your search. Try a different term or category.
          </div>
        )}
      </section>
    </main>
  )
}
