interface ChangelogEntryProps {
  description: string
}

export default function ChangelogEntry({ description }: ChangelogEntryProps) {
  return (
    <li className="flex items-start gap-2 py-1.5">
      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-current shrink-0" />
      <span className="text-sm text-gray-700 leading-relaxed">{description}</span>
    </li>
  )
}
