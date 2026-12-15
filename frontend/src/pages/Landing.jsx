import { ScanSearch } from 'lucide-react'
import { Link } from 'react-router-dom'

import HeroSpecimen from '../components/HeroSpecimen.jsx'
import Logo from '../components/Logo.jsx'
import SampleAd from '../components/SampleAd.jsx'
import { ErrorBanner, Spinner } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { api } from '../services/api.js'

const STEPS = [
  { title: 'Give it the ad', text: 'Paste the wording, or upload a banner or screenshot and let OCR read it.' },
  { title: 'It hunts for patterns', text: 'Price arithmetic, countdowns, scarcity, miracle claims and fine print are checked.' },
  { title: 'You see the evidence', text: 'Every deduction points to the exact words, in the order you would read them.' },
  { title: 'You decide', text: 'Take the questions to the seller and verify before you pay.' },
]

const FEATURES = [
  ['Price and discount check', 'Compares the old price, the new price and the claimed percentage, and spots fees hiding behind the headline.'],
  ['Urgency and scarcity check', 'Finds countdowns, "only 2 left", live viewer counts and stacked pressure.'],
  ['Claim and guarantee check', 'Flags cures, extreme results, unnamed experts, loose guarantees and untraceable testimonials.'],
  ['A score you can audit', 'Start at 100. Each deduction is listed with its weight, so nothing is a black box.'],
  ['Ad Reality Check Timeline', 'Shows how the ad works on you, step by step, and how trust drains as it goes.'],
  ['Works without AI', 'The rule engine needs no key or internet. Gemini can be added for deeper context.'],
]

function Stats() {
  const health = useApi(api.health)
  const stats = useApi(api.stats)
  const items = [
    ['3', 'risk dimensions scored, weighted 35, 30 and 35'],
    [health.data?.rules ?? '40+', 'detection rules, plus price arithmetic'],
    [stats.data?.total ?? 0, 'ads audited on this installation'],
    [stats.data?.high ?? 0, 'of them rated high risk'],
  ]
  return (
    <section aria-label="Statistics" className="mx-auto max-w-6xl px-4 sm:px-8">
      <dl className="grid grid-cols-2 gap-y-6 border-y border-line py-8 lg:grid-cols-4">
        {items.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end px-2">
            <dt className="text-sm text-soft">{label}</dt>
            <dd className="font-display text-4xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function SamplePreview() {
  const { data, error, loading, reload } = useApi(api.samples)
  const picks = data?.filter((s) => ['gadget-90-off', 'herbal-miracle', 'genuine-seasonal-sale'].includes(s.id))
  return (
    <section id="samples" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Try it on a sample advertisement</h2>
          <p className="mt-2 text-soft">One honest sale and two that should make you pause.</p>
        </div>
        <Link to="/app/samples" className="btn btn-ghost">
          See all six samples
        </Link>
      </div>
      <div className="mt-8">
        {loading && <Spinner label="Loading samples" />}
        {error && <ErrorBanner message={error} onRetry={reload} />}
        {picks && (
          <div className="grid gap-5 md:grid-cols-3">
            {picks.map((sample) => (
              <SampleAd key={sample.id} sample={sample} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default function Landing() {
  return (
    <div>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-8">
        <Logo />
        <nav aria-label="Page" className="hidden items-center gap-7 text-sm font-medium text-soft md:flex">
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#samples" className="hover:text-white">Samples</a>
          <Link to="/app/dashboard" className="hover:text-white">Dashboard</Link>
        </nav>
        <Link to="/app/audit" className="btn btn-primary !py-2">
          Start Auditing
        </Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-8 pb-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-14">
          <div>
            <h1 className="text-[2.6rem] leading-[1.04] font-extrabold sm:text-6xl">Is That Advertisement Really Telling the Truth?</h1>
            <p className="mt-5 max-w-xl text-lg text-soft">
              AdShield AI reads an ad the way a careful friend would. It marks fake-looking urgency, shaky discounts and claims nobody has proven, then tells you what to check before you pay.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app/audit" className="btn btn-primary !px-7 !py-3 text-base">
                <ScanSearch className="size-5" aria-hidden />
                Start Auditing
              </Link>
              <a href="#samples" className="btn btn-ghost !px-6 !py-3 text-base">
                Try a sample ad
              </a>
            </div>
            <p className="font-display mt-8 text-xl font-semibold text-[#c5b6ff]">Don't Just Believe the Ad. Verify It.</p>
          </div>
          <HeroSpecimen />
        </section>

        <Stats />

        <section id="how" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-16 sm:px-8">
          <h2 className="text-3xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t-2 border-violet/60 pt-4">
                <span className="font-display text-2xl font-extrabold text-[#c5b6ff]">{index + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-sm text-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-10 sm:px-8">
          <div className="glass grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="text-3xl font-bold">What it checks</h2>
              <p className="mt-3 text-soft">It reports what looks suspicious and what cannot be verified. It never claims to have proven an advertiser wrong.</p>
            </div>
            <dl className="divide-y divide-line">
              {FEATURES.map(([name, description]) => (
                <div key={name} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[220px_1fr] sm:gap-6">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="text-soft">{description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <SamplePreview />
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:px-8 md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="max-w-md">A shopping aid, not legal advice. Flags are prompts to check, not accusations.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link to="/app/audit" className="hover:text-white">Audit an ad</Link>
            <Link to="/app/history" className="hover:text-white">History</Link>
            <Link to="/app/samples" className="hover:text-white">Samples</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
