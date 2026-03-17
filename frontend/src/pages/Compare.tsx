import { useEffect, useState } from 'react'
import { fetchVersions, fetchCompare, type VersionSummary, type CompareResponse } from '../api'
import { CATEGORY_COLORS } from '../components/categoryColors'
import ChangelogEntry from '../components/ChangelogEntry'

export default function Compare() {
  const [versions, setVersions] = useState<VersionSummary[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [result, setResult] = useState<CompareResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingVersions, setLoadingVersions] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchVersions()
      .then(setVersions)
      .catch((e) => setError(e.message))
      .finally(() => setLoadingVersions(false))
  }, [])

  useEffect(() => {
    if (!from || !to) {
      setResult(null)
      return
    }
    setLoading(true)
    setError(null)
    fetchCompare(from, to)
      .then(setResult)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [from, to])

  const totalChanges = result
    ? result.versions.reduce(
        (sum, v) => sum + Object.values(v.categories).reduce((s, entries) => s + entries.length, 0),
        0,
      )
    : 0

  const categorySummary = result
    ? result.versions.reduce<Record<string, number>>((acc, v) => {
        for (const [cat, entries] of Object.entries(v.categories)) {
          acc[cat] = (acc[cat] ?? 0) + entries.length
        }
        return acc
      }, {})
    : {}

  if (loadingVersions) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Compare Versions</h1>
        <p className="text-gray-500 text-sm mt-1">See all changes between two Rust releases</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            <option value="">Select version...</option>
            {versions.map((v) => (
              <option key={v.version} value={v.version}>
                {v.version} ({v.date})
              </option>
            ))}
          </select>
        </div>
        <svg
          className="w-5 h-5 text-gray-400 shrink-0 hidden sm:block"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            <option value="">Select version...</option>
            {versions.map((v) => (
              <option key={v.version} value={v.version}>
                {v.version} ({v.date})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="text-center py-8">
          <p className="text-red-500">{error}</p>
        </div>
      )}

      {!loading && !result && from && to && !error && null}

      {!loading && !from && !to && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">Select two versions to compare</p>
          <p className="text-sm mt-1">Choose a start and end version above</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
              <span className="font-mono font-semibold">{result.from}</span>
              <span>to</span>
              <span className="font-mono font-semibold">{result.to}</span>
              <span className="text-gray-400 ml-auto">{totalChanges} total changes</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(categorySummary)
                .sort(([, a], [, b]) => b - a)
                .map(([cat, count]) => {
                  const colors = CATEGORY_COLORS[cat] ?? CATEGORY_COLORS['default']
                  return (
                    <span
                      key={cat}
                      className={`px-2 py-0.5 rounded text-xs font-medium ${colors.bg} ${colors.text}`}
                    >
                      {cat}: {count}
                    </span>
                  )
                })}
            </div>
          </div>

          {result.versions.map((v) => (
            <div key={v.version} className="space-y-3">
              <div className="flex items-baseline gap-3">
                <h2 className="text-lg font-bold font-mono text-gray-900">{v.version}</h2>
                <span className="text-sm text-gray-400">{v.date}</span>
              </div>
              <div className="space-y-3">
                {Object.entries(v.categories).map(([cat, entries]) => {
                  const colors = CATEGORY_COLORS[cat] ?? CATEGORY_COLORS['default']
                  return (
                    <div key={cat} className={`rounded-lg border ${colors.border} overflow-hidden`}>
                      <div className={`px-4 py-2 ${colors.bg}`}>
                        <span className={`font-medium text-sm ${colors.text}`}>{cat}</span>
                        <span className={`text-xs ml-2 ${colors.text} opacity-60`}>({entries.length})</span>
                      </div>
                      <ul className="px-4 py-2 bg-white">
                        {entries.map((entry, i) => (
                          <ChangelogEntry key={i} description={entry.description} />
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
