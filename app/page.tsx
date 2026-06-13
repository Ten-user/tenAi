import Link from 'next/link'
import {
  Sparkles,
  Zap,
  Workflow,
  Rocket,
  Code2,
  Layers,
  ArrowRight,
  Github,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Workflow,
    title: 'Visual Workflow Builder',
    desc: 'Drag, drop, and chain together hundreds of free public APIs into automated pipelines — zero code required.',
  },
  {
    icon: Sparkles,
    title: 'AI Co-Pilot',
    desc: 'Describe what you want in plain English. The AI Alchemist designs the workflow, picks the APIs, and wires it up for you.',
  },
  {
    icon: Layers,
    title: '700+ Free APIs',
    desc: 'A curated, always-online registry of free public APIs spanning weather, finance, AI, geo, entertainment, and more.',
  },
  {
    icon: Rocket,
    title: 'One-Click Publish',
    desc: 'Turn any workflow into a hosted micro-tool with its own shareable link, embeddable widget, or REST endpoint.',
  },
  {
    icon: Code2,
    title: 'Instant API Endpoint',
    desc: 'Every workflow becomes an instant API you can call from your own apps — complete with auto-generated docs.',
  },
  {
    icon: Zap,
    title: 'Monetize It',
    desc: 'Set usage limits, add a paywall, or sell access to your workflow in the Marketplace and earn from every run.',
  },
]

const STEPS = [
  {
    n: '01',
    title: 'Describe your idea',
    desc: '"Build me a tool that takes a city name and returns the weather, a fun fact, and a matching playlist mood."',
  },
  {
    n: '02',
    title: 'AI builds the workflow',
    desc: 'API Alchemist selects the right free APIs, maps the data between them, and generates a working pipeline.',
  },
  {
    n: '03',
    title: 'Customize & test',
    desc: 'Tweak inputs, outputs, and branding visually in the Studio — preview results in real time.',
  },
  {
    n: '04',
    title: 'Publish & profit',
    desc: 'Ship it as a public tool, embeddable widget, or paid API. Track usage and revenue from your dashboard.',
  },
]

export default function LandingPage() {
  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute top-1/3 -right-40 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse-slow" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center glow-animate">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">
            API <span className="neon-text">Alchemist</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-gray-300">
          <Link href="/explore" className="hover:text-white transition-colors">
            Explore APIs
          </Link>
          <Link href="/marketplace" className="hover:text-white transition-colors">
            Marketplace
          </Link>
          <a
            href="https://github.com/public-apis/public-apis"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors flex items-center gap-1"
          >
            <Github className="w-4 h-4" /> API Source
          </a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="btn-ghost text-sm py-2">
            Sign in
          </Link>
          <Link href="/studio" className="btn-primary text-sm py-2">
            Start Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full text-sm text-cyan-300 mb-8 animate-float">
          <Sparkles className="w-4 h-4" />
          Turn free APIs into paid products — with AI
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
          Combine{' '}
          <span className="neon-text bg-300% animate-gradient">700+ Free APIs</span>
          <br /> Into Tools People Pay For
        </h1>
        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
          API Alchemist lets anyone — no developers needed — describe an idea,
          and instantly get a working AI-powered tool built from real,
          free public APIs. Build it, brand it, and sell it.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/studio" className="btn-primary flex items-center gap-2 text-base px-8 py-3">
            Build Your First Tool <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/explore" className="btn-ghost text-base px-8 py-3">
            Browse the API Registry
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-3 gap-4 max-w-xl mx-auto text-center">
          {[
            ['700+', 'Free APIs Indexed'],
            ['0', 'Lines of Code'],
            ['<60s', 'To Working Prototype'],
          ].map(([stat, label]) => (
            <div key={label} className="glass rounded-xl py-4">
              <div className="text-2xl md:text-3xl font-bold neon-text">{stat}</div>
              <div className="text-xs text-gray-400 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
          Everything you need to <span className="neon-text">alchemize</span> APIs
        </h2>
        <p className="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
          From idea to monetized micro-SaaS — without touching a backend.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass-card p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-600/20 flex items-center justify-center mb-4 neon-border">
                <f.icon className="w-6 h-6 text-cyan-300" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          From idea to income in <span className="neon-text">4 steps</span>
        </h2>
        <div className="space-y-6">
          {STEPS.map((s) => (
            <div key={s.n} className="glass flex gap-6 p-6 items-start">
              <div className="text-3xl font-extrabold neon-text shrink-0">{s.n}</div>
              <div>
                <h3 className="font-semibold text-lg mb-1">{s.title}</h3>
                <p className="text-sm text-gray-400">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-24 text-center">
        <div className="glass p-10 neon-border">
          <h2 className="text-3xl font-bold mb-4">Ready to turn APIs into income?</h2>
          <p className="text-gray-400 mb-8">
            Join builders shipping AI-powered micro-tools without a single line of code.
          </p>
          <Link href="/studio" className="btn-primary inline-flex items-center gap-2 px-8 py-3">
            Open the Studio <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-sm text-gray-500">
        Built with free public APIs from the{' '}
        <a
          className="underline hover:text-gray-300"
          href="https://github.com/public-apis/public-apis"
          target="_blank"
          rel="noreferrer"
        >
          public-apis
        </a>{' '}
        community list. © {new Date().getFullYear()} API Alchemist.
      </footer>
    </main>
  )
}
