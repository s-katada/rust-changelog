import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchVersion, type Version } from '../api'
import { CATEGORY_COLORS } from '../components/categoryColors'
import CategoryFilter from '../components/CategoryFilter'
import ChangelogEntry from '../components/ChangelogEntry'

export default function VersionDetail() {
  const { id } = useParams<{ id: string }>()
  const [version, setVersion] = useState<Version | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeCategories, setActiveCategories] = useState<Set<string>>(new Set())
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchVersion(id)
      .then((data) => {
        setVersion(data)
        const cats = new Set(Object.keys(data.categories))
        setActiveCategories(cats)
        setExpandedCategories(new Set(cats))
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  const toggleCategory = (cat: string) => {
    setActiveCategories((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const toggleExpanded = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !version) {
    return (
      <div className="text-center py-16">
        <p className="text-red-500 text-lg">Failed to load version</p>
        <p className="text-gray-400 text-sm mt-1">{error}</p>
        <Link to="/" className="inline-block mt-4 text-orange-600 hover:text-orange-700 text-sm">
          Back to versions
        </Link>
      </div>
    )
  }

  const categories = Object.keys(version.categories)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-mono">Rust {version.version}</h1>
        <p className="text-gray-500 text-sm mt-1">Released {version.date}</p>
      </div>

      <CategoryFilter categories={categories} active={activeCategories} onToggle={toggleCategory} />

      <div className="space-y-4">
        {categories
          .filter((cat) => activeCategories.has(cat))
          .map((cat) => {
            const colors = CATEGORY_COLORS[cat] ?? CATEGORY_COLORS['default']
            const entries = version.categories[cat]
            const expanded = expandedCategories.has(cat)
            return (
              <div key={cat} className={`rounded-lg border ${colors.border} overflow-hidden`}>
                <button
                  onClick={() => toggleExpanded(cat)}
                  className={`w-full flex items-center justify-between px-4 py-3 ${colors.bg} cursor-pointer`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`font-medium text-sm ${colors.text}`}>{cat}</span>
                    <span className={`text-xs ${colors.text} opacity-60`}>({entries.length})</span>
                  </div>
                  <svg
                    className={`w-4 h-4 ${colors.text} transition-transform ${expanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {expanded && (
                  <ul className="px-4 py-2 bg-white">
                    {entries.map((entry, i) => (
                      <ChangelogEntry key={i} description={entry.description} />
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}
