/* Après la story : Tino remplit les chambres. Trois façons, un site ou des fichiers, écrire, un vocal ; puis on relit et on corrige.
   Rien n'est lu ni enregistré pour de vrai : les fichiers ne quittent pas le téléphone et le micro n'est pas ouvert. */
const gNeuf = () => ({ nom: '', hotel: '', site: '', docs: [], texte: '', dit: 0, rec: 0, t: 0, par: '', ch: {}, faits: [], fini: false })
const DRIVE = [['Tarifs 2026.xlsx', 'Vos prix'], ['Chambres.pdf', 'Vos photos et vos types'], ['Règlement.docx', 'Vos horaires']]
/* La fiche : ce que Tino a besoin de savoir, un exemple, et comment il le reconnaît dans un texte */
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 }
const NB = `(\\d{1,2}|${Object.keys(NOMBRES).join('|')})`, MOTS = { sui: 'suites?', dbl: '(?:chambres? )?doubles?', dor: 'dortoirs?', cab: 'cabanes?' }
const FICHE = [
  ['bed', 'Vos chambres', '« 3 doubles, 2 suites »', (t) => Object.keys(lisChambres(t)).length > 0],
  ['billet', 'Le prix d’une nuit', '« La double, 95 000 »', (t) => Object.values(lisChambres(t)).some((c) => c.prix)],
  ['users', 'Combien de personnes', '« La cabane, pour 4 »', (t) => /pour \d|\d+ (personnes|pers|lits|places)/i.test(t)],
  ['clock', 'Arrivée et départ', '« Dès 14 h, avant 11 h »', (t) => /\d ?h(\b|\d)|arriv|départ/i.test(t)],
  ['soleil', 'Sur place', '« Petit-déjeuner, parking »', (t) => /d[ée]jeuner|parking|wifi|piscine|chien|animau/i.test(t)],
]
/** Ce qu'on comprend d'un texte en vrac : chaque type de chambre, son nombre, son prix, ses places. */
function lisChambres(texte) {
  const t = texte.toLowerCase().replace(/(\d)[\s.\u202f\u00a0](?=\d{3}(?!\d))/g, '$1'), r = {}, vus = []
  Object.entries(MOTS).forEach(([id, m]) => { const x = new RegExp(`(?:^|[^\\p{L}\\d])(?:${NB}\\s+)?(?:l[ae] |les )?(${m})(?!\\p{L})`, 'gu'); let k; while ((k = x.exec(t))) vus.push([k.index, id, k[1]]) })
  vus.sort((a, b) => a[0] - b[0]).forEach(([i, id, n], j) => {
    const bout = t.slice(i, j + 1 < vus.length ? vus[j + 1][0] : undefined), c = r[id] || (r[id] = { n: 1, prix: 0, pers: T[id].pers }), prix = bout.match(/\d{4,7}/), p = bout.match(/pour (\d{1,2})(?!\d)|(\d{1,2}) (?:personnes|pers|lits|places)/)
    if (n) c.n = Math.min(99, NOMBRES[n] || +n || 1); if (prix) c.prix = +prix[0]; if (p) c.pers = Math.max(1, +(p[1] || p[2]))
  })
  return r
}
const toutes = () => Object.fromEntries(TYPES.map((t) => [t.id, { n: t.n, prix: t.prix, pers: t.pers }]))
const FAITS = [['clock', 'Arrivée 14 h, départ 11 h'], ['soleil', 'Petit-déjeuner, parking']]
const nbTrouvees = () => somme(Object.values(S.g.ch), (c) => c.n)

