import SearchBar from '../components/SearchBar'

export default function Home() {
  return (
    <main className="home">
      <div className="home-inner">
        <h1 className="home-title">Mi devo portare l'ombrello?</h1>
        <p className="home-subtitle">
          Cerca una città e scopri il meteo attuale e le previsioni dei
          prossimi 5 giorni.
        </p>

        <SearchBar autoFocus />

        <p className="home-hint">
          Suggerimento: digita almeno 2 lettere e premi Invio o seleziona un
          risultato.
        </p>
      </div>
    </main>
  )
}
