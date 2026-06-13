// lib/workflow/examples.ts
import type { Workflow } from '@/types'

export const EXAMPLE_WORKFLOWS: Workflow[] = [
  {
    id: 'city-weather-vibe',
    name: 'City Weather + Vibe Report',
    description:
      'Type any city and get the current weather plus an AI-written "vibe report" for what to do today.',
    inputs: [
      { name: 'city', label: 'City name', type: 'string', required: true, placeholder: 'e.g. Maseru' },
    ],
    steps: [
      {
        id: 'geocode',
        apiId: 'open-meteo-geocode',
        label: 'Look up coordinates',
        inputs: { name: '{{input.city}}', count: 1 },
      },
      {
        id: 'weather',
        apiId: 'open-meteo-current',
        label: 'Get current weather',
        inputs: {
          latitude: '{{steps.geocode.latitude}}',
          longitude: '{{steps.geocode.longitude}}',
          current_weather: true,
        },
      },
    ],
    aiSummary: {
      enabled: true,
      prompt:
        'The weather in {{input.city}} is {{steps.weather.temperature}}°C with wind speed {{steps.weather.windspeed}} km/h (weather code {{steps.weather.weathercode}}). Write a short, friendly 2-sentence "vibe report" suggesting what kind of day this is and one activity suited to it.',
    },
    outputs: [
      { label: 'Temperature (°C)', source: '{{steps.weather.temperature}}' },
      { label: 'Wind speed (km/h)', source: '{{steps.weather.windspeed}}' },
      { label: 'Vibe Report', source: '{{ai.summary}}' },
    ],
    isPublic: true,
    isPaid: false,
    runCount: 482,
  },
  {
    id: 'crypto-fx-snapshot',
    name: 'Crypto + FX Snapshot',
    description:
      'Combine live Bitcoin price (CoinGecko) and currency exchange rates (Frankfurter) into one financial snapshot, with an AI market note.',
    inputs: [
      { name: 'coin', label: 'Coin id', type: 'string', required: true, placeholder: 'bitcoin' },
      { name: 'currency', label: 'Currency code', type: 'string', required: true, placeholder: 'usd' },
      { name: 'fxTarget', label: 'FX target currency', type: 'string', required: true, placeholder: 'EUR' },
    ],
    steps: [
      {
        id: 'price',
        apiId: 'coingecko-price',
        label: 'Get crypto price',
        inputs: { ids: '{{input.coin}}', vs_currencies: '{{input.currency}}' },
      },
      {
        id: 'fx',
        apiId: 'frankfurter-fx',
        label: 'Get exchange rate',
        inputs: { from: 'USD', to: '{{input.fxTarget}}' },
      },
    ],
    aiSummary: {
      enabled: true,
      prompt:
        'Bitcoin price: {{steps.price.price}} {{input.currency}}. USD to {{input.fxTarget}} rate: {{steps.fx.rate}}. Write one short sentence summarizing today\'s snapshot for a casual investor.',
    },
    outputs: [
      { label: 'Coin price', source: '{{steps.price.price}}' },
      { label: 'FX rate', source: '{{steps.fx.rate}}' },
      { label: 'Market Note', source: '{{ai.summary}}' },
    ],
    isPublic: true,
    isPaid: true,
    pricePerRunCents: 5,
    runCount: 219,
  },
  {
    id: 'name-profile-generator',
    name: 'Name Profile Generator',
    description:
      'Enter any first name and get a fun AI-written "profile" combining predicted age, gender, and nationality.',
    inputs: [
      { name: 'name', label: 'First name', type: 'string', required: true, placeholder: 'e.g. Thabo' },
    ],
    steps: [
      { id: 'age', apiId: 'agify', label: 'Predict age', inputs: { name: '{{input.name}}' } },
      { id: 'gender', apiId: 'genderize', label: 'Predict gender', inputs: { name: '{{input.name}}' } },
      { id: 'nationality', apiId: 'nationalize', label: 'Predict nationality', inputs: { name: '{{input.name}}' } },
    ],
    aiSummary: {
      enabled: true,
      prompt:
        'Name: {{input.name}}. Predicted age: {{steps.age.age}}. Predicted gender: {{steps.gender.gender}}. Predicted nationality code: {{steps.nationality.country}}. Write a fun, light-hearted 2-sentence "profile" for this name using these predictions, with a playful tone and a disclaimer that it\'s just for fun.',
    },
    outputs: [
      { label: 'Predicted Age', source: '{{steps.age.age}}' },
      { label: 'Predicted Gender', source: '{{steps.gender.gender}}' },
      { label: 'Predicted Nationality', source: '{{steps.nationality.country}}' },
      { label: 'Fun Profile', source: '{{ai.summary}}' },
    ],
    isPublic: true,
    isPaid: false,
    runCount: 1023,
  },
  {
    id: 'daily-motivation-card',
    name: 'Daily Motivation Card',
    description: 'Pulls a random quote and a number trivia fact, then has AI weave them into a daily motivation card.',
    inputs: [
      { name: 'luckyNumber', label: 'Your lucky number', type: 'number', required: true, placeholder: '7' },
    ],
    steps: [
      { id: 'quote', apiId: 'quotable-random', label: 'Get a quote', inputs: { tags: 'motivational' } },
      { id: 'trivia', apiId: 'numbers-trivia', label: 'Get number trivia', inputs: { number: '{{input.luckyNumber}}' } },
    ],
    aiSummary: {
      enabled: true,
      prompt:
        'Quote: "{{steps.quote.content}}" — {{steps.quote.author}}. Number fact about {{input.luckyNumber}}: {{steps.trivia.fact}}. Write a short, upbeat "daily motivation card" (3 sentences max) weaving these together.',
    },
    outputs: [
      { label: 'Quote', source: '{{steps.quote.content}}' },
      { label: 'Author', source: '{{steps.quote.author}}' },
      { label: 'Motivation Card', source: '{{ai.summary}}' },
    ],
    isPublic: true,
    isPaid: false,
    runCount: 657,
  },
]

export function getExampleById(id: string) {
  return EXAMPLE_WORKFLOWS.find((w) => w.id === id)
}
