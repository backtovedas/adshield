import { motion } from 'framer-motion'

import { RISK } from '../utils/risk.js'

const RADIUS = 74
const LENGTH = 2 * Math.PI * RADIUS

export default function ScoreRing({ score, level }) {
  return (
    <div className="relative size-44 shrink-0" role="img" aria-label={`Trust score ${score} out of 100, ${RISK[level].label}`}>
      <svg viewBox="0 0 176 176" className="size-full -rotate-90">
        <circle cx="88" cy="88" r={RADIUS} fill="none" stroke="var(--color-track)" strokeWidth="13" />
        <motion.circle
          cx="88"
          cy="88"
          r={RADIUS}
          fill="none"
          stroke={RISK[level].color}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          initial={{ strokeDashoffset: LENGTH }}
          animate={{ strokeDashoffset: LENGTH * (1 - score / 100) }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ opacity: score === 0 ? 0 : 1 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-5xl leading-none font-semibold tabular-nums">{score}</span>
        <span className="mt-1 text-sm text-muted">out of 100</span>
      </div>
    </div>
  )
}
