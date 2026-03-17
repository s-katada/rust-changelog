import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import VersionDetail from './pages/VersionDetail'
import Compare from './pages/Compare'

function App() {
  const location = useLocation()

  const navLink = (to: string, label: string) => {
    const active = location.pathname === to || (to === '/' && location.pathname === '/')
    return (
      <Link
        to={to}
        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          active
            ? 'bg-orange-100 text-orange-800'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-900 font-mono">Rust Changelog</span>
            </Link>
            <div className="flex items-center gap-1">
              {navLink('/', 'Versions')}
              {navLink('/compare', 'Compare')}
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/versions/:id" element={<VersionDetail />} />
          <Route path="/compare" element={<Compare />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
