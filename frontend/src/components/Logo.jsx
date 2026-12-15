import { Link } from 'react-router-dom'

import mark from '../assets/logo.svg'

export default function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="AdShield AI home">
      <img src={mark} alt="" className="size-8" />
      <span className="font-display text-lg font-bold tracking-tight">AdShield AI</span>
    </Link>
  )
}