/* ── Le décor : Tino parle en haut, l'action en dessous, le bouton en bas ── */
const G_PAS = { qui: 0, chambres: 1, docs: 1, ecrit: 1, vocal: 1, lit: 1, recap: 1 }
const guide = (e, pose, t, s, corps, bas = '') => `<div class="story etape">${obBarres(7, G_PAS[e])}<header class="haut" style="padding:0">${ib('chevL', 'back', 'Retour')}<h1></h1>${btn('Plus tard', 'plustard', 'nu mini')}</header><main class="ecran guide-e" data-sc="g${e}"><div class="guide-t"><div class="scene" data-tino="${pose}" data-cadre="buste" data-cle="g"></div><div><h1 class="f2">${t}</h1><p class="doux mt4">${s}</p></div></div>${corps}</main>${bas}</div>`
const ficheG = (faits) => `<div class="carte fiche-g">${FICHE.map((f, i) => `<div class="li ${faits(f, i) ? 'dit-ok' : ''}"><span class="pic">${ic(f[0], 20)}${ic('check', 18, 3.2)}</span><span class="c"><b>${f[1]}</b><small>${f[2]}</small></span></div>`).join('')}</div>`
const entreeG = (id, i, p, extra = '') => `<label class="input">${ic(i, 20)}<input id="${id}" data-g="${id.slice(2)}" value="${esc(S.g[id.slice(2)])}" placeholder="${p}" ${extra}></label>`
const prets = () => S.g.docs.length + (S.g.site.trim() ? 1 : 0)
const motAnalyse = () => prets() ? 'Tino, lis tout' : 'Ajoutez un site ou un fichier'
const G = {
  qui: () => guide('qui', 'salut', 'Et vous ?', 'Deux mots, et on y va.', `<div class="pile-b mt24">${entreeG('g-nom', 'user', 'Votre prénom', 'autocomplete="given-name" enterkeyhint="next"')}${entreeG('g-hotel', 'building', 'Le nom de votre hôtel', 'autocomplete="organization" data-entree="gqui" enterkeyhint="go"')}</div>`, btn('Continuer', 'gqui', 'tin large')),
  chambres: () => guide('chambres', 'propose', 'Vos chambres.', 'Donnez, je remplis.', `<div class="pile-b mt24">${[['globe', 'Un site, des fichiers', 'Je lis et je remplis tout', 'docs', 'Le plus rapide'], ['edit', 'Écrire', 'En vrac, je range', 'ecrit'], ['mic', 'Un vocal', '30 secondes, avec une fiche', 'vocal']].map((x) => `<button class="carte voie" data-a="go guide:${x[3]}"><span class="pic">${ic(x[0], 26)}</span><span class="c"><b class="f3">${x[1]}</b><small class="doux f5">${x[2]}</small>${x[4] ? `<em>${x[4]}</em>` : ''}</span>${ic('chevR', 20)}</button>`).join('')}</div>`),
  docs: () => guide('docs', 'ecoute', 'Montrez-moi.', 'Je lis, je remplis.', `<div class="mt24">${entreeG('g-site', 'globe', 'monhotel.com', 'type="url" inputmode="url" autocapitalize="off" autocomplete="off" aria-label="Votre site, Booking ou Instagram"')}<p class="doux f5 mt8">Votre site, votre page Booking ou Instagram.</p></div><div class="deux-g mt16"><button class="carte" data-a="sheet drive">${ic('livre', 26)}<b>Google Drive</b></button><label class="carte" tabindex="0">${ic('plus', 26)}<b>Fichiers</b><input type="file" id="g-fich" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"></label></div>${S.g.docs.length ? `<div class="mt12">${carte(S.g.docs.map((d, i) => `<div class="li"><span class="pic">${ic(/\.(jpe?g|png|heic|webp)$/i.test(d) ? 'image' : 'livre', 20)}</span><span class="c"><b>${esc(d)}</b><small>Prêt à lire</small></span>${ib('x', `gote ${i}`, 'Retirer ' + esc(d))}</div>`))}</div>` : '<p class="doux f5 mt12">Tarifs, brochure, photo du tableau des prix : tout va.</p>'}`, `<button class="btn tin large" data-a="glire docs" ${prets() ? '' : 'disabled'}>${motAnalyse()}</button>`),
  ecrit: () => guide('ecrit', 'ecoute', 'Écrivez en vrac.', 'Je range.', `<label class="champ-g mt24"><textarea id="g-texte" data-g="texte" rows="4" aria-label="Vos chambres" placeholder="3 doubles à 95 000, 2 suites à 160 000, 2 cabanes pour 4 à 140 000. Arrivée dès 14 h.">${esc(S.g.texte)}</textarea></label><p class="f5 fort mt16 mb12">Ça se coche quand j’ai compris</p>${ficheG((f) => f[3](S.g.texte))}`, `<button class="btn tin large" data-a="glire ecrit" ${FICHE[0][3](S.g.texte) ? '' : 'disabled'}>C’est écrit</button>`),
  vocal: () => { const g = S.g, fait = !g.rec && g.dit > 0; return guide('vocal', 'ecoute', g.rec ? 'Je vous écoute.' : fait ? 'Bien reçu.' : 'Racontez-moi.', g.rec ? 'Dans l’ordre que vous voulez.' : fait ? `${g.dit} points sur ${FICHE.length}.` : 'Faites-moi la visite.', `<p class="f5 fort mt16 mb12">Dites-moi ça</p>${ficheG((f, i) => i < g.dit)}`, `<div class="rec ${g.rec ? 'on' : ''}">${g.rec ? `<div class="ondes">${Array.from({ length: 21 }, (_, i) => `<i style="animation-delay:${-(i * 37 % 100) / 90}s"></i>`).join('')}</div>` : ''}<div class="rec-b">${fait ? btn('Refaire', 'grec') + btn('Tino, remplis', 'glire vocal', 'tin') : `<button class="rec-m" data-a="grec" aria-label="${g.rec ? 'Arrêter' : 'Enregistrer'}">${g.rec ? '<i></i>' : ic('mic', 30)}</button>`}</div><p class="doux f5" role="timer">${g.rec ? temps(g.t) : fait ? '' : 'Touchez pour parler'}</p></div>`) },
  lit: () => `<div class="story etape">${obBarres(7, 1)}<header class="haut" style="padding:0">${ib('chevL', 'back', 'Retour')}<h1></h1><span class="i44"></span></header><div class="ana g-ana"><div class="anneau"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="112"/><circle class="plein-a" cx="120" cy="120" r="112" stroke-dasharray="${TOUR}" stroke-dashoffset="${TOUR}"/></svg><div class="scene" data-tino="lit" data-cadre="buste" data-cle="ana"></div></div><p class="f0 pct" aria-hidden="true">0<small>%</small></p><p class="f3 quoi" role="status"></p></div></div>`,
  recap: () => {
    const n = nbTrouvees(), sans = TYPES.filter((t) => S.g.ch[t.id] && !S.g.ch[t.id].prix), reste = TYPES.filter((t) => !S.g.ch[t.id])
    return guide('recap', n ? 'content' : 'ecoute', n ? `${pluriel(n, 'chambre')}.` : 'Aucune chambre.', n ? (sans.length ? 'Il me manque un prix.' : 'C’est juste ?') : 'Ajoutez-en une.', `<div class="mt16">${carte(TYPES.filter((t) => S.g.ch[t.id]).map((t) => { const c = S.g.ch[t.id]; return `<div class="li recap-l"><button class="c" data-a="sheet gprix:${t.id}"><b>${t.nom}</b><small>${pers(c.pers)} · ${c.prix ? fmt(c.prix) : '<span class="ambre">Prix ?</span>'} ${ic('edit', 14)}</small></button>${pas(c.n, `gnb ${t.id}:-1`, `gnb ${t.id}:1`, t.nom)}</div>` }))}</div>${reste.length ? `<div class="bande mt12">${reste.map((t) => `<button class="puce" data-a="gnb ${t.id}:1">${ic('plus', 16, 2.4)}${t.nom}</button>`).join('')}</div>` : ''}${S.g.faits.length ? `<div class="mt12">${carte(S.g.faits.map((f) => li({ i: f[0], t: f[1] })))}</div>` : ''}`, `<button class="btn tin large" data-a="gok" ${n && !sans.length ? '' : 'disabled'}>C’est juste</button>`)
  },
}
COMMUN.guide = (e) => (G[e] || G.chambres)()
const temps = (s) => `0:${String(s).padStart(2, '0')}`

