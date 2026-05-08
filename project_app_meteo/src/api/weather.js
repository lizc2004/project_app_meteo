// OpenWeather API service
// Docs: https://openweathermap.org/api

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const BASE_URL = 'https://api.openweathermap.org'

function assertKey() {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    throw new Error(
      'OpenWeather API key mancante. Imposta VITE_OPENWEATHER_API_KEY nel file .env',
    )
  }
}

/**
 * Cerca città tramite il geocoding di OpenWeather.
 * Ritorna fino a `limit` risultati [{name, country, state, lat, lon}].
 */
export async function searchCities(query, limit = 5) {
  assertKey()
  if (!query || query.trim().length < 2) return []

  const url = `${BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(
    query,
  )}&limit=${limit}&appid=${API_KEY}`

  const res = await fetch(url)
  if (!res.ok) throw new Error('Errore nella ricerca città')
  const data = await res.json()
  return data.map((c) => ({
    name: c.name,
    country: c.country,
    state: c.state,
    lat: c.lat,
    lon: c.lon,
  }))
}

/**
 * Reverse geocoding: da lat/lon a città.
 */
export async function reverseGeocode(lat, lon) {
  assertKey()
  const url = `${BASE_URL}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Errore reverse geocoding')
  const data = await res.json()
  return data[0] || null
}

/**
 * Meteo attuale per coordinate.
 */
export async function getCurrentWeather(lat, lon, units = 'metric', lang = 'it') {
  assertKey()
  const url = `${BASE_URL}/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&lang=${lang}&appid=${API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Errore nel recupero meteo attuale')
  return res.json()
}

/**
 * Previsioni 5 giorni / 3 ore.
 * Restituisce array raggruppato per giorno con min/max/icona/descrizione.
 */
export async function getForecast(lat, lon, units = 'metric', lang = 'it') {
  assertKey()
  const url = `${BASE_URL}/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${units}&lang=${lang}&appid=${API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Errore nel recupero previsioni')
  const data = await res.json()
  return groupForecastByDay(data.list)
}

/**
 * Raggruppa le previsioni 3-orarie per giorno.
 * Per ogni giorno calcola min/max e prende la voce più vicina alle 12:00 come "rappresentativa".
 */
function groupForecastByDay(list) {
  const days = new Map()

  for (const item of list) {
    const date = new Date(item.dt * 1000)
    const key = date.toISOString().slice(0, 10) // YYYY-MM-DD

    if (!days.has(key)) {
      days.set(key, {
        date: key,
        dt: item.dt,
        tempMin: item.main.temp_min,
        tempMax: item.main.temp_max,
        items: [],
      })
    }

    const day = days.get(key)
    day.tempMin = Math.min(day.tempMin, item.main.temp_min)
    day.tempMax = Math.max(day.tempMax, item.main.temp_max)
    day.items.push(item)
  }

  // Per ogni giorno scegli la voce più vicina alle 12:00 come rappresentativa
  const result = []
  for (const day of days.values()) {
    const noonItem =
      day.items.reduce((best, cur) => {
        const hour = new Date(cur.dt * 1000).getHours()
        const bestHour = new Date(best.dt * 1000).getHours()
        return Math.abs(hour - 12) < Math.abs(bestHour - 12) ? cur : best
      }, day.items[0])

    result.push({
      date: day.date,
      dt: day.dt,
      tempMin: Math.round(day.tempMin),
      tempMax: Math.round(day.tempMax),
      icon: noonItem.weather[0].icon,
      main: noonItem.weather[0].main,
      description: noonItem.weather[0].description,
      pop: Math.max(...day.items.map((i) => i.pop || 0)), // probabilità precipitazione max
    })
  }

  return result.slice(0, 5)
}

/**
 * URL dell'icona meteo OpenWeather.
 */
export function iconUrl(icon, size = '2x') {
  return `https://openweathermap.org/img/wn/${icon}@${size}.png`
}
