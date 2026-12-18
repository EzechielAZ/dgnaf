// Fluidité des formulaires : « Entrée » passe au champ vide suivant,
// et soumet seulement quand tout est rempli.
export function enterToNext(e) {
  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent?.isComposing) return
  const t = e.target
  if (t.tagName === 'TEXTAREA' && !(e.metaKey || e.ctrlKey)) return
  if (t.tagName !== 'INPUT' || ['checkbox', 'radio', 'submit', 'button'].includes(t.type)) return
  const fields = [...e.currentTarget.querySelectorAll('input, textarea')]
    .filter(el => !el.disabled && !el.readOnly && el.type !== 'hidden' && el.type !== 'checkbox' && el.offsetParent !== null)
  const next = fields.slice(fields.indexOf(t) + 1).find(el => !el.value)
  if (next) { e.preventDefault(); next.focus() }
}

// Donne le focus (et sélectionne le contenu) au champ en erreur.
export function focusId(id) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id)
    if (!el) return
    el.focus()
    el.select?.()
  })
}
