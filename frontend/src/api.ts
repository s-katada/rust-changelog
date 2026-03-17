const BASE_URL = '/api'

export interface VersionSummary {
  version: string
  date: string
}

export interface ChangeEntry {
  description: string
}

export interface Version {
  version: string
  date: string
  categories: Record<string, ChangeEntry[]>
}

export interface CompareResponse {
  from: string
  to: string
  versions: Version[]
}

export async function fetchVersions(): Promise<VersionSummary[]> {
  const res = await fetch(`${BASE_URL}/versions`)
  if (!res.ok) throw new Error(`Failed to fetch versions: ${res.status}`)
  return res.json()
}

export async function fetchVersion(id: string): Promise<Version> {
  const res = await fetch(`${BASE_URL}/versions/${id}`)
  if (!res.ok) throw new Error(`Failed to fetch version ${id}: ${res.status}`)
  return res.json()
}

export async function fetchCompare(from: string, to: string): Promise<CompareResponse> {
  const res = await fetch(`${BASE_URL}/compare?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
  if (!res.ok) throw new Error(`Failed to fetch comparison: ${res.status}`)
  return res.json()
}
