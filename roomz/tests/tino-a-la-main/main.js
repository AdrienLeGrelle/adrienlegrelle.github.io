/* « Tino a la main » : quatre façons de le voir dans une conversation (Adrien, 29/12 : « comme Claude quand il prend tout l'écran »).
   app.html?n=a le contour vert, b la teinte, c la barre du bas, d tout en orange. Dans les quatre, les messages de Tino sont orangés.
   L'effet suit la petite tête : allumé quand Tino répond (.oui), éteint quand il attend, se tait ou est en pause. Aucun réglage en plus. */
{
const FORME = Q.get('n') || 'a'
el.dataset.forme = FORME
let vu = {} // la conversation montrée et son état, pour que l'effet s'allume et s'éteigne en douceur
const signes = () => {
  const cote = el.querySelector('.cote:has(.saisie)') || el.querySelector(':scope>:is(.wa,.ig)'), q = COTES.includes(cur().s) && quiEst(cur()).c
  if (!cote || !q) { vu = {}; return }
  const on = !!cote.querySelector('.tete-t.oui'), avant = vu.id === q.id ? vu.on : on; vu = { id: q.id, on }
  // qui a écrit : le numéro du message est au bout de « trad », voir js/canaux.js
  cote.querySelectorAll('.bulle.moi').forEach((b) => { const m = q.msgs[+b.dataset.a.slice(('trad ' + q.id).length)]; b.classList.toggle('de-tino', !!m && m.by === 'Tino') })
  let n = null
  if (FORME === 'a' || FORME === 'd') { cote.insertAdjacentHTML('beforeend', `<div class="contour" aria-hidden="true"><i style="animation-delay:${-(performance.now() % 5600)}ms"></i></div>`); n = cote.lastElementChild }
  if (FORME === 'c') {
    n = cote.querySelector('.saisie')
    n.insertAdjacentHTML('beforeend', `<button class="barre-t" data-a="main ${q.id}">${tino(32)}<b>Tino répond</b><span>Prendre la main</span></button>`)
    ;[...n.children].forEach((x) => { x.inert = x.classList.contains('barre-t') ? !on : on })
  }
  if (!n) return
  n.classList.toggle('allume', avant)
  if (avant !== on) { n.offsetWidth; n.classList.toggle('allume', on) }
}
const apres = APP.apres
APP.apres = (c) => { signes(); apres(c) }
/* B : la couleur passe par un fondu de toute la page, haut de l'écran compris */
const main = ACT.main
if (FORME === 'b') ACT.main = (id) => {
  if (!document.startViewTransition || calme || document.hidden || Q.has('fixe')) return main(id)
  document.documentElement.dataset.dir = 'fondu'; document.startViewTransition(() => main(id)).finished.catch(() => {})
}
/* On ouvre sur les Torres. Un échange d'Inés en plus, pour comparer ses messages à ceux de Tino. */
aller('pret'); S.entrouvert = true
conv('torres').msgs.unshift({ t: '¡Hola! ¿Se puede cenar ahí esta noche?', fr: 'Bonjour ! On peut dîner chez vous ce soir ?', h: '7:51' },
  { me: 1, by: 'Inés', t: '¡Sí! Les guardo una mesa a las 21 h.', fr: 'Oui ! Je vous garde une table à 21 h.', h: '7:55' })
S.pile = [{ s: 'discussions' }, { s: 'chat', a: 'torres' }]; peindre()
}
