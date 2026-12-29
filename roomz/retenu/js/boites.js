/* Discussions, une appli à la fois (Adrien, 29/12) : WhatsApp, Instagram et Messenger ont chacun leur liste, jamais mélangées.
   On glisse d'une liste à l'autre, ou on touche l'onglet Discussions quand on y est : les logos montent au-dessus de la barre et on choisit.
   L'onglet porte le logo de l'appli ouverte (`S.boite`), son nombre de clients qui attendent, et un point quand une autre appli attend. */
const boites = () => ['whatsapp', 'instagram', 'messenger'].filter((k) => k === 'whatsapp' || S.convs.some((c) => c.chan === k))
const attendent = (k) => act().filter((c) => c.chan === k).length
const ailleursAttend = () => boites().some((k) => k !== S.boite && attendent(k))
const nomOnglet = () => { const n = attendent(S.boite); return `Discussions, ${CHAN[S.boite][0]}${n ? `, ${n} en attente` : ''}${ailleursAttend() ? ', une autre appli attend' : ''}` }

/* ── L'onglet : les logos sont déjà tous là, on ne fait que montrer le bon ── */
const pastilles = () => { const n = attendent(S.boite); return `${n ? `<em>${n}</em>` : ''}${ailleursAttend() ? '<span class="b-pt"></span>' : ''}` }
const ongletBoite = () => `<span class="b-ic">${boites().map((k) => `<span class="${k === S.boite ? 'on' : ''}" data-b="${k}">${chan(k, 26)}</span>`).join('')}</span>`
const logoBoite = (k) => el.querySelectorAll('.nav .b-ic>span').forEach((n) => n.classList.toggle('on', n.dataset.b === k))
function majBoite(n = el.querySelector(':scope>.nav')) {
  const b = n && n.querySelector('[data-a="go discussions"]'); if (!b) return
  logoBoite(S.boite); b.setAttribute('aria-label', nomOnglet())
  b.querySelectorAll('em,.b-pt').forEach((x) => x.remove()); b.insertAdjacentHTML('beforeend', pastilles())
}

/* ── Les listes, côte à côte : chacune garde son défilement ── */
const listeBoite = (k) => {
  const l = filtrer(S.filtre).filter((c) => c.chan === k)
  return `<section class="ecran avecnav ${k === 'whatsapp' ? 'wa-l' : 'ig-l'}" data-sc="d-${k}" data-b="${k}" aria-label="${CHAN[k][0]}" ${k === S.boite ? '' : 'inert'}>${teteWA(CHAN[k][0])}<div class="mt8">${puces3(k)}</div>${S.filtre === 'perso' ? '<p class="doux mt12">Tino ne répond pas à ces personnes.</p>' : ''}<div class="pleine">${ligneTino(k)}${l.length ? (k === 'whatsapp' ? listeWA(l) : listeIG(l)) : vide('Rien ici', S.filtre === 'act' ? `Personne ne vous attend sur ${CHAN[k][0]}.` : 'Changez de filtre pour voir le reste.')}</div></section>`
}
const ecranBoites = () => `<main class="boites">${boites().map(listeBoite).join('')}</main>`

/** Le défilement est celui du téléphone. Pendant le geste, seul le logo de l'onglet change ; le reste attend que la liste soit posée. */
function brancheBoites(t) {
  const l = boites(), w = () => t.clientWidth || 1, sous = () => l[borne(Math.round(t.scrollLeft / w()), 0, l.length - 1)]
  const calee = () => { const f = t.scrollLeft / w(); return Math.abs(f - Math.round(f)) < .02 }
  let tm = 0, vu = S.boite, cible = null
  const pose = () => { clearTimeout(tm); poseDuo = null; if (!t.isConnected) return; S.boite = vu = cible || sous(); cible = null; [...t.children].forEach((n) => { n.inert = n.dataset.b !== S.boite }); majBoite() }
  const attend = () => { clearTimeout(tm); tm = setTimeout(() => { if (t.isConnected && !calee()) attend(); else if (poseDuo === pose) pose() }, 120) }
  t.style.scrollSnapType = 'none'; t.scrollLeft = l.indexOf(S.boite) * w(); t.style.scrollSnapType = ''
  t.onscroll = () => {
    if (!t.isConnected || poseDuo !== pose && Math.abs(t.scrollLeft - l.indexOf(S.boite) * w()) < 1) return
    poseDuo = pose; const k = sous(); if (!cible && k !== vu) logoBoite(vu = k); attend()
  }
  t.onscrollend = () => { if (poseDuo === pose && calee()) pose() }
  t.addEventListener('pointerdown', () => { cible = null })
  t.vers = (k) => {
    cible = k; logoBoite(vu = k); const left = l.indexOf(k) * w()
    if (Math.abs(t.scrollLeft - left) < 1) { pose(); return }
    poseDuo = pose; t.scrollTo({ left, behavior: calme || Q.has('fixe') ? 'auto' : 'smooth' }); attend()
  }
}
function boitesApres(c) {
  if (c.s === 'chat' && !entree()) { const v = conv(c.a); if (v && boites().includes(v.chan)) S.boite = v.chan } // en revenant, on retrouve la liste de cette appli
  const t = el.querySelector('.boites'); if (!t) { S.logos = false; return }
  brancheBoites(t); if (S.logos) poseLogos(true)
}

