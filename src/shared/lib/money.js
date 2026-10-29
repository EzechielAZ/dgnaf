// ═══════════════════════════════════════════════════════════════
// shared/lib/money.js
// Conversions + formatage monétaire. Zéro dépendance React.
// Unité atomique = POINT. Tout part de là.
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_MODE = 'AGC'

export const DEFAULT_RATES = {
  pointsPerUsd: 1,
  pointsToCoin: 1,
  usdToXof: 588.6686,
  xofToUsd: 0.00169875,
}

// ── Conversions atomiques (points ⇄ autres) ─────────────────
export function pointsToAgc(points, rates) {
  return (Number(points) || 0) * (rates.pointsToCoin || 1)
}
export function pointsToUsd(points, rates) {
  return (Number(points) || 0) / (rates.pointsPerUsd || 1)
}
export function pointsToXof(points, rates) {
  return pointsToUsd(points, rates) * (rates.usdToXof || 1)
}
export function usdToPoints(usd, rates) {
  return (Number(usd) || 0) * (rates.pointsPerUsd || 1)
}
export function usdToXof(usd, rates) {
  return (Number(usd) || 0) * (rates.usdToXof || 1)
}
export function xofToUsd(xof, rates) {
  return (Number(xof) || 0) * (rates.xofToUsd || 1)
}

// ── Normalisation : tout ramène aux points ──────────────────
function toPoints(amount, kind, rates) {
  const n = Number(amount) || 0
  if (kind === 'points') return n
  if (kind === 'usd')    return usdToPoints(n, rates)
  if (kind === 'xof')    return usdToPoints(xofToUsd(n, rates), rates)
  return 0
}

// ── Formatters bas niveau ───────────────────────────────────
// XOF / FCFA — entier, pas de décimales (plus lisible, ~équivalent)
function fmtXof(n) {
  const num = Number(n) || 0
  return num.toLocaleString('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
}

// USD — 2 décimales fixes (comme du vrai argent)
function fmtUsd(n) {
  const num = Number(n) || 0
  return num.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// AGC — précision adaptative selon la magnitude
//   ≥ 100   → 2 décimales max
//   ≥ 1     → 4 décimales max
//   ≥ 0.01  → 4 décimales max
//   < 0.01  → 6 décimales max
//   zéro    → "0"
// Trailing zeros stripped (min = 0) pour éviter les "4.1000"
function fmtAgc(n) {
  const num = Number(n) || 0
  if (num === 0) return '0'
  const abs = Math.abs(num)

  let maxDecimals
  if (abs >= 100)       maxDecimals = 2
  else if (abs >= 1)    maxDecimals = 4
  else if (abs >= 0.01) maxDecimals = 4
  else                  maxDecimals = 6

  return num.toLocaleString('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  })
}

// Points bruts — même logique qu'AGC (ce sont les mêmes unités)
function fmtPts(n) {
  return fmtAgc(n)
}

// ── Formatage principal ─────────────────────────────────────
export function formatAmount({ amount, kind = 'points', mode, rates }) {
  const points = toPoints(amount, kind, rates)

  switch (mode) {
    case 'AGC': {
      const v = pointsToAgc(points, rates)
      return { value: v, unit: 'AGC', formatted: `${fmtAgc(v)} AGC` }
    }
    case 'XOF': {
      const v = pointsToXof(points, rates)
      return { value: v, unit: 'XOF', formatted: `${fmtXof(v)} FCFA` }
    }
    case 'USD': {
      const v = pointsToUsd(points, rates)
      return { value: v, unit: 'USD', formatted: `${fmtUsd(v)} USD` }
    }
    case 'MULTI': {
      const agc = pointsToAgc(points, rates)
      const xof = pointsToXof(points, rates)
      return {
        value: agc,
        unit: 'AGC',
        formatted: `${fmtAgc(agc)} AGC`,
        secondary: `≈ ${fmtXof(xof)} FCFA`,
      }
    }
    default:
      return { value: points, unit: 'pts', formatted: `${fmtPts(points)} pts` }
  }
}

export const formatPoints = (p, mode, rates) => formatAmount({ amount: p, kind: 'points', mode, rates })
export const formatUsd    = (u, mode, rates) => formatAmount({ amount: u, kind: 'usd',    mode, rates })
export const formatXof    = (x, mode, rates) => formatAmount({ amount: x, kind: 'xof',    mode, rates })