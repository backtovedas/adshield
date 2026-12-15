import { useCallback, useRef, useState } from 'react'

export const AUDIT_STEPS = [
  'Extracting advertisement content',
  'Checking discount patterns',
  'Analyzing urgency claims',
  'Reviewing quality and guarantee claims',
  'Generating trust score',
]
const STEP_MS = 380

/** Runs one audit and drives the progress messages shown while it runs. */
export function useAudit() {
  const [state, setState] = useState({ status: 'idle', result: null, error: null })
  const [step, setStep] = useState(0)
  const latest = useRef(0)

  const run = useCallback(async (request) => {
    const ticket = ++latest.current
    setState({ status: 'loading', result: null, error: null })
    setStep(0)
    const timer = setInterval(() => setStep((value) => Math.min(value + 1, AUDIT_STEPS.length - 1)), STEP_MS)
    try {
      // The rule engine answers in milliseconds; keep the steps on screen long enough to read.
      const pause = new Promise((resolve) => setTimeout(resolve, STEP_MS * AUDIT_STEPS.length))
      const [result] = await Promise.all([request(), pause])
      if (ticket === latest.current) setState({ status: 'done', result, error: null })
    } catch (error) {
      if (ticket === latest.current) setState({ status: 'error', result: null, error: error.message })
    } finally {
      clearInterval(timer)
    }
  }, [])

  const reset = useCallback(() => {
    latest.current += 1
    setState({ status: 'idle', result: null, error: null })
  }, [])

  return { ...state, step, run, reset }
}
