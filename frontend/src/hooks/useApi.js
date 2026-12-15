import { useCallback, useEffect, useRef, useState } from 'react'

/** Load data when `key` changes; ignores replies that arrive out of order. */
export function useApi(loader, key = '') {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const latest = useRef(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  const reload = useCallback(() => {
    const ticket = ++latest.current
    setState((previous) => ({ ...previous, error: null, loading: true }))
    return loaderRef.current().then(
      (data) => ticket === latest.current && setState({ data, error: null, loading: false }),
      (error) => ticket === latest.current && setState({ data: null, error: error.message, loading: false }),
    )
  }, [])

  useEffect(() => {
    reload()
  }, [key, reload])

  return { ...state, reload }
}
