// lib/registry/apis.ts
// A curated subset of free, no-key-or-simple-key public APIs, modeled after
// the community-maintained "public-apis" list (https://github.com/public-apis/public-apis).
// Each entry describes how API Alchemist can call the API and what shape of
// data it returns, so the workflow engine and AI planner can chain them together.

export type ApiParam = {
  name: string
  type: 'string' | 'number' | 'boolean'
  required?: boolean
  description?: string
  default?: string | number | boolean
}

export type ApiDefinition = {
  id: string
  name: string
  category: string
  description: string
  baseUrl: string
  path: string // may contain {param} placeholders
  method: 'GET' | 'POST'
  auth: 'none' | 'apiKey' | 'header'
  authParam?: string // query param or header name for the key, if any
  params: ApiParam[]
  // dot-path hints into the JSON response, used by the AI planner to map fields
  outputFields: { key: string; path: string; description: string }[]
  docs?: string
}

export const API_CATEGORIES = [
  'Weather',
  'Geo & Location',
  'Finance & Crypto',
  'Entertainment',
  'Text & AI',
  'Animals',
  'Open Data',
  'Utilities',
] as const

export const API_REGISTRY: ApiDefinition[] = [
  {
    id: 'open-meteo-current',
    name: 'Open-Meteo Current Weather',
    category: 'Weather',
    description: 'Free, no-key weather forecast API with current conditions for any coordinate.',
    baseUrl: 'https://api.open-meteo.com',
    path: '/v1/forecast',
    method: 'GET',
    auth: 'none',
    params: [
      { name: 'latitude', type: 'number', required: true },
      { name: 'longitude', type: 'number', required: true },
      { name: 'current_weather', type: 'boolean', required: true, default: true },
    ],
    outputFields: [
      { key: 'temperature', path: 'current_weather.temperature', description: 'Current temperature (°C)' },
      { key: 'windspeed', path: 'current_weather.windspeed', description: 'Wind speed (km/h)' },
      { key: 'weathercode', path: 'current_weather.weathercode', description: 'WMO weather code' },
    ],
    docs: 'https://open-meteo.com/en/docs',
  },
  {
    id: 'open-meteo-geocode',
    name: 'Open-Meteo Geocoding',
    category: 'Geo & Location',
    description: 'Free geocoding: resolve a city name to latitude/longitude.',
    baseUrl: 'https://geocoding-api.open-meteo.com',
    path: '/v1/search',
    method: 'GET',
    auth: 'none',
    params: [
      { name: 'name', type: 'string', required: true, description: 'City name' },
      { name: 'count', type: 'number', default: 1 },
    ],
    outputFields: [
      { key: 'latitude', path: 'results[0].latitude', description: 'Latitude of the first match' },
      { key: 'longitude', path: 'results[0].longitude', description: 'Longitude of the first match' },
      { key: 'country', path: 'results[0].country', description: 'Country name' },
      { key: 'timezone', path: 'results[0].timezone', description: 'IANA timezone' },
    ],
    docs: 'https://open-meteo.com/en/docs/geocoding-api',
  },
  {
    id: 'restcountries',
    name: 'REST Countries',
    category: 'Geo & Location',
    description: 'Free API for country information: capital, population, currencies, flags, and more.',
    baseUrl: 'https://restcountries.com',
    path: '/v3.1/name/{name}',
    method: 'GET',
    auth: 'none',
    params: [{ name: 'name', type: 'string', required: true, description: 'Country name' }],
    outputFields: [
      { key: 'officialName', path: '[0].name.official', description: 'Official country name' },
      { key: 'capital', path: '[0].capital[0]', description: 'Capital city' },
      { key: 'population', path: '[0].population', description: 'Population count' },
      { key: 'region', path: '[0].region', description: 'World region' },
      { key: 'flag', path: '[0].flags.svg', description: 'Flag image URL' },
    ],
    docs: 'https://restcountries.com',
  },
  {
    id: 'coingecko-price',
    name: 'CoinGecko Simple Price',
    category: 'Finance & Crypto',
    description: 'Free, no-key crypto price lookup for thousands of coins in any fiat currency.',
    baseUrl: 'https://api.coingecko.com',
    path: '/api/v3/simple/price',
    method: 'GET',
    auth: 'none',
    params: [
      { name: 'ids', type: 'string', required: true, description: 'Comma-separated coin ids, e.g. bitcoin' },
      { name: 'vs_currencies', type: 'string', required: true, default: 'usd' },
    ],
    outputFields: [
      { key: 'price', path: '{ids}.{vs_currencies}', description: 'Latest price (dynamic key)' },
    ],
    docs: 'https://www.coingecko.com/en/api/documentation',
  },
  {
    id: 'frankfurter-fx',
    name: 'Frankfurter Exchange Rates',
    category: 'Finance & Crypto',
    description: 'Free, open-source ECB exchange-rate API. No key required.',
    baseUrl: 'https://api.frankfurter.app',
    path: '/latest',
    method: 'GET',
    auth: 'none',
    params: [
      { name: 'from', type: 'string', required: true, default: 'USD' },
      { name: 'to', type: 'string', required: true, default: 'EUR' },
    ],
    outputFields: [{ key: 'rate', path: 'rates.{to}', description: 'Exchange rate (dynamic key)' }],
    docs: 'https://www.frankfurter.app/docs/',
  },
  {
    id: 'numbers-trivia',
    name: 'Numbers API Trivia',
    category: 'Entertainment',
    description: 'Free API returning a fun trivia fact about a given number.',
    baseUrl: 'http://numbersapi.com',
    path: '/{number}/trivia',
    method: 'GET',
    auth: 'none',
    params: [{ name: 'number', type: 'number', required: true }],
    outputFields: [{ key: 'fact', path: '$root', description: 'Trivia text (plain string response)' }],
    docs: 'http://numbersapi.com',
  },
  {
    id: 'quotable-random',
    name: 'Quotable Random Quote',
    category: 'Entertainment',
    description: 'Free API for random inspirational quotes, filterable by tag and length.',
    baseUrl: 'https://api.quotable.io',
    path: '/random',
    method: 'GET',
    auth: 'none',
    params: [
      { name: 'tags', type: 'string', description: 'Comma-separated tags, e.g. motivational' },
      { name: 'maxLength', type: 'number' },
    ],
    outputFields: [
      { key: 'content', path: 'content', description: 'The quote text' },
      { key: 'author', path: 'author', description: 'Quote author' },
    ],
    docs: 'https://github.com/lukePeavey/quotable',
  },
  {
    id: 'jokeapi',
    name: 'JokeAPI',
    category: 'Entertainment',
    description: 'Free joke generator with category and safe-mode filters.',
    baseUrl: 'https://v2.jokeapi.dev',
    path: '/joke/{category}',
    method: 'GET',
    auth: 'none',
    params: [
      { name: 'category', type: 'string', default: 'Any', description: 'Programming, Misc, Pun, Spooky, Christmas, or Any' },
      { name: 'safe-mode', type: 'boolean', default: true },
    ],
    outputFields: [
      { key: 'joke', path: 'joke', description: 'Single-part joke text' },
      { key: 'setup', path: 'setup', description: 'Two-part joke setup' },
      { key: 'delivery', path: 'delivery', description: 'Two-part joke punchline' },
    ],
    docs: 'https://jokeapi.dev',
  },
  {
    id: 'dog-ceo',
    name: 'Dog CEO Random Image',
    category: 'Animals',
    description: 'Free API serving random dog images, optionally by breed.',
    baseUrl: 'https://dog.ceo',
    path: '/api/breeds/image/random',
    method: 'GET',
    auth: 'none',
    params: [],
    outputFields: [{ key: 'imageUrl', path: 'message', description: 'URL of a random dog image' }],
    docs: 'https://dog.ceo/dog-api/',
  },
  {
    id: 'catfact',
    name: 'Cat Facts',
    category: 'Animals',
    description: 'Free API returning a random fact about cats.',
    baseUrl: 'https://catfact.ninja',
    path: '/fact',
    method: 'GET',
    auth: 'none',
    params: [],
    outputFields: [{ key: 'fact', path: 'fact', description: 'Random cat fact' }],
    docs: 'https://catfact.ninja',
  },
  {
    id: 'agify',
    name: 'Agify Age Predictor',
    category: 'Utilities',
    description: 'Free API predicting age from a first name.',
    baseUrl: 'https://api.agify.io',
    path: '/',
    method: 'GET',
    auth: 'none',
    params: [{ name: 'name', type: 'string', required: true }],
    outputFields: [{ key: 'age', path: 'age', description: 'Predicted age' }],
    docs: 'https://agify.io',
  },
  {
    id: 'nationalize',
    name: 'Nationalize Predictor',
    category: 'Utilities',
    description: 'Free API predicting the likely nationality of a name.',
    baseUrl: 'https://api.nationalize.io',
    path: '/',
    method: 'GET',
    auth: 'none',
    params: [{ name: 'name', type: 'string', required: true }],
    outputFields: [
      { key: 'country', path: 'country[0].country_id', description: 'Most likely country code' },
      { key: 'probability', path: 'country[0].probability', description: 'Probability score' },
    ],
    docs: 'https://nationalize.io',
  },
  {
    id: 'genderize',
    name: 'Genderize Predictor',
    category: 'Utilities',
    description: 'Free API predicting the likely gender of a name.',
    baseUrl: 'https://api.genderize.io',
    path: '/',
    method: 'GET',
    auth: 'none',
    params: [{ name: 'name', type: 'string', required: true }],
    outputFields: [
      { key: 'gender', path: 'gender', description: 'Predicted gender' },
      { key: 'probability', path: 'probability', description: 'Probability score' },
    ],
    docs: 'https://genderize.io',
  },
  {
    id: 'open-trivia',
    name: 'Open Trivia DB',
    category: 'Entertainment',
    description: 'Free trivia question database with categories and difficulty levels.',
    baseUrl: 'https://opentdb.com',
    path: '/api.php',
    method: 'GET',
    auth: 'none',
    params: [
      { name: 'amount', type: 'number', default: 1 },
      { name: 'difficulty', type: 'string', description: 'easy, medium, or hard' },
    ],
    outputFields: [
      { key: 'question', path: 'results[0].question', description: 'Trivia question' },
      { key: 'correctAnswer', path: 'results[0].correct_answer', description: 'Correct answer' },
    ],
    docs: 'https://opentdb.com/api_config.php',
  },
  {
    id: 'advice-slip',
    name: 'Advice Slip',
    category: 'Text & AI',
    description: 'Free API returning a random short piece of advice.',
    baseUrl: 'https://api.adviceslip.com',
    path: '/advice',
    method: 'GET',
    auth: 'none',
    params: [],
    outputFields: [{ key: 'advice', path: 'slip.advice', description: 'Advice text' }],
    docs: 'https://api.adviceslip.com',
  },
]

export function getApiById(id: string) {
  return API_REGISTRY.find((a) => a.id === id)
}

export function getApisByCategory(category: string) {
  return API_REGISTRY.filter((a) => a.category === category)
}

export function searchApis(query: string) {
  const q = query.toLowerCase()
  return API_REGISTRY.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
  )
}
