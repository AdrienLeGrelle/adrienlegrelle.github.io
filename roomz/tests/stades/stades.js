/* Ce que Tino a le droit de faire, en trois stades : il se tait, il propose, il répond (Adrien, 29/12).
   app.html?n=a un curseur pour tout, b un réglage par sujet, c un réglage par conversation. Rien n'est écrit dans retenu/.
   Gris, orange, vert : les couleurs de sa petite tête. Orange veut toujours dire « c'est à vous de valider ». */
{
const FORME = Q.get('n') || 'a'
const STADES = [
  { k: 'tait', i: 'hand', t: 'Il se tait', c: 'Se tait', s: 'Il n’écrit à personne. Vous répondez à tout.', g: 'repos' },
  { k: 'propose', i: 'edit', t: 'Il propose', c: 'Propose', s: 'Il prépare la réponse. Rien ne part sans vous.', g: 'propose' },
  { k: 'repond', i: 'send', t: 'Il répond', c: 'Répond', s: 'Il écrit et il envoie. Un doute ? Il vous demande.', g: 'repos', saut: 'content' },
]
/* B. Pour chaque sujet : ce qu'il fait à chaque stade ; `max` : jamais plus haut */
const SUJETS = [
  { id: 'quest', g: 'Tous les jours', t: 'Questions simples', d: 2, s: ['Vous répondez.', 'Il prépare la réponse.', 'Horaires, parking, animaux.'] },
  { id: 'resa', g: 'Tous les jours', t: 'Réservations', d: 2, s: ['Vous réservez.', 'Il prépare, vous confirmez.', 'Seul, sauf la dernière chambre.'] },
  { id: 'lien', g: 'Tous les jours', t: 'Liens de paiement', d: 2, s: ['Vous les envoyez.', 'Il prépare le lien.', 'Il l’envoie et vérifie l’argent.'] },
  { id: 'prix', g: 'Plus délicat', t: 'Prix et remises', d: 1, s: ['Vous parlez d’argent.', 'Il prépare le prix.', 'Vos prix. Jamais de remise.'] },
  { id: 'annul', g: 'Plus délicat', t: 'Annulations', d: 1, max: 1, s: ['Vous décidez de tout.', 'Il prépare, vous décidez.'] },
  { id: 'recl', g: 'Plus délicat', t: 'Réclamations', d: 1, max: 1, s: ['Vous répondez.', 'Il s’excuse, vous validez.'] },
]
const SUJET_DE = { martina: 'resa', tomas: 'resa', lucia: 'resa', ramon: 'recl', gaston: 'recl', sol: 'recl', graciela: 'annul', beatriz: 'prix', mateus: 'prix', sofia: 'lien', agustin: 'lien', vale: 'lien' }
const parSujet = () => S.sujets || (S.sujets = Object.fromEntries(SUJETS.map((x) => [x.id, x.d])))
const general = () => S.actif ? S.stade || 2 : 0

/** Ce qui est permis ici, puis ce qu'il fait en ce moment : même libre, il s'arrête et propose quand c'est délicat. */
const permis = (c) => c.main || !S.actif ? 0 : FORME === 'b' ? parSujet()[SUJET_DE[c.id] || 'quest'] : FORME === 'c' ? c.st || 2 : general()
const faitIci = (c) => { const k = permis(c); return k === 2 && c.cat === 'act' ? 1 : k }

/* ── Le curseur : trois crans, la tête de Tino sous le doigt ── */
const curseur = (id, k) => `<div class="cran" data-cran="${id}" data-k="${k}" style="--p:${k}"><div class="cran-r"><b></b>${STADES.map((x) => `<span>${ic(x.i, 20, 2.1)}</span>`).join('')}<i>${tino(52)}</i></div><div class="cran-l" role="group" aria-label="Ce que Tino peut faire">${STADES.map((x, i) => `<button data-a="cran ${id}:${i}" aria-pressed="${i === k}">${x.t}</button>`).join('')}</div></div>`
const poseCran = (n, k) => { n.dataset.k = k; n.querySelectorAll('.cran-l button').forEach((b, i) => b.setAttribute('aria-pressed', i === k)) }
el.addEventListener('pointerdown', (e) => {
  const r = e.target.closest('.cran-r'); if (!r) return
  const n = r.parentElement, id = n.dataset.cran, k0 = +n.dataset.k; let k = k0
  const suit = (v) => { const b = r.getBoundingClientRect(), p = borne((v.clientX - b.left - 32) / (b.width - 64) * 2, 0, 2); n.style.setProperty('--p', p); if (Math.round(p) !== k) { k = Math.round(p); poseCran(n, k); passeCran(id, k) } }
  const fin = (v) => { removeEventListener('pointermove', suit); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); if (v.type === 'pointerup') suit(v); n.classList.remove('tire'); n.style.setProperty('--p', k); if (k !== k0) finCran(id, k) }
  n.classList.add('tire'); addEventListener('pointermove', suit); addEventListener('pointerup', fin); addEventListener('pointercancel', fin)
})
ACT.cran = (x) => { const [id, v] = x.split(':'), k = +v, n = el.querySelector(`[data-cran="${id}"]`); if (!n || +n.dataset.k === k) return; n.style.setProperty('--p', k); poseCran(n, k); passeCran(id, k); finCran(id, k) }
/** Pendant le geste : on ne change que ce qui se voit. À la fin : on règle pour de bon. */
const passeCran = (id, k) => id === 'tout' ? montreA(k) : montreC(conv(id), k)
const finCran = (id, k) => { if (id === 'tout') regleTout(k); else regleConv(conv(id), k) }

