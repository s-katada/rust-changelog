import { useCallback, useEffect, useState } from 'react'
import { fetchVersions, type VersionSummary } from '../api'
import SearchBar from '../components/SearchBar'
import VersionList from '../components/VersionList'

export default function Home() {
  const [versions, setVersions] = useState<VersionSummary[]>([])
  const [filtered, setFiltered] = useState<VersionSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchVersions()
      .then((data) => {
        setVersions(data)
        setFiltered(data)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = useCallback(
    (query: string) => {
      if (!query.trim()) {
        setFiltered(versions)
      } else {
        const q = query.toLowerCase()
        setFiltered(versions.filter((v) => v.version.toLowerCase().includes(q) || v.date.includes(q)))
      }
    },
    [versions],
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-red-500 text-lg">Failed to load versions</p>
        <p className="text-gray-400 text-sm mt-1">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Rust Releases</h1>
        <p className="text-gray-500 text-sm mt-1">Browse all Rust release changelogs</p>
      </div>
      <SearchBar onSearch={handleSearch} />
      <VersionList versions={filtered} />
    </div>
  )
}
