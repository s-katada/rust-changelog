export const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Language: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Compiler: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  Libraries: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  'Stabilized APIs': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  Cargo: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  Compatibility: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  Rustdoc: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  'Internal Changes': { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' },
  default: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
}
