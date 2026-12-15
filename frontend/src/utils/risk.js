// One vocabulary for risk colours and labels across the app.
export const RISK = {
  low: { label: 'Low Risk', color: '#22c55e', chart: '#14a96a', badge: 'bg-clear/15 text-[#7ee2a3] border-clear/40' },
  medium: { label: 'Medium Risk', color: '#f97316', chart: '#d98a10', badge: 'bg-medium/15 text-[#ffb47a] border-medium/40' },
  high: { label: 'High Risk', color: '#f0436a', chart: '#e5446d', badge: 'bg-high/15 text-[#ff9fb3] border-high/45' },
}

export const SEVERITY = {
  high: { label: 'High risk', color: '#f0436a', badge: RISK.high.badge },
  medium: { label: 'Medium risk', color: '#f97316', badge: RISK.medium.badge },
  verify: { label: 'Needs verification', color: '#facc15', badge: 'bg-verify/12 text-[#fbe27a] border-verify/40' },
  clear: { label: 'No concern found', color: '#22c55e', badge: RISK.low.badge },
}

export const STATUS = { suspicious: 'Suspicious', unverified: 'Unverified' }

export const DIMENSION_NAMES = { price: 'Price & discount', urgency: 'Scarcity & urgency', quality: 'Quality & guarantee' }

export function riskFromScore(score) {
  if (score >= 80) return 'low'
  return score >= 50 ? 'medium' : 'high'
}
