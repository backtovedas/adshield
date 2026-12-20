import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import HeroSpecimen from '../components/HeroSpecimen.jsx'
import Logo from '../components/Logo.jsx'
import SampleAd from '../components/SampleAd.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { ErrorBanner, Spinner } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { api } from '../services/api.js'

const STEPS = [
  { title: 'Give it the ad', text: 'Paste the wording, or upload a banner or screenshot for text extraction.' },
  { title: 'See the marked words', text: 'Price arithmetic, countdowns, scarcity and claims are checked in reading order.' },
  { title: 'Read the evidence', text: 'Every deduction opens the exact phrase and a plain-language reason.' },
  { title: 'Ask before you pay', text: 'Take the seller questions and verification checks with you.' },
]

const FEATURES = [
  ['Price and discount check', 'Compares the old price, the new price and the claimed percentage, and spots fees behind the headline.'],
  ['Urgency and scarcity check', 'Finds countdowns, “only 2 left”, live viewer counts and stacked pressure.'],
  ['Claim and guarantee check', 'Flags cures, extreme results, unnamed experts and loose guarantees.'],
  ['Link checks', 'Looks at redirects and visible destination cues. It never claims a site is authentic or safe.'],
  ['A score you can audit', 'Starts at 100. Each deduction is listed with its weight and category.'],
  ['Works without AI', 'The rule engine needs no API key. Gemini can be added for deeper context.'],
]

function Stats() {
  const health = useApi(api.health)
  const stats = useApi(api.stats)
  const items = [
    ['3', 'weighted risk dimensions'],
    [health.data?.rules ?? '40+', 'wording checks'],
    [stats.data?.total ?? 0, 'ads audited here'],
    [stats.data?.high ?? 0, 'rated high risk'],
  ]
  return (
    <section aria-label="Statistics" className="mx-auto max-w-6xl px-4 sm:px-8">
      <dl className="grid grid-cols-2 gap-y-7 border-y border-line py-8 lg:grid-cols-4">
        {items.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end px-2">
            <dt className="text-sm text-soft">{label}</dt>
            <dd className="font-display mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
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
          <p className="eyebrow">Try a sample</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Three ads, three different stories</h2>
          <p className="mt-2 text-soft">One honest sale and two that should make you pause.</p>
        </div>
        <Link to="/app/samples" className="btn btn-ghost">
          See all samples
        </Link>
      </div>
      <div className="mt-7">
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
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Logo />
          <nav aria-label="Page" className="hidden items-center gap-7 text-sm font-medium text-soft md:flex">
            <a href="#how" className="hover:text-text hover:underline">How it works</a>
            <a href="#features" className="hover:text-text hover:underline">Checks</a>
            <a href="#samples" className="hover:text-text hover:underline">Samples</a>
            <Link to="/app/dashboard" className="hover:text-text hover:underline">Dashboard</Link>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Link to="/app/audit" className="btn btn-primary !py-2">
              Start an audit
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-16">
          <div>
            <p className="eyebrow">A check before you pay</p>
            <h1 className="mt-3 text-[2.4rem] leading-[1.08] font-semibold sm:text-[3.35rem]">Read the ad. Then decide.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-soft">
              AdShield marks the exact words behind a too-good price, a countdown or an unproven claim, then gives you questions to ask before money moves.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/app/audit" className="btn btn-primary !px-6 !py-3 text-base">
                Start an audit
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="#samples" className="btn btn-ghost !px-6 !py-3 text-base">
                Try a sample
              </a>
            </div>
            <p className="mt-7 text-sm font-medium text-soft">Don&apos;t just believe the ad. Verify it.</p>
          </div>
          <HeroSpecimen />
        </section>

        <Stats />

        <section id="how" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-16 sm:px-8">
          <p className="eyebrow">The flow</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Four steps, no black box</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t border-line pt-4">
                <span className="font-display text-sm font-semibold text-accent">0{index + 1}</span>
                <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-10 sm:px-8">
          <div className="panel grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.8fr_2fr]">
            <div>
              <p className="eyebrow">Scope</p>
              <h2 className="mt-2 text-2xl font-semibold">What it checks</h2>
              <p className="mt-3 text-sm leading-relaxed text-soft">
                It reports what looks suspicious and what cannot be verified. It never claims to have proven an advertiser wrong.
              </p>
            </div>
            <dl className="divide-y divide-line">
              {FEATURES.map(([name, description]) => (
                <div key={name} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[210px_1fr] sm:gap-6">
                  <dt className="text-sm font-semibold">{name}</dt>
                  <dd className="text-sm leading-relaxed text-soft">{description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <SamplePreview />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:px-8 md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="max-w-md">A shopping aid, not legal advice. Flags are prompts to check, not accusations.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link to="/app/audit" className="hover:text-text hover:underline">Audit an ad</Link>
            <Link to="/app/history" className="hover:text-text hover:underline">History</Link>
            <Link to="/app/samples" className="hover:text-text hover:underline">Samples</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