/* ── A. Un seul réglage, sous Tino ── */
const regleTout = (k) => { if (k) S.stade = k; S.actif = k > 0; S.ob.mode = k === 2 ? 'auto' : 'prop'; appliqueMode() }
const exemple = (k) => `<div class="bulle eux queue">¿Aceptan perros?</div>${k ? `<div class="bulle moi ${k === 2 ? 'queue' : 'fantome'}">${k === 2 ? '<b class="par t">Tino</b>' : ''}Sí, son bienvenidos 🐶${k === 2 ? `<span class="d-vu">${ic('check', 14, 2.6)}</span>` : ''}</div>` : ''}<p>${['Il attend votre réponse.', 'Un tap, et ça part.', 'Parti en 4 secondes.'][k]}</p>`
const motsA = (k) => `<h1 class="f2">${STADES[k].t}.</h1><p class="doux">${STADES[k].s}</p>`
function montreA(k) {
  const s = el.querySelector('.cote-t .scene'), z = el.querySelector('.st-a'); if (!z) return
  z.dataset.k = k; z.querySelector('.st-mots').innerHTML = typo(motsA(k)); z.querySelector('.st-ex').innerHTML = typo(exemple(k))
  s.dataset.tino = STADES[k].g; s.classList.toggle('eteint', !k); if (window.TINO) { TINO.jouer(STADES[k].g); if (STADES[k].saut) TINO.jouer(STADES[k].saut, 1200) }
}
if (FORME === 'a') {
  const avant = APP.ecrans.tino
  APP.ecrans.tino = () => {
    const h = avant(); if (!tinoLa()) return h
    const k = general(), d = document.createElement('template'); d.innerHTML = h
    const t = d.content.querySelector('.cote-t'), s = t.querySelector('.scene'), m = t.querySelector('.centre') || t.querySelector('h1.hors')
    s.dataset.tino = STADES[k].g; s.classList.toggle('eteint', !k)
    m.outerHTML = `<div class="st-a" data-k="${k}"><div class="centre st-mots" aria-live="polite">${motsA(k)}</div>${curseur('tout', k)}<div class="wa st-ex">${exemple(k)}</div></div>`
    t.querySelector('.trio').remove() // un seul réglage : Pause et « Ce qu'il fait » sont dedans, « Écrire » est la bulle en haut à droite
    return d.innerHTML
  }
  ACT.actif = () => { regleTout(S.actif ? 0 : S.stade || 2); dire(STADES[general()].t + '.') }
}

