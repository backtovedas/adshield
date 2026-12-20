// One vocabulary for risk colours and labels across the app.
export const RISK = {
  low: { label: 'Low Risk', color: 'var(--risk-low)', chart: 'var(--risk-low)', badge: 'badge-low' },
  medium: { label: 'Medium Risk', color: 'var(--risk-medium)', chart: 'var(--risk-medium)', badge: 'badge-medium' },
  high: { label: 'High Risk', color: 'var(--risk-high)', chart: 'var(--risk-high)', badge: 'badge-high' },
}

export const SEVERITY = {
  high: { label: 'High risk', color: 'var(--risk-high)', badge: 'badge-high' },
  medium: { label: 'Medium risk', color: 'var(--risk-medium)', badge: 'badge-medium' },
  verify: { label: 'Needs verification', color: 'var(--risk-verify)', badge: 'badge-verify' },
  clear: { label: 'No concern found', color: 'var(--risk-low)', badge: 'badge-clear' },
}

export const STATUS = { suspicious: 'Suspicious', unverified: 'Unverified' }

export const DIMENSION_NAMES = { price: 'Price & discount', urgency: 'Scarcity & urgency', quality: 'Quality & guarantee' }

export function riskFromScore(score) {
  if (score >= 80) return 'low'
  return score >= 50 ? 'medium' : 'high'
}
