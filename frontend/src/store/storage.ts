/** localStorage wrapper that never throws (private mode, blocked storage, corrupted values). */
export const storage = {
  read<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? null : (JSON.parse(raw) as T)
    } catch {
      return null
    }
  },

  write(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Persistence is a convenience; the app keeps working without it.
    }
  },

  remove(key: string) {
    try {
      localStorage.removeItem(key)
    } catch {
      // See write().
    }
  },
}
