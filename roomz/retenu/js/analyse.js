/* L'analyse : on coche les conversations, Tino les lit, un cercle se remplit, un check. Tout est simulé. */
const PAR_CONV = 800 // ms par conversation : le temps annoncé est celui qu'on attend vraiment
const anaDuree = () => S.ob.lus.length * PAR_CONV
const secondes = (ms) => `${Math.max(1, Math.ceil(ms / 1000))} s`
const nbConvs = () => pluriel(S.ob.lus.length, 'conversation')
/* Le choix : combien de cochées sur combien, et la liste */
const obChoix = () => `<div class="compte"><p class="f0">${S.ob.lus.length}<small>/${obVues().length}</small></p><p class="fort">conversations cochées</p>${S.ob.lus.length ? `<p class="doux f5">Analyse : ${secondes(anaDuree())}</p>` : ''}</div>${obLire()}`
const TOUR = 2 * Math.PI * 112
const ecranAnalyse = () => {
  const ok = S.ob.ana.ok
  return `<div class="ana ${ok ? 'ok' : ''}"><div class="anneau"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="112"/><circle class="plein-a" cx="120" cy="120" r="112" stroke-dasharray="${TOUR}" stroke-dashoffset="${ok ? 0 : TOUR}"/></svg><div class="scene" data-tino="${ok ? 'content' : 'lit'}" data-cadre="buste" data-cle="ana"></div>${ok ? `<span class="check-a">${ic('check', 34, 3.4)}</span>` : ''}</div>
    ${ok ? `<h1 class="f2" role="status">Style d’écriture chargé</h1><p class="doux">${nbConvs()}</p>` : '<p class="f0 pct" aria-hidden="true">0<small>%</small></p><p class="f3 quoi"></p><p class="doux reste" role="progressbar" aria-label="Analyse" aria-valuemin="0" aria-valuemax="100"></p>'}</div>`
}
let anaF = 0
/** Avance le cercle sans redessiner l'écran. */
function anaAvance() {
  cancelAnimationFrame(anaF)
  const a = S.ob.ana, z = el.querySelector('.ana'); if (!a || a.ok || !z) return
  const u = Math.min(1, (performance.now() - a.t) / a.d), l = S.ob.lus.map((id) => conv(id).name), p = Math.floor(u * 100)
  z.querySelector('.plein-a').style.strokeDashoffset = TOUR * (1 - u)
  z.querySelector('.pct').firstChild.data = p
  z.querySelector('.quoi').textContent = u < .8 ? `Je lis ${l[Math.min(l.length - 1, Math.floor(u / .8 * l.length))]}` : 'Je charge votre style'
  const r = z.querySelector('.reste'); r.textContent = `Encore ${secondes(a.d * (1 - u))}`; r.setAttribute('aria-valuenow', p)
  if (u < 1) { anaF = requestAnimationFrame(anaAvance); return }
  a.ok = true; if (navigator.vibrate) navigator.vibrate(60); peindre()
}
Object.assign(ACT, {
  analyser: () => { if (!S.ob.lus.length) return; S.ob.ana = { t: performance.now(), d: anaDuree() }; peindre() },
})
let branT
Object.assign(ACT, {
  brancher: (k) => {
    const o = S.ob; if (o.encours) return
    if (k === 'whatsapp') { dire('Déjà connecté : c’est votre compte.'); return }
    if (o.conn.includes(k)) { o.conn = o.conn.filter((x) => x !== k); o.der = null; peindre(); return }
    o.encours = k; peindre(); clearTimeout(branT)
    branT = setTimeout(() => { o.encours = null; if (S.ob !== o) return; o.conn = CONNECT.filter((x) => x === k || o.conn.includes(x)); o.der = k; if (navigator.vibrate) navigator.vibrate(40); peindre(); o.der = null }, 1100)
  },
})
