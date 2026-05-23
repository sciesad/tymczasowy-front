export function canUseMockStorage() {
  return typeof localStorage !== 'undefined'
}

export function readMockJson<T>(key: string, fallback: T): T {
  if (!canUseMockStorage()) {
    return fallback
  }

  const value = localStorage.getItem(key)
  if (!value) {
    return fallback
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function writeMockJson<T>(key: string, value: T) {
  if (canUseMockStorage()) {
    localStorage.setItem(key, JSON.stringify(value))
  }
}
