import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../api/errors'

export interface FetchState<T> {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
}

interface Settled<T> {
  requestKey: string
  data: T | null
  error: string | null
}

/**
 * Runs `fetcher` whenever `key` changes (key must capture everything the fetcher depends on).
 * Aborts the in-flight request when the key changes or the component unmounts.
 * `loading` is derived: a result only counts once it belongs to the current request.
 */
export function useFetch<T>(fetcher: (signal: AbortSignal) => Promise<T>, key: string): FetchState<T> {
  const fetcherRef = useRef(fetcher)
  const [reloadToken, setReloadToken] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const requestKey = `${key}#${reloadToken}`

  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    const controller = new AbortController()
    fetcherRef
      .current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setSettled({ requestKey, data, error: null })
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setSettled({ requestKey, data: null, error: getErrorMessage(err) })
        }
      })
    return () => controller.abort()
  }, [requestKey])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])
  const current = settled?.requestKey === requestKey ? settled : null

  return { data: current?.data ?? null, loading: current === null, error: current?.error ?? null, reload }
}