/* ── Les logos qui montent de l'onglet ── */
const logos = (deja) => `<div class="logos ${deja ? 'deja' : ''}" role="group" aria-label="Choisir l’appli" style="--n:${boites().length}">${boites().map((k, i) => { const n = attendent(k), on = k === S.boite; return `<button class="${on ? 'on' : ''}" data-a="boite ${k}" data-b="${k}" aria-pressed="${on}" aria-label="${CHAN[k][0]}${n ? `, ${n} en attente` : ''}" style="--k:${i}"><span class="appli">${chan(k, 48)}${n ? `<em>${n}</em>` : ''}${on ? `<span class="b-ok">${ic('check', 12, 3.4)}</span>` : ''}</span>${CHAN[k][0]}</button>` }).join('')}</div>`
const poseLogos = (deja) => { el.querySelectorAll('.logos,.logos-v').forEach((n) => n.remove()); S.logos = true; const n = el.querySelector(':scope>.nav'); n.insertAdjacentHTML('beforebegin', '<div class="logos-v" data-a="logos"></div>'); n.insertAdjacentHTML('afterend', logos(deja)); n.querySelector('[data-a="go discussions"]').setAttribute('aria-expanded', 'true') }
function rangeLogos() {
  S.logos = false; el.querySelectorAll('.logos-v').forEach((n) => n.remove())
  const b = el.querySelector('.nav [data-a="go discussions"]'); if (b) b.removeAttribute('aria-expanded')
  el.querySelectorAll('.logos').forEach((n) => { n.inert = true; n.classList.add('part'); setTimeout(() => n.remove(), calme ? 0 : 180) })
}
ACT.logos = () => S.logos ? rangeLogos() : poseLogos()
ACT.boite = (k) => {
  rangeLogos(); const t = el.querySelector('.boites')
  if (t) t.vers(k); else { S.boite = k; go('discussions') }
}

/* D'un seul geste : le doigt part de l'onglet, monte, choisit un logo et se lève. Sur le côté, c'est toujours la barre qui glisse (js/glisse.js). */
let tl = null
const vise = (e) => {
  const z = el.querySelector('.logos:not(.part)'), n = el.querySelector(':scope>.nav'); if (!z) return
  const r = z.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / (r.width / z.children.length)), haut = e.clientY < n.getBoundingClientRect().top + 8
  tl.k = haut ? z.children[borne(i, 0, z.children.length - 1)].dataset.b : null
  ;[...z.children].forEach((b) => b.classList.toggle('vise', b.dataset.b === tl.k))
}
document.addEventListener('pointerdown', (e) => {
  if (tl || e.button || entree() || S.sheet) return
  const b = e.target.closest('.nav [data-a="go discussions"]'), m = e.target.closest('.logos')
  if (b || m) tl = { id: e.pointerId, x: e.clientX, y: e.clientY, b: !!b, tire: false, k: null }
})
document.addEventListener('pointermove', (e) => {
  if (!tl || e.pointerId !== tl.id) return
  const dx = Math.abs(e.clientX - tl.x), dy = tl.y - e.clientY
  if (!tl.tire) {
    if (gl && gl.tire) { tl = null; return }
    if (tl.b ? dy < 12 || dy < dx : Math.hypot(dx, dy) < 8) return
    tl.tire = true; gl = null; if (!S.logos) poseLogos()
  }
  vise(e)
})
const leve = (e) => {
  if (!tl || e.pointerId !== tl.id) return
  const o = tl; tl = null; if (!o.tire) return
  if (e.type === 'pointerup') { avale = performance.now(); if (o.k) { ACT.boite(o.k); return } }
  el.querySelectorAll('.logos .vise').forEach((b) => b.classList.remove('vise'))
  if (cur().s !== 'discussions') rangeLogos()
}
document.addEventListener('pointerup', leve); document.addEventListener('pointercancel', leve)