/* ── B. Un réglage par sujet, à la place de « Ce qu'il fait seul » ── */
const phraseB = (x) => x.s[parSujet()[x.id]]
const ligneB = (x) => { const k = parSujet()[x.id]; return `<div class="sj" data-sj="${x.id}" data-k="${k}"><span class="c"><b>${x.t}</b><small>${phraseB(x)}</small></span><div class="sj-c" role="group" aria-label="${x.t}" style="--p:${k}"><i></i>${STADES.map((s, i) => `<button data-a="sujet ${x.id}:${i}" aria-pressed="${i === k}" aria-label="${s.t}"${i > (x.max ?? 2) ? ' class="non"' : ''}>${ic(i > (x.max ?? 2) ? 'lock' : s.i, 19, 2.1)}</button>`).join('')}</div></div>` }
const totalB = () => STADES.map((s, i) => { const n = Object.values(parSujet()).filter((k) => k === i).length; return `<div data-k="${i}" class="${n ? '' : 'zero'}"><span>${ic(s.i, 20, 2.1)}</span><b>${n}</b><small>${s.t}</small></div>` }).join('')
if (FORME === 'b') {
  COMMUN.autonomie = () => page('Ce qu’il fait', `<div class="sj-t">${totalB()}</div>${[...new Set(SUJETS.map((x) => x.g))].map((g) => sec(g, carte(SUJETS.filter((x) => x.g === g).map(ligneB)))).join('')}<p class="doux f5 mt12">Un doute, quel que soit le sujet ? Il vous demande.</p>`)
  ACT.sujet = (v) => {
    const [id, i] = v.split(':'), x = SUJETS.find((y) => y.id === id), k = +i; if (parSujet()[id] === k) return
    if (k > (x.max ?? 2)) { dire(`${x.t} : jamais sans vous.`); return }
    parSujet()[id] = k; const n = el.querySelector(`[data-sj="${id}"]`)
    n.dataset.k = k; n.querySelector('small').innerHTML = typo('<i>' + phraseB(x) + '</i>').slice(3, -4); n.querySelector('.sj-c').style.setProperty('--p', k)
    n.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === k)); el.querySelector('.sj-t').innerHTML = totalB()
  }
}

/* ── C. Un réglage par conversation, déroulé depuis sa petite tête ── */
const phraseC = (c, k) => k === 2 && c.cat === 'act' && !c.qs ? `Cette fois il vous attend : ${c.why[0].toLowerCase() + c.why.slice(1)}.` : [`${esc(c.name)} : vous répondez.`, 'Il prépare. Vous validez.', 'Il écrit et envoie seul.'][k]
const montreC = (c, k) => { const p = el.querySelector('.volet p'); if (p) p.innerHTML = typo(`<i>${phraseC(c, k)}</i>`).slice(3, -4); const t = el.querySelector('.tete-t'); if (t) marqueTete(t, k === 2 && c.cat === 'act' && !c.qs ? 1 : k) }
const volet = (c, neuf) => `<div class="volet-f" data-a="volet"></div><div class="volet ${neuf ? 'neuf' : ''} ${el.querySelector('.tete-t.bas-e') ? 'bas-e' : ''}" role="dialog" aria-label="Ce que Tino fait dans cette conversation">${curseur(c.id, permis(c))}<p aria-live="polite">${phraseC(c, permis(c))}</p></div>`
ACT.volet = (id) => { clearTimeout(ACT.tv); S.volet = S.volet || !id ? null : id; S.voletNeuf = !!S.volet; peindre() }
/* Ce que le client demande ensuite, pour voir tout de suite ce que Tino en fait */
const DEMANDES = [
  ['¿Hasta qué hora podemos dejar la habitación?', 'On peut garder la chambre jusqu’à quelle heure ?', 'Hasta las 11 h 😊', 'Jusqu’à 11 h.'],
  ['¿El desayuno está incluido?', 'Le petit-déjeuner est compris ?', '¡Sí! Está incluido 🙌', 'Oui ! Il est compris.'],
  ['¿Aceptan perros?', 'Vous acceptez les chiens ?', 'Sí, son bienvenidos 🐶', 'Oui, ils sont les bienvenus.'],
]
const DEMANDES_EN = [
  ['What time do we have to check out?', 'On doit partir à quelle heure ?', 'By 11 am 😊', 'Avant 11 h.'],
  ['Is parking free?', 'Le parking est gratuit ?', 'Yes, it is 🙌', 'Oui.'],
  ['Do you accept dogs?', 'Vous acceptez les chiens ?', 'Yes, they are welcome 🐶', 'Oui, ils sont les bienvenus.'],
]
function regleConv(c, k) {
  if (k) c.st = k; c.main = !k
  c.msgs = c.msgs.filter((m) => !m.rendre && !m.repris)
  c.msgs.push(k ? { sys: k === 2 ? 'Tino répond ici.' : 'Tino propose, vous validez.', repris: 1, neuf: 1 } : { sys: 'Tino se tait ici. Vous répondez.', rendre: 1, neuf: 1 })
  const s = S, tour = c.tour = (c.tour || 0) + 1, vif = () => S === s && c.tour === tour
  clearTimeout(ACT.tv); ACT.tv = setTimeout(() => { if (!vif()) return; if (S.volet === c.id) { S.volet = null; doux(c) } setTimeout(() => { if (vif()) vit(c, vif) }, 500) }, 1100)
}
function vit(c, vif) {
  if (c.cat === 'act' && !c.qs || c.cat === 'perso') return // une vraie demande délicate : elle attend déjà
  const l = c.id === 'emily' ? DEMANDES_EN : DEMANDES
  const agit = () => {
    if (!vif()) return; const d = l[(c.qs - 1) % l.length], k = permis(c)
    c.drafts = k === 1 ? [{ t: d[2], fr: d[3] }] : null; c.cat = k === 1 ? 'act' : 'tino'; c.why = k === 1 ? 'À valider' : undefined; doux(c)
    if (k === 2) setTimeout(() => { if (!vif()) return; c.msgs.push({ me: 1, by: 'Tino', t: d[2], fr: d[3], h: '9:42', neuf: 1 }); c.qs = 0; doux(c) }, 1300)
  }
  if (c.qs && !last(c).me) return agit()
  c.nq = (c.nq || 0) + 1; c.qs = c.nq; const d = l[(c.qs - 1) % l.length]; repond(c, d[0], d[1], 0, () => setTimeout(agit, 500))
}

