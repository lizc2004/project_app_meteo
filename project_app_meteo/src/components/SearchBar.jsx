import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchCities } from '../api/weather'

export default function SearchBar({ autoFocus = false }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [highlight, setHighlight] = useState(-1)
  const wrapperRef = useRef(null)
  const navigate = useNavigate()

  // Debounce della ricerca
  useEffect(() => {
    if (query.trim().length < 2) {
      // niente ricerche per query troppo corte
      return
    }

    let cancelled = false
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const cities = await searchCities(query)
        if (cancelled) return
        setResults(cities)
        setOpen(true)
        setError('')
      } catch (err) {
        if (cancelled) return
        console.error('Errore ricerca città:', err)
        setError(err.message)
        setResults([])
        setOpen(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 350)

    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [query])

  // Chiudi suggerimenti se clicchi fuori
  useEffect(() => {
    function onDocClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  function goToCity(city) {
    const slug = city.name.toLowerCase().replace(/\s+/g, '-')
    navigate(`/city/${encodeURIComponent(slug)}`, {
      state: {
        name: city.name,
        country: city.country,
        state: city.state,
        lat: city.lat,
        lon: city.lon,
      },
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (highlight >= 0 && results[highlight]) {
      goToCity(results[highlight])
    } else if (results[0]) {
      goToCity(results[0])
    }
  }

  function handleKeyDown(e) {
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <form onSubmit={handleSubmit} className="search-form" role="search">
        <span className="search-icon" aria-hidden="true">
          {/* lente di ingrandimento SVG */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </span>
        <input
          type="text"
          className="search-input"
          placeholder="Cerca una città…"
          value={query}
          onChange={(e) => {
            const v = e.target.value
            setQuery(v)
            setHighlight(-1)
            if (v.trim().length < 2) {
              setResults([])
              setError('')
              setOpen(false)
            }
          }}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          aria-label="Cerca una città"
          autoComplete="off"
        />
        {loading && <span className="search-loading" aria-hidden="true" />}
      </form>

      {open && (results.length > 0 || error) && (
        <ul className="search-results" role="listbox">
          {error && <li className="search-error">{error}</li>}
          {results.map((c, i) => (
            <li
              key={`${c.lat}-${c.lon}`}
              role="option"
              aria-selected={highlight === i}
              className={highlight === i ? 'is-highlighted' : ''}
              onMouseEnter={() => setHighlight(i)}
              onMouseDown={(e) => {
                e.preventDefault()
                goToCity(c)
              }}
            >
              <span className="city-name">{c.name}</span>
              <span className="city-meta">
                {[c.state, c.country].filter(Boolean).join(', ')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
