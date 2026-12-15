import { Link } from 'react-router-dom'

import Logo from '../components/Logo.jsx'

export default function NotFound({ standalone = false }) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-24 text-center">
      {standalone && <Logo />}
      <h2 className="text-3xl font-bold">This page does not exist</h2>
      <p className="text-soft">The address may be mistyped, or the page has moved.</p>
      <div className="flex gap-3">
        <Link to="/app/audit" className="btn btn-primary">
          Audit an ad
        </Link>
        <Link to="/" className="btn btn-ghost">
          Go to home page
        </Link>
      </div>
    </div>
  )
}