/* ── Partout : sa petite tête dit le stade ── */
const TETES = [['non', 'Tino se tait'], ['att', 'Tino propose, vous validez'], ['oui', 'Tino répond']]
function marqueTete(t, k) { t.classList.remove('non', 'att', 'oui'); t.classList.add(TETES[k][0]); t.querySelector('em').innerHTML = k === 2 ? '' : ic(STADES[k].i, 12, 2.6); t.setAttribute('aria-label', TETES[k][1]) }
function habille(e) {
  const t = el.querySelector('.tete-t')
  if (t) {
    const c = quiEst(e).c || conv(e.a)
    if (c && c.cat !== 'perso') {
      const k = faitIci(c); marqueTete(t, k)
      if (!k) el.querySelectorAll('.idees').forEach((n) => n.remove())
      el.querySelectorAll('.wa-sys,.ig-sys').forEach((n) => { if (n.firstChild && n.firstChild.data === 'Tino répond ici. ') { if (FORME === 'c' || !k) n.remove(); else if (k === 1) n.firstChild.data = 'Tino propose ici. ' } })
      if (FORME === 'c') {
        t.dataset.a = `volet ${c.id}`; t.setAttribute('aria-expanded', S.volet === c.id)
        if (S.volet === c.id && e.s === 'chat') { t.classList.add('ouverte'); t.insertAdjacentHTML('afterend', typo(volet(c, S.voletNeuf))); S.voletNeuf = false } else S.volet = null
      }
    }
  }
  if (FORME === 'c' && e.s === 'discussions') el.querySelectorAll('[data-a^="go chat:"]').forEach((n) => { const c = conv(n.dataset.a.slice(8)); if (!c || c.cat === 'perso') return; const k = faitIci(c); (n.querySelector('.l2') || n).insertAdjacentHTML('beforeend', `<span class="st-m" data-k="${k}" role="img" aria-label="${TETES[k][1]}">${tino(22)}</span>`) })
  if (FORME === 'a' && !S.actif) el.querySelectorAll('.s-accueil .li b').forEach((n) => { if (n.textContent === 'Tino est en pause') n.textContent = 'Tino se tait' })
}
const apres = APP.apres
APP.apres = (e) => { habille(e); apres(e) }

/* Chaque version s'ouvre sur son réglage */
S.premier = false; S.entrouvert = true
S.pile = FORME === 'a' ? [{ s: 'tino' }] : FORME === 'b' ? [{ s: 'tino' }, { s: 'autonomie' }] : [{ s: 'discussions' }, { s: 'chat', a: 'torres' }]
if (FORME === 'c') S.filtre = 'all'
peindre()
if (FORME === 'c') setTimeout(() => { if (cur().a === 'torres' && !S.volet) ACT.volet('torres') }, Q.has('fixe') ? 0 : 900) // la première fois, le volet s'ouvre seul
}
