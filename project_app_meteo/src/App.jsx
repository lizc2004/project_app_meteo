import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import CityDetail from './pages/CityDetail'
import CloudsBackground from './components/CloudsBackground'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <CloudsBackground />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/city/:cityName" element={<CityDetail />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}
