import { CATEGORY_COLORS } from './categoryColors'

interface CategoryFilterProps {
  categories: string[]
  active: Set<string>
  onToggle: (category: string) => void
}

export default function CategoryFilter({ categories, active, onToggle }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => {
        const colors = CATEGORY_COLORS[cat] ?? CATEGORY_COLORS['default']
        const isActive = active.has(cat)
        return (
          <button
            key={cat}
            onClick={() => onToggle(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              isActive
                ? `${colors.bg} ${colors.text} ${colors.border}`
                : 'bg-gray-100 text-gray-400 border-gray-200'
            }`}
          >
            {cat}
          </button>
        )
      })}
    </div>
  )
}
