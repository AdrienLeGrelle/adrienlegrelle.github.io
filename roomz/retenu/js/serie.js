/* La barre de la série (Adrien, 29/12) : quand on répond à la chaîne depuis l'accueil, un trait par personne, en haut, comme dans une story.
   Vert : répondu. Clair : la personne à l'écran. Éteint : celles qui restent. Une série par appli ; le trait se remplit quand la réponse part, pas avec le temps. */
/** La série en cours, à jour, ou rien : seulement dans une conversation ouverte depuis l'accueil. */
function serieIci() {
  const e = cur(); if (entree() || S.pile.length !== 2 || S.pile[0].s !== 'accueil' || !COTES.includes(e.s)) return null
  const { c } = quiEst(e); if (!c) return null
  if (c.cat === 'act') e.serie = c.chan
  if (!e.serie) return null
  const vieille = S.series[e.serie], l = c.cat === 'act' && (!vieille || vieille.every((x) => x.ok)) ? S.series[e.serie] = [] : vieille
  l.forEach((x) => { if (!x.ok && conv(x.id).cat !== 'act') x.ok = Date.now() })
  // quelqu'un qui attend de nouveau (Martina a dit oui) prend un trait de plus, au bout : on avance toujours vers la droite
  act().filter((x) => x.chan === e.serie && !l.some((y) => y.id === x.id && !y.ok)).forEach((x) => l.push({ id: x.id, ok: 0 }))
  return { l, i: l.map((x) => x.id).lastIndexOf(c.id), reste: l.filter((x) => !x.ok).length, chan: e.serie }
}
const serieFinie = () => { const s = serieIci(); return !!s && !s.reste }
/** « Annuler » : son trait se vide. */
const serieAnnule = (c) => { const x = (S.series[c.chan] || []).filter((y) => y.id === c.id).pop(); if (x) x.ok = 0 }
/* L'écran peut être redessiné en plein remplissage : l'animation reprend où elle en était (--av) */
const barreSerie = () => {
  const s = serieIci(); if (!s) return ''
  const depuis = (x) => `style="--av:${x.ok - Date.now()}ms"`, der = Math.max(...s.l.map((x) => x.ok))
  return `<div class="barres serie" role="img" aria-label="${s.l.length - s.reste} sur ${pluriel(s.l.length, 'personne')}">${s.l.map((x, i) => `<i class="${x.ok ? 'fait' : i === s.i ? 'ici' : ''} ${x.ok && Date.now() - x.ok < 700 ? 'vient' : ''}"><b ${x.ok ? depuis(x) : ''}></b></i>`).join('')}</div>`
    + (s.reste ? '' : `<div class="serie-ok" style="--av:${der - Date.now()}ms" role="status"><span>${ic('check', 44, 3)}</span><b>${CHAN[s.chan][0]}, c’est fait</b></div>`)
}
