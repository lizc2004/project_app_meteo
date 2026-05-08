// Sfondo decorativo: nuvole basate sull'immagine darkCloud.png
// (https://github.com/spite/CSS3DClouds) animate orizzontalmente.
export default function CloudsBackground() {
  return (
    <div className="clouds" aria-hidden="true">
      <div className="cloud cloud--1" />
      <div className="cloud cloud--2" />
      <div className="cloud cloud--3" />
      <div className="cloud cloud--4" />
      <div className="cloud cloud--5" />
      <div className="cloud cloud--6" />
    </div>
  )
}
