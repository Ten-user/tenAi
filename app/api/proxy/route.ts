// app/api/proxy/route.ts
import { NextRequest, NextResponse } from 'next/server'

// A minimal allowlist-based proxy so the Studio's client-side "test step"
// preview can call third-party APIs without hitting browser CORS errors.
// Only hosts used by the API_REGISTRY should be added here.
const ALLOWED_HOSTS = [
  'api.open-meteo.com',
  'geocoding-api.open-meteo.com',
  'restcountries.com',
  'api.coingecko.com',
  'api.frankfurter.app',
  'numbersapi.com',
  'api.quotable.io',
  'v2.jokeapi.dev',
  'dog.ceo',
  'catfact.ninja',
  'api.agify.io',
  'api.nationalize.io',
  'api.genderize.io',
  'opentdb.com',
  'api.adviceslip.com',
]

export async function GET(req: NextRequest) {
  const target = req.nextUrl.searchParams.get('url')
  if (!target) {
    return NextResponse.json({ error: 'Missing "url" query parameter.' }, { status: 400 })
  }

  let parsed: URL
  try {
    parsed = new URL(target)
  } catch {
    return NextResponse.json({ error: 'Invalid URL.' }, { status: 400 })
  }

  if (!ALLOWED_HOSTS.includes(parsed.hostname)) {
    return NextResponse.json({ error: `Host "${parsed.hostname}" is not allowlisted.` }, { status: 403 })
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    const contentType = upstream.headers.get('content-type') || 'application/json'
    const body = await upstream.text()

    return new NextResponse(body, {
      status: upstream.status,
      headers: { 'content-type': contentType },
    })
  } catch (err) {
    console.error('proxy error', err)
    return NextResponse.json({ error: 'Upstream request failed.' }, { status: 502 })
  }
}
