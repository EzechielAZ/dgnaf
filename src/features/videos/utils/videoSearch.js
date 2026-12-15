// ========== VIDEO SEARCH — utilitaires de recherche ==========
// Recherche insensible à la casse et aux accents, multi-mots (ET logique).
// « eveil  afri » trouve « Éveil à l'Afrique ».

const COMBINING = /[\u0300-\u036f]/
const strip = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export function normalize(value = '') {
  return strip(String(value)).toLowerCase().trim()
}

export function tokenize(query = '') {
  return normalize(query).split(/\s+/).filter(Boolean)
}

export function matchVideo(video, tokens) {
  if (!tokens.length) return true
  const haystack = normalize(`${video.titre ?? ''} ${video.description ?? ''}`)
  return tokens.every((t) => haystack.includes(t))
}

/**
 * Découpe un texte en segments { text, hit } pour surligner les correspondances.
 * La normalisation se fait caractère par caractère pour conserver
 * la correspondance d'index avec le texte d'origine (accents compris).
 */
export function splitByMatches(text, tokens) {
  const source = String(text ?? '')
  if (!source || !tokens?.length) return [{ text: source, hit: false }]

  let norm = ''
  const map = []
  for (let i = 0; i < source.length; i++) {
    const n = strip(source[i]).toLowerCase()
    for (let k = 0; k < n.length; k++) {
      norm += n[k]
      map.push(i)
    }
  }

  const ranges = []
  for (const token of tokens) {
    if (!token) continue
    let from = 0
    while ((from = norm.indexOf(token, from)) !== -1) {
      let end = map[from + token.length - 1] + 1
      while (end < source.length && COMBINING.test(source[end])) end++
      ranges.push([map[from], end])
      from += token.length
    }
  }
  if (!ranges.length) return [{ text: source, hit: false }]

  ranges.sort((a, b) => a[0] - b[0])
  const merged = [ranges[0].slice()]
  for (const [s, e] of ranges.slice(1)) {
    const last = merged[merged.length - 1]
    if (s <= last[1]) last[1] = Math.max(last[1], e)
    else merged.push([s, e])
  }

  const out = []
  let cursor = 0
  for (const [s, e] of merged) {
    if (s > cursor) out.push({ text: source.slice(cursor, s), hit: false })
    out.push({ text: source.slice(s, e), hit: true })
    cursor = e
  }
  if (cursor < source.length) out.push({ text: source.slice(cursor), hit: false })
  return out
}