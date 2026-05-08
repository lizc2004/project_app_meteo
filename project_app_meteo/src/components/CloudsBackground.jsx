// Sfondo decorativo con nuvole SVG animate.
// Posizionato fisso, dietro tutto, completamente non interattivo.
export default function CloudsBackground() {
  return (
    <div className="clouds" aria-hidden="true">
      <Cloud className="cloud cloud--1" />
      <Cloud className="cloud cloud--2" />
      <Cloud className="cloud cloud--3" />
      <Cloud className="cloud cloud--4" />
      <Cloud className="cloud cloud--5" />
      <Cloud className="cloud cloud--6" />
    </div>
  )
}

function Cloud({ className }) {
  // Una nuvola in SVG: più ellissi sovrapposte per un look soffice
  return (
    <svg
      className={className}
      viewBox="0 0 200 80"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
    >
      <g fill="currentColor">
        <ellipse cx="50" cy="55" rx="40" ry="22" />
        <ellipse cx="90" cy="42" rx="35" ry="28" />
        <ellipse cx="130" cy="50" rx="40" ry="25" />
        <ellipse cx="160" cy="58" rx="30" ry="18" />
        <ellipse cx="100" cy="60" rx="55" ry="18" />
      </g>
    </svg>
  )
}
