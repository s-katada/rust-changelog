import { Link } from 'react-router-dom'
import type { VersionSummary } from '../api'

interface VersionListProps {
  versions: VersionSummary[]
}

export default function VersionList({ versions }: VersionListProps) {
  if (versions.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-lg">No versions found</p>
        <p className="text-sm mt-1">Try adjusting your search</p>
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gray-200" />
      <ul className="space-y-1">
        {versions.map((v) => (
          <li key={v.version}>
            <Link
              to={`/versions/${v.version}`}
              className="flex items-center gap-4 p-3 rounded-lg hover:bg-white hover:shadow-sm transition-all group"
            >
              <div className="relative z-1 w-2.5 h-2.5 rounded-full bg-orange-400 border-2 border-white ring-2 ring-orange-200 group-hover:ring-orange-300 transition-all" />
              <div className="flex items-baseline gap-3">
                <span className="font-mono font-semibold text-gray-900">{v.version}</span>
                <span className="text-sm text-gray-400">{v.date}</span>
              </div>
              <svg
                className="ml-auto w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