/* ── Ce qui bouge ── */
const G_MS = 4800
let gF = 0, gT = 0
/** Le cercle de lecture avance sans redessiner l'écran, puis laisse la place à la relecture. */
function gAvance() {
  cancelAnimationFrame(gF); const z = el.querySelector('.g-ana'), g = S.g; if (!z) return
  const u = Math.min(1, (performance.now() - g.t0) / (Q.has('fixe') ? 1 : G_MS)), noms = g.par === 'docs' ? [g.site.trim().replace(/^https?:\/\/(www\.)?/, ''), ...g.docs].filter(Boolean) : [g.par === 'vocal' ? 'votre vocal' : 'votre message']
  z.querySelector('.plein-a').style.strokeDashoffset = TOUR * (1 - u); z.querySelector('.pct').firstChild.data = Math.floor(u * 100)
  const q = z.querySelector('.quoi'), t = u < .5 ? `Je lis ${noms[Math.min(noms.length - 1, Math.floor(u * 2 * noms.length))]}` : u < .75 ? 'Je compte les chambres' : 'Je pose les prix'; if (q.textContent !== t) q.textContent = t
  if (u < 1) { gF = requestAnimationFrame(gAvance); return }
  if (navigator.vibrate) navigator.vibrate(60)
  bouge('avant', () => { S.pile = [...S.pile.slice(0, -1), { s: 'guide', a: 'recap' }] })
}
const gStop = () => { clearInterval(gT); S.g.rec = 0 }
/* Appelé après chaque dessin. Quitter l'écran du vocal coupe l'enregistrement. */
const gApres = (c) => { if (S.g.rec && !(c.s === 'guide' && c.a === 'vocal')) gStop(); if (c.s === 'guide' && c.a === 'lit') gAvance(); else cancelAnimationFrame(gF) }
document.addEventListener('input', (e) => {
  const k = e.target.dataset && e.target.dataset.g; if (!k) return
  S.g[k] = e.target.value; const b = el.querySelector('.story>.btn.tin')
  if (k === 'texte') { el.querySelectorAll('.fiche-g .li').forEach((n, i) => n.classList.toggle('dit-ok', !!FICHE[i][3](S.g.texte))); b.disabled = !FICHE[0][3](S.g.texte) }
  if (k === 'site') { b.disabled = !prets(); b.textContent = motAnalyse() }
})
document.addEventListener('change', (e) => { if (e.target.id !== 'g-fich') return; const l = [...e.target.files].map((f) => f.name); S.g.docs = [...new Set([...S.g.docs, ...l])]; peindre() })
/** La story d'abord ; si on l'a déjà vue, on reprend aux chambres ; si les chambres sont faites, aux connexions. */
const ouvreTino = () => bouge('avant', () => {
  S.sheet = null; S.ob.tard = false; const base = entree() ? [{ s: 'discussions' }] : []
  if (S.g.fini) { S.ob.n = Math.max(1, S.ob.n); S.pile = [...base, { s: 'tino' }]; return }
  S.ob.n = 0; if (S.g.hotel) S.pile = [...base, { s: 'tino' }, { s: 'guide', a: 'chambres' }]; else { S.ob.p = 0; S.pile = [...base, { s: 'tino' }] }
})
const obSuite = ACT.ob
Object.assign(ACT, {
  rencontre: ouvreTino,
  go: ((f) => (x) => { if (x === 'tino' && entree()) ouvreTino(); else f(x) })(ACT.go),
  reprendre: () => { S.ob.fini = false; ouvreTino() },
  revoir: ((f) => () => { S.g = gNeuf(); f() })(ACT.revoir),
  ob: (d) => {
    const o = S.ob
    if (o.n === 0 && +d > 0 && o.p >= PHRASES.length) { go('guide', 'qui'); return }
    if (o.n === 0 && +d < 0 && !o.p) { if (S.pile.length > 1) back(); return }
    if (o.n === 1 && +d < 0 && !o.ana) { bouge('arriere', () => { o.n = 0; o.p = PHRASES.length; S.pile = [...(entree() ? [{ s: 'discussions' }] : []), { s: 'tino' }, { s: 'guide', a: 'chambres' }, ...(S.g.fini ? [{ s: 'guide', a: 'recap' }] : [])] }); return }
    obSuite(d)
  },
  gqui: () => { const g = S.g; g.nom = g.nom.trim() || 'Inés'; g.hotel = g.hotel.trim() || 'Posada La Quebrada'; const e = S.equipe[0]; if (g.nom !== 'Inés') e.photo = ''; e.name = g.nom; HOTEL.nom = g.hotel; S.ask = [{ t: `Bonjour ${g.nom}. Dites-moi ce que vous voulez faire.` }]; go('guide', 'chambres') },
  gdrive: (i) => { const d = DRIVE[+i][0], l = S.g.docs, k = l.indexOf(d); if (k < 0) l.push(d); else l.splice(k, 1); peindre() },
  gote: (i) => { S.g.docs.splice(+i, 1); peindre() },
  grec: () => {
    const g = S.g; if (g.rec) { gStop(); if (!g.dit) dire('Trop court. Réessayez.'); else peindre(); return }
    g.rec = 1; g.dit = 0; g.t = 0; peindre(); clearInterval(gT)
    // la maquette fait comme si on suivait la fiche : un point toutes les deux secondes
    gT = setInterval(() => { g.t++; if (g !== S.g) { clearInterval(gT); return } if (g.t % 2 === 0 && g.dit < FICHE.length) { g.dit++; if (navigator.vibrate) navigator.vibrate(20) } const z = el.querySelector('.rec [role=timer]'); if (z) z.textContent = temps(g.t); el.querySelectorAll('.fiche-g .li').forEach((n, i) => n.classList.toggle('dit-ok', i < g.dit)); if (g.t >= 30) { gStop(); peindre() } }, 1000)
  },
  glire: (par) => {
    const g = S.g; g.par = par; g.fini = false; g.t0 = performance.now(); g.ch = par === 'ecrit' ? lisChambres(g.texte) : toutes(); g.faits = par === 'ecrit' ? [] : par === 'vocal' ? FAITS.slice(0, Math.max(0, g.dit - 3)) : FAITS
    if (par === 'vocal' && g.dit < 2) Object.values(g.ch).forEach((c) => { c.prix = 0 })
    go('guide', 'lit')
  },
  gnb: (x) => { const [id, d] = x.split(':'), c = S.g.ch[id]; if (!c) S.g.ch[id] = { n: 1, prix: T[id].prix, pers: T[id].pers }; else { c.n = Math.min(99, c.n + +d); if (c.n < 1) delete S.g.ch[id] } peindre() },
  gprix: (x) => { const [id, d] = x.split(':'), c = S.g.ch[id]; c.prix = Math.max(5000, (c.prix || T[id].prix - +d) + +d); peindre() },
  gpers: (x) => { const [id, d] = x.split(':'), c = S.g.ch[id]; c.pers = Math.max(1, Math.min(20, c.pers + +d)); peindre() },
  gok: () => { S.g.fini = true; Object.entries(S.g.ch).forEach(([id, c]) => { T[id].prix = c.prix }); if (window.TINO) TINO.jouer('content', 1600); bouge('avant', () => { S.ob.n = 1; S.pile = [...(entree() ? [{ s: 'discussions' }] : []), { s: 'tino' }] }) },
})
const FEUILLES_G = {
  drive: () => `<h2>Google Drive</h2><p>Cochez, je lis.</p>${carte(DRIVE.map((d, i) => li({ i: 'livre', t: d[0], s: d[1], a: `gdrive ${i}`, on: S.g.docs.includes(d[0]), coche: 1 })))}<div class="mt12">${btn('Ajouter', 'fermer', 'pri large')}</div>`,
  gprix: (id) => { const c = S.g.ch[id]; return `<h2>${T[id].nom}</h2><p>Une nuit.</p>${carte(`<div class="li prix"><span class="c"><b>Prix</b></span>${pas(c.prix ? fmt(c.prix) : '?', `gprix ${id}:-5000`, `gprix ${id}:5000`, 'prix')}</div>`, `<div class="li prix"><span class="c"><b>Personnes</b></span>${pas(c.pers, `gpers ${id}:-1`, `gpers ${id}:1`, 'personnes')}</div>`)}<div class="mt12">${btn('C’est bon', 'fermer', 'pri large')}</div>` },
}
