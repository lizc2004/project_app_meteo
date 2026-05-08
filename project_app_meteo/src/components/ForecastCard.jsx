import { iconUrl } from '../api/weather'

const WEEKDAYS = [
  'Domenica',
  'Lunedì',
  'Martedì',
  'Mercoledì',
  'Giovedì',
  'Venerdì',
  'Sabato',
]

export default function ForecastCard({ day, isFirst }) {
  const date = new Date(day.date + 'T12:00:00')
  const weekday = WEEKDAYS[date.getDay()]
  const dayMonth = `${date.getDate()}/${date.getMonth() + 1}`

  return (
    <article className="forecast-card">
      <header className="forecast-card-head">
        <span className="forecast-weekday">{isFirst ? 'Oggi' : weekday}</span>
        <span className="forecast-date">{dayMonth}</span>
      </header>

      <img
        src={iconUrl(day.icon)}
        alt={day.description}
        className="forecast-icon"
        width="64"
        height="64"
      />

      <p className="forecast-description">{day.description}</p>

      <div className="forecast-temps">
        <span className="temp-max">{day.tempMax}°</span>
        <span className="temp-sep" aria-hidden="true">/</span>
        <span className="temp-min">{day.tempMin}°</span>
      </div>

      {day.pop > 0 && (
        <div className="forecast-pop" title="Probabilità di pioggia">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2.5C8 8 5 12 5 15.5a7 7 0 0 0 14 0C19 12 16 8 12 2.5z" />
          </svg>
          <span>{Math.round(day.pop * 100)}%</span>
        </div>
      )}
    </article>
  )
}
