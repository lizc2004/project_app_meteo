import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  getCurrentWeather,
  getForecast,
  searchCities,
} from '../api/weather'
import ForecastCard from '../components/ForecastCard'
import SearchBar from '../components/SearchBar'
import WeatherIcon from '../components/WeatherIcon'

export default function CityDetail() {
  const { cityName } = useParams()
  const location = useLocation()

  const [city, setCity] = useState(location.state || null)
  const [current, setCurrent] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Se non arrivo dal navigate (es. link diretto), risolvo il nome con geocoding
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        let target = city
        if (!target) {
          const matches = await searchCities(decodeURIComponent(cityName), 1)
          if (matches.length === 0) {
            throw new Error('Città non trovata')
          }
          target = matches[0]
          if (!cancelled) setCity(target)
        }

        const [cur, fc] = await Promise.all([
          getCurrentWeather(target.lat, target.lon),
          getForecast(target.lat, target.lon),
        ])

        if (!cancelled) {
          setCurrent(cur)
          setForecast(fc)
        }
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
    // ricarica se cambia il param di rotta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityName])

  return (
    <main className="detail">
      <header className="detail-header">
        <Link to="/" className="back-link" aria-label="Torna alla home">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m12 19-7-7 7-7" />
            <path d="M19 12H5" />
          </svg>
          <span>Home</span>
        </Link>
        <div className="detail-search">
          <SearchBar />
        </div>
      </header>

      {loading && <p className="state-message">Caricamento meteo…</p>}

      {error && (
        <div className="state-message error">
          <p>{error}</p>
          <Link to="/" className="btn-link">Torna alla home</Link>
        </div>
      )}

      {!loading && !error && current && city && (
        <>
          <section className="current">
            <div className="current-place">
              <h1>{city.name}</h1>
              <p className="current-place-meta">
                {[city.state, city.country].filter(Boolean).join(', ')}
              </p>
            </div>

            <div className="current-main">
              <WeatherIcon
                code={current.weather[0].icon}
                size={140}
                alt={current.weather[0].description}
                className="current-icon"
              />
              <div className="current-temp-block">
                <p className="current-temp">
                  {Math.round(current.main.temp)}°
                </p>
                <p className="current-desc">
                  {current.weather[0].description}
                </p>
                <p className="current-feels">
                  Percepita {Math.round(current.main.feels_like)}°
                </p>
                <p className="current-updated">
                  Aggiornato alle {formatLocalTime(current)} (ora locale)
                </p>
              </div>
            </div>

            <UmbrellaHint forecast={forecast} current={current} />

            <dl className="current-stats">
              <div>
                <dt>Min / Max</dt>
                <dd>
                  {Math.round(current.main.temp_min)}° /{' '}
                  {Math.round(current.main.temp_max)}°
                </dd>
              </div>
              <div>
                <dt>Umidità</dt>
                <dd>{current.main.humidity}%</dd>
              </div>
              <div>
                <dt>Vento</dt>
                <dd>{Math.round(current.wind.speed * 3.6)} km/h</dd>
              </div>
              <div>
                <dt>Pressione</dt>
                <dd>{current.main.pressure} hPa</dd>
              </div>
            </dl>
          </section>

          <section className="forecast">
            <h2 className="section-title">Prossimi 5 giorni</h2>
            <div className="forecast-grid">
              {forecast.map((day, i) => (
                <ForecastCard key={day.date} day={day} isFirst={i === 0} />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  )
}

function formatLocalTime(current) {
  // current.dt è UTC, current.timezone è offset in secondi dalla città
  const local = new Date((current.dt + current.timezone) * 1000)
  const hh = String(local.getUTCHours()).padStart(2, '0')
  const mm = String(local.getUTCMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function UmbrellaHint({ forecast, current }) {
  // L'utente vuole sapere "mi devo portare l'ombrello?" - controllo pioggia oggi
  const today = forecast[0]
  const rainNow =
    current.weather[0].main === 'Rain' || current.weather[0].main === 'Drizzle'
  const rainToday = today && (today.pop >= 0.3 || ['Rain', 'Drizzle', 'Thunderstorm'].includes(today.main))

  let message = 'No, oggi puoi lasciarlo a casa.'
  let modifier = 'umbrella-hint--no'
  if (rainNow) {
    message = 'Sì, sta piovendo proprio ora.'
    modifier = 'umbrella-hint--yes'
  } else if (rainToday) {
    message = `Sì, possibilità di pioggia oggi (${Math.round(today.pop * 100)}%).`
    modifier = 'umbrella-hint--yes'
  }

  return (
    <p className={`umbrella-hint ${modifier}`}>
      <strong>Mi devo portare l'ombrello?</strong> {message}
    </p>
  )
}
