import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { DIMENSION_NAMES, RISK } from '../utils/risk.js'

const SERIES = 'var(--color-accent)'
const AXIS = { stroke: 'var(--color-line)', tick: { fill: 'var(--color-muted)', fontSize: 12 }, tickLine: false }
const GRID = { stroke: 'var(--color-line)' }
const TOOLTIP = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-line)',
    borderRadius: 10,
    color: 'var(--color-text)',
    boxShadow: '0 8px 24px rgb(0 0 0 / 0.10)',
  },
  labelStyle: { color: 'var(--color-text)', fontWeight: 600 },
  itemStyle: { color: 'var(--color-text)' },
  cursor: { fill: 'color-mix(in srgb, var(--color-accent) 8%, transparent)' },
}

export function RiskDistribution({ stats }) {
  const data = ['low', 'medium', 'high'].map((level) => ({ name: RISK[level].label, value: stats[level], color: RISK[level].chart }))
  return (
    <ResponsiveContainer width="100%" height={230}>
      <BarChart data={data} margin={{ top: 22, right: 8, left: -22, bottom: 0 }}>
        <CartesianGrid vertical={false} {...GRID} />
        <XAxis dataKey="name" {...AXIS} />
        <YAxis allowDecimals={false} axisLine={false} {...AXIS} />
        <Tooltip {...TOOLTIP} />
        <Bar dataKey="value" name="Ads" radius={[4, 4, 0, 0]} maxBarSize={56}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
          <LabelList dataKey="value" position="top" fill="var(--color-text)" fontSize={13} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function CategoryRisk({ stats }) {
  const data = Object.entries(DIMENSION_NAMES).map(([key, name]) => ({
    name,
    risk: Math.round(100 - stats.dimension_average[key]),
    issues: stats.issue_counts[key],
  }))
  return (
    <ResponsiveContainer width="100%" height={230}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 36, left: 4, bottom: 0 }}>
        <CartesianGrid horizontal={false} {...GRID} />
        <XAxis type="number" domain={[0, 100]} {...AXIS} />
        <YAxis type="category" dataKey="name" width={128} axisLine={false} {...AXIS} />
        <Tooltip {...TOOLTIP} formatter={(value, _name, item) => [`${value} of 100 (${item.payload.issues} issues)`, 'Average risk']} />
        <Bar dataKey="risk" fill={SERIES} radius={[0, 4, 4, 0]} barSize={18}>
          <LabelList dataKey="risk" position="right" fill="var(--color-text)" fontSize={13} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ScoreTrend({ trend }) {
  const data = trend.map((point, index) => ({ name: `#${point.id}`, score: point.trust_score, index }))
  return (
    <ResponsiveContainer width="100%" height={230}>
      <LineChart data={data} margin={{ top: 10, right: 16, left: -22, bottom: 0 }}>
        <CartesianGrid vertical={false} {...GRID} />
        <XAxis dataKey="name" {...AXIS} />
        <YAxis domain={[0, 100]} ticks={[0, 25, 50, 80, 100]} axisLine={false} {...AXIS} />
        <ReferenceLine y={80} stroke={RISK.low.chart} strokeOpacity={0.55} label={{ value: 'Low risk from 80', fill: 'var(--color-muted)', fontSize: 11, position: 'insideTopLeft' }} />
        <ReferenceLine y={50} stroke={RISK.high.chart} strokeOpacity={0.55} label={{ value: 'High risk below 50', fill: 'var(--color-muted)', fontSize: 11, position: 'insideBottomLeft' }} />
        <Tooltip {...TOOLTIP} cursor={{ stroke: 'var(--color-muted)', strokeWidth: 1 }} />
        <Line dataKey="score" name="Trust score" stroke={SERIES} strokeWidth={2} dot={{ r: 4, fill: SERIES, stroke: 'var(--color-surface)', strokeWidth: 2 }} activeDot={{ r: 6 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
