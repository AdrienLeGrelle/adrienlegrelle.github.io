/* Tout ce qui se glisse du doigt : la barre du bas, Mois / Chambres, et le calendrier d'un mois à l'autre.
   Rien n'est redessiné en entier pendant un geste : la barre reste en place, seule la partie qui change bouge. */
const borne = (v, a, b) => Math.max(a, Math.min(b, v))
const anime = (n, dir, px = 22) => { if (n && n.animate && !calme && !Q.has('fixe')) n.animate([{ opacity: .35, transform: `translate3d(${dir * px}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.2,.8,.2,1)' }) }

/* ── Les onglets ── */
const rangTab = (s) => APP.tabs.findIndex((t) => t[0] === s)
/** La barre est-elle là sur cet écran ? Pas chez Tino : sa conversation prend tout l'écran, la flèche ramène d'où l'on vient. */
const avecNav = (s) => estTab(s) && s !== 'ask'
/** Met la barre à jour sans la recréer : le doigt posé dessus ne la perd jamais. */
function majNav(n, s) {
  marquer(n, rangTab(s))
  const b = n.querySelector('[data-a="go discussions"]'), k = entree() ? act().length : aVous().length; let e = b.querySelector('em')
  if (!k) { if (e) e.remove() } else { if (!e) b.append(e = document.createElement('em')); e.textContent = k }
}
/** Changer d'onglet, tout de suite : l'écran arrive du côté où l'on va. */
function passerOnglet(s) {
  const dir = Math.sign(rangTab(s) - rangTab(cur().s)), a = getComputedStyle(el), avant = [a.backgroundColor, a.backgroundImage]
  S.pile = [{ s }]; peindre()
  const b = getComputedStyle(el)
  if (b.backgroundColor !== avant[0] || b.backgroundImage !== avant[1]) { // du noir au bleu de Tino : en fondu
    const f = document.createElement('i'); f.className = 'fond-a'; f.style.backgroundColor = avant[0]; f.style.backgroundImage = avant[1]; el.append(f)
    if (f.animate && !calme) f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 230, easing: 'ease-out' }).onfinish = () => f.remove(); else f.remove()
  }
  el.querySelectorAll(':scope>:not(.nav,.barre-etat,.fin,.toast,.fond-a,.bulle-t)').forEach((n) => anime(n, dir))
}

/* ── La pastille qui suit le doigt : [data-glisse], un .pouce et des boutons de même largeur ── */
function marquer(z, i) {
  z.style.setProperty('--i', i)
  z.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') })
}
/* En direct pendant le geste, puis au lâcher */
const GLISSE = {
  nav: {
    passe: (i) => { const s = APP.tabs[i][0]; if (!entree() && !S.sheet && avecNav(s) && cur().s !== s) passerOnglet(s) },
    lache: (i) => { const s = APP.tabs[i][0]; if (cur().s !== s) ACT.go(s) },
  },
  cal: { passe: (i) => changeVue(!i), lache: (i) => changeVue(!i) },
}
let gl = null, avale = 0
document.addEventListener('pointerdown', (e) => {
  const z = e.target.closest('[data-glisse]'); if (!z || gl || e.button) return
  const r = z.getBoundingClientRect(), n = z.querySelectorAll('button').length, bord = z.querySelector('.pouce').offsetLeft, w = (r.width - bord * 2) / n, i = +z.style.getPropertyValue('--i')
  gl = { z, n, w, i, vu: i, x0: e.clientX, x: e.clientX, g: r.left + bord, pos: i * w, id: e.pointerId, tire: false, quand: 0, avant: 0, p: z.querySelector('.pouce'), f: GLISSE[z.dataset.glisse] }
})
document.addEventListener('pointermove', (e) => {
  if (!gl || e.pointerId !== gl.id) return
  gl.x = e.clientX; if (gl.tire || Math.abs(gl.x - gl.x0) < 6) return
  gl.tire = true; gl.z.classList.add('tire'); try { gl.z.setPointerCapture(gl.id) } catch (x) {}
  gl.avant = performance.now(); requestAnimationFrame(imageGlisse)
})
function imageGlisse(t) {
  if (!gl || !gl.tire) return
  const o = gl, max = (o.n - 1) * o.w, c = o.x - o.g - o.w / 2, dt = borne(t - o.avant, 0, 50); o.avant = t
  const but = c < 0 ? Math.max(-6, c * .12) : c > max ? max + Math.min(6, (c - max) * .12) : c // au bout, ça résiste
  o.pos += (but - o.pos) * (1 - Math.exp(-dt / 26)); o.p.style.transform = `translate3d(${o.pos}px,0,0) scale(1.06)`
  // on change d'onglet une fois la limite franchie de 4 px : jamais d'aller-retour sur la ligne
  const k = borne(Math.floor((o.x - o.g) / o.w), 0, o.n - 1), bord = o.g + (k > o.i ? k : k + 1) * o.w
  if (k !== o.i && Math.abs(o.x - bord) > 4) { o.i = k; marquer(o.z, k) }
  // un doigt très rapide ne dessine pas chaque écran traversé
  if (o.vu !== o.i && t - o.quand > 80) { o.vu = o.i; o.quand = t; o.f.passe(o.i); marquer(o.z, o.i) }
  requestAnimationFrame(imageGlisse)
}
const lacher = (e) => {
  if (!gl || e.pointerId !== gl.id) return
  const o = gl; gl = null; if (!o.tire) return
  if (e.type === 'pointerup') avale = performance.now()
  o.z.classList.remove('tire'); o.p.style.transform = ''; o.f.lache(o.i)
}
document.addEventListener('pointerup', lacher); document.addEventListener('pointercancel', lacher)
// la fin d'un glissement n'est pas un appui
document.addEventListener('click', (e) => { if (avale && performance.now() - avale < 300) { e.stopPropagation(); e.preventDefault() } avale = 0 }, true)
document.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-glisse]')) e.preventDefault() })

/* ── Le calendrier : les mois côte à côte, le défilement est celui du téléphone ── */
const FJ = 48, DEB = AUJ - 2
/* La carte de chaleur (Adrien et Mayeul, 29/12, comme les disponibilités de la SNCF) : cinq teintes, calculées sur le nombre de chambres.
   La légende filtre : un appui ne laisse que ces jours-là, à partir d'aujourd'hui, et le choix (S.niv) reste d'un mois à l'autre ; un second appui l'enlève. */
const NIVEAUX = ['Vide', 'Calme', 'Moyen', 'Chargé', 'Complet']
const niveau = (d) => { const p = occ(d).length / TOT; return !p ? 0 : p >= 1 ? 4 : Math.ceil(p * 3) }
const horsNiv = (d) => S.niv !== null && (d < AUJ || niveau(d) !== S.niv)
const combien = (m, n) => { const [, , a, l] = MOIS[m]; return Array.from({ length: l }, (_, i) => a + i).filter((d) => d >= AUJ && niveau(d) === n).length }
const grilleMois = (m) => { const [, , a, n] = MOIS[m]; return `<div class="mois3">${'<span></span>'.repeat((dow(a) + 6) % 7)}${Array.from({ length: n }, (_, i) => a + i).map((d) => `<button class="ch${niveau(d)} ${d === S.jour ? 'on' : ''} ${d < AUJ ? 'passe' : ''} ${horsNiv(d) ? 'hors-n' : ''}" data-a="jour ${d}" aria-label="${dd(d)}, ${occ(d).length} chambres prises, ${NIVEAUX[niveau(d)].toLowerCase()}">${numero(d)}</button>`).join('')}</div>` }
const legende = () => `<div class="leg-c" role="group" aria-label="Ne montrer que certains jours">${NIVEAUX.map((t, i) => `<button data-a="niv ${i}"><i class="ch${i}"></i>${t}</button>`).join('')}</div>`
/** La légende dit ce qui est filtré, et combien de jours du mois à l'écran. */
function majLegende() {
  const z = el.querySelector('.leg-c'); if (!z) return
  z.classList.toggle('filtre', S.niv !== null)
  z.querySelectorAll('button').forEach((b, i) => { const on = i === S.niv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.firstChild.textContent = on ? pluriel(combien(S.m, i), 'jour') : '' })
}
const vueCal = () => S.mois ? `<div class="mois3 sem mt16">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => `<span class="f6 doux">${j}</span>`).join('')}</div><div class="mois-p">${Array.from({ length: NBM }, (_, m) => grilleMois(m)).join('')}</div>${legende()}` : `<div class="mt8">${frise(DEB, FINCAL - DEB + 1)}</div>`
const detailCal = () => `<h2>${quand(S.jour)}</h2>${jourDetail(S.jour)}<div class="mt24">${carte(li({ i: 'lock', t: 'Fermer une chambre', s: 'Travaux, famille, repos', a: 'sheet fermerch' }))}</div>`
const calendrierR = () => `<main class="ecran avecnav cal" data-sc="c"><div class="grand"><h1 class="tm">${ib('chevL', 'mv -1', 'Mois précédent', S.m ? '' : 'eteint')}<span>${MOIS[S.m][0]}</span>${ib('chevR', 'mv 1', 'Mois suivant', S.m < NBM - 1 ? '' : 'eteint')}</h1><button class="i44 vert-p" data-a="sheet creer" aria-label="Nouvelle réservation">${ic('plus', 24, 2.4)}</button></div><div class="seg" data-glisse="cal" style="--n:2;--i:${S.mois ? 0 : 1}"><i class="pouce"></i><button class="${S.mois ? 'on' : ''}" data-a="mois 1">Mois</button><button class="${S.mois ? '' : 'on'}" data-a="mois 0">Chambres</button></div><div class="cal-v">${vueCal()}</div><div class="cal-d mt24">${detailCal()}</div></main>`
/** Le titre suit le mois sous le doigt. */
function titreCal(m) {
  if (m === S.m) return
  const dir = Math.sign(m - S.m), t = el.querySelector('.tm'); S.m = m; if (!t) return
  const [g, d] = t.querySelectorAll('button'); t.querySelector('span').textContent = MOIS[m][0]; anime(t.querySelector('span'), dir, 14)
  g.classList.toggle('eteint', !m); d.classList.toggle('eteint', m === NBM - 1); majLegende()
}
/** Un autre jour : on déplace le contour et on change le détail, rien d'autre. */
function choisirJour(d, dir = 0) {
  S.jour = d; S.jours = { ...S.jours, [moisDe(d)]: d }; peindre.jour = d
  el.querySelectorAll('.cal-v [data-a^="jour"].on').forEach((n) => n.classList.remove('on')); el.querySelectorAll(`.cal-v [data-a="jour ${d}"]`).forEach((n) => n.classList.add('on'))
  el.querySelectorAll('[data-libres]').forEach((n) => { n.textContent = motLibres(T[n.dataset.libres]) })
  const z = el.querySelector('.cal-d'); z.innerHTML = typo(detailCal()); anime(z, dir)
}
let versMois = null, tMois
/** Après chaque dessin : on remet le calendrier où il était, et on écoute le doigt. */
function calApres() {
  const p = el.querySelector('.mois-p'), f = el.querySelector('.frise')
  majLegende()
  if (p) {
    p.scrollLeft = S.m * p.clientWidth
    p.onscroll = () => { const m = borne(Math.round(p.scrollLeft / (p.clientWidth || 1)), 0, NBM - 1); if (m === S.m || !p.isConnected) return; const dir = Math.sign(m - S.m); titreCal(m); choisirJour((S.jours || {})[m] || (m ? MOIS[m][2] : AUJ), dir) }
  }
  if (f) f.onscroll = () => { if (f.isConnected) titreCal(borne(moisDe(borne(DEB + Math.floor((f.scrollLeft + f.clientWidth / 2 - 16) / FJ), DEB, FINCAL)), 0, NBM - 1)) }
}
const centrer = (f) => { const j = f && f.querySelector('.fr-j .on'); if (j) f.scrollLeft = j.offsetLeft - f.clientWidth / 2 + j.clientWidth / 2 }
function changeVue(mois) {
  if (S.mois === mois) { const z = el.querySelector('.seg[data-glisse]'); if (z) marquer(z, mois ? 0 : 1); return }
  S.mois = mois; if (mois) titreCal(moisDe(S.jour))
  marquer(el.querySelector('.seg[data-glisse]'), mois ? 0 : 1)
  const v = el.querySelector('.cal-v'); v.innerHTML = typo(vueCal()); calApres(); centrer(v.querySelector('.frise')); anime(v, mois ? -1 : 1, 40)
}
Object.assign(ACT, {
  mois: (v) => changeVue(v === '1'),
  jour: (d) => choisirJour(+d),
  niv: (i) => { S.niv = S.niv === +i ? null : +i; majLegende(); el.querySelectorAll('.mois-p button').forEach((b) => b.classList.toggle('hors-n', horsNiv(+b.dataset.a.split(' ')[1]))) },
  mv: (d) => {
    const m = borne((versMois === null ? S.m : versMois) + +d, 0, NBM - 1), p = el.querySelector('.mois-p'), f = el.querySelector('.frise'), behavior = calme ? 'auto' : 'smooth'
    versMois = m; clearTimeout(tMois); tMois = setTimeout(() => { versMois = null }, 600)
    if (p) p.scrollTo({ left: m * p.clientWidth, behavior }); else if (f) f.scrollTo({ left: Math.max(0, MOIS[m][2] - DEB) * FJ, behavior })
  },
})
