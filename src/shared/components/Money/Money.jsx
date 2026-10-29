import { useMoney } from '../../hooks/useMoney'

export default function Money({ value, kind = 'points', className, showSecondary = false }) {
  const { formatPoints, formatUsd, formatXof } = useMoney()
  const f = kind === 'usd' ? formatUsd : kind === 'xof' ? formatXof : formatPoints
  const result = f(value)

  if (showSecondary && result.secondary) {
    return (
      <span className={className}>
        {result.formatted}
        <span style={{ color: '#71717a', fontSize: '0.85em', marginLeft: 6 }}>
          {result.secondary}
        </span>
      </span>
    )
  }

  return <span className={className}>{result.formatted}</span>
}