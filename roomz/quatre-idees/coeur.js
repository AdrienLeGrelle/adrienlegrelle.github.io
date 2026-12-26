/* Socle commun aux quatre maquettes : mêmes données, mêmes règles, mêmes actions. Rien n'est réel, rien ne sort de la page. */
const Q = new URLSearchParams(location.search), V = +(Q.get('v') || 1)
// Ouverte seule sur un téléphone : vraie barre d’état, et hauteur qui suit le clavier.
if (self === top && innerWidth < 600) {
  document.documentElement.classList.add('reel')
  const vv = window.visualViewport
  if (vv) vv.addEventListener('resize', () => { if (vv.scale > 1.01) return; const h = innerHeight - vv.height > 80; document.getElementById('app').style.height = h ? vv.height + 'px' : ''; if (h) scrollTo(0, 0) })
}
const el = document.getElementById('app')

/* ── Petits outils ── */
const ic = (n, s = 22, w = 2) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`
const esc = (t) => String(t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]))
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u202f') + '\u00a0$'
const CHAN = { whatsapp: ['WhatsApp', '#25D366'], instagram: ['Instagram', 'linear-gradient(45deg,#F9CE34,#EE2A7B 50%,#6228D7)'], messenger: ['Messenger', '#0A7CFF'], booking: ['Booking', '#003B95'], airbnb: ['Airbnb', '#FF385C'], site: ['Page de réservation', '#334155'], mercadopago: ['Mercado Pago', '#009EE3'] }
const chan = (c, s = 20) => `<span class="chan" title="${CHAN[c][0]}" style="background:${CHAN[c][1]};width:${s}px;height:${s}px"><svg width="${s * .72}" height="${s * .72}" viewBox="0 0 24 24" fill="currentColor">${CAN[c]}</svg></span>`
const portrait = (k) => `https://randomuser.me/api/portraits/${k}.jpg`
const TEINTES = ['#C7D7FE', '#FBD5C0', '#CDEBD5', '#F6E2A8', '#E3D3F5', '#BFE6EA']
const ava = (o, s = 48, badge = true) => {
  const n = o.name || '?', t = TEINTES[(n.charCodeAt(0) + n.length) % 6]
  return `<span class="ava" style="width:${s}px;height:${s}px;--t:${t};font-size:${s * .38}px"><b>${esc(n[0])}</b>${o.photo ? `<img src="${portrait(o.photo)}" alt="" onerror="this.remove()">` : ''}${badge && o.chan ? `<i>${chan(o.chan, Math.max(16, s * .36))}</i>` : ''}</span>`
}
const tino = (s = 40, c = '') => `<span class="tino ${c}" style="width:${s}px;height:${s}px"><img src="img/tino-tete.png" alt="Tino"></span>`

/* ── Le calendrier : décembre 2026, on est le vendredi 18 ── */
const AUJ = 18
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const dow = (d) => (d + 1) % 7            // le 1er décembre 2026 est un mardi
const jour = (d) => JOURS[dow(d)]
const dd = (d) => d > 31 ? `${d - 31} janv.` : `${d} déc.`
const quand = (d) => d === AUJ ? 'Aujourd’hui' : d === AUJ + 1 ? 'Demain' : d === AUJ - 1 ? 'Hier' : `${jour(d)[0].toUpperCase()}${jour(d).slice(1)} ${d > 31 ? d - 31 : d}`

/* ── L'hôtel : des types avec un stock, jamais de chambre nommée ── */
const TYPES = [
  { id: 'sui', nom: 'Suite', pl: 'Suites', art: 'une suite', n: 2, prix: 160000, pers: 2 },
  { id: 'dbl', nom: 'Double', pl: 'Doubles', art: 'une double', n: 3, prix: 95000, pers: 2 },
  { id: 'dor', nom: 'Dortoir', pl: 'Dortoirs', art: 'un dortoir', n: 2, prix: 120000, pers: 6 },
  { id: 'cab', nom: 'Cabane', pl: 'Cabanes', art: 'une cabane', n: 2, prix: 140000, pers: 4 },
]
const T = Object.fromEntries(TYPES.map((t) => [t.id, t]))
const TOT = 9
/* [id, qui, type, arrivée, départ, pers., payé en %, canal, statut, photo, conversation] */
const RESAS = () => [
  ['nora', 'Nora Quispe', 'dbl', 16, 18, 2, 100, 'whatsapp', 'ok', 'women/65'],
  ['esteban', 'Esteban Luna', 'cab', 15, 18, 3, 100, 'instagram', 'ok', 'men/52'],
  ['julien', 'Julien Morel', 'sui', 17, 19, 2, 100, 'site', 'ok', 'men/32'],
  ['ramon', 'Ramón Díaz', 'dbl', 17, 19, 2, 100, 'whatsapp', 'ok', 'men/76', 'ramon'],
  ['trek', 'Club Trekking', 'dor', 17, 19, 6, 100, 'whatsapp', 'ok', ''],
  ['bk1', 'Booking', 'dbl', 18, 20, 2, 0, 'booking', 'bloc', ''],
  ['nico', 'Nicolás Romero', 'dbl', 18, 19, 2, 100, 'whatsapp', 'ok', 'men/11'],
  ['torres', 'Familia Torres', 'cab', 18, 21, 4, 30, 'whatsapp', 'ok', 'women/44', 'torres'],
  ['paula', 'Paula Ferreyra', 'sui', 18, 20, 2, 50, 'instagram', 'ok', 'women/68'],
  ['andes', 'Grupo Andes', 'dor', 18, 20, 6, 100, 'instagram', 'ok', ''],
  ['vale', 'Valentina Ríos', 'sui', 19, 21, 2, 100, 'messenger', 'ok', 'women/12', 'vale'],
  ['ab1', 'Airbnb', 'dbl', 19, 22, 2, 0, 'airbnb', 'bloc', ''],
  ['ibarra', 'Familia Ibarra', 'cab', 19, 21, 4, 100, 'whatsapp', 'ok', 'men/64'],
  ['carla', 'Carla Núñez', 'dbl', 20, 23, 2, 100, 'whatsapp', 'ok', 'women/33'],
  ['sofia', 'Sofía Herrera', 'dbl', 22, 24, 2, 0, 'whatsapp', 'att', 'women/26', 'sofia'],
  ['hugo', 'Hugo Paz', 'sui', 23, 27, 2, 50, 'site', 'ok', 'men/41'],
  ['mendez', 'Familia Méndez', 'cab', 23, 27, 4, 30, 'whatsapp', 'ok', 'women/57'],
  ['bk2', 'Booking', 'dbl', 24, 27, 2, 0, 'booking', 'bloc', ''],
  ['lautaro', 'Lautaro Gil', 'dor', 26, 29, 5, 100, 'instagram', 'ok', 'men/22'],
  ['agustin', 'Agustín Vega', 'cab', 27, 30, 4, 0, 'whatsapp', 'att', 'men/85', 'agustin'],
  ['graciela', 'Graciela Ponce', 'dbl', 28, 30, 2, 30, 'whatsapp', 'ok', 'women/79', 'graciela'],
  ['ana', 'Ana Molina', 'sui', 29, 33, 2, 50, 'whatsapp', 'ok', 'women/21'],
  ['ab2', 'Airbnb', 'dbl', 30, 33, 2, 0, 'airbnb', 'bloc', ''],
  ['soto', 'Familia Soto', 'cab', 30, 33, 4, 30, 'whatsapp', 'ok', 'men/36'],
  ['p1', 'Marcos Lima', 'dbl', 1, 4, 2, 100, 'whatsapp', 'ok', 'men/15'], ['p2', 'Clara Ruiz', 'sui', 2, 5, 2, 100, 'instagram', 'ok', 'women/90'],
  ['p3', 'Los Cóndores', 'dor', 4, 7, 6, 100, 'whatsapp', 'ok', ''], ['p4', 'Familia Rey', 'cab', 5, 8, 4, 100, 'whatsapp', 'ok', 'men/61'],
  ['p5', 'Emma Weber', 'dbl', 5, 8, 2, 100, 'site', 'ok', 'women/8'], ['p6', 'Pablo Sosa', 'dbl', 6, 9, 2, 100, 'whatsapp', 'ok', 'men/46'],
  ['p7', 'Inés y Tomás', 'sui', 7, 11, 2, 100, 'whatsapp', 'ok', 'women/3'], ['p8', 'Booking', 'dbl', 8, 12, 2, 0, 'booking', 'bloc', ''],
  ['p9', 'Escuela 24', 'dor', 10, 13, 6, 100, 'whatsapp', 'ok', ''], ['p10', 'Rocío Paz', 'dbl', 11, 14, 2, 100, 'messenger', 'ok', 'women/47'],
  ['p11', 'Familia Cruz', 'cab', 11, 14, 4, 100, 'whatsapp', 'ok', 'women/60'], ['p12', 'Leo Funes', 'sui', 12, 14, 2, 100, 'instagram', 'ok', 'men/5'],
].map(([id, name, type, a, b, pers, pct, ch, st, photo, conv]) => {
  const total = T[type].prix * (b - a)
  return { id, name, type, a, b, pers, total, paid: total * pct / 100, chan: ch, st, photo, conv }
})

/* ── Les conversations : espagnol pour le voyageur, français pour l'hôtelière ── */
const CONVS = () => [
  { id: 'martina', name: 'Martina López', photo: 'women/63', chan: 'whatsapp', h: '9:38', nb: 1, cat: 'act', why: 'Dernière double', whyLong: 'C’est la dernière double sur ces dates : Tino ne la promet jamais sans vous.',
    msgs: [{ t: '¡Hola! ¿Tienen lugar el 20 y 21 de diciembre? Somos 2 😊', fr: 'Bonjour ! Vous avez de la place les 20 et 21 décembre ? On est 2.', h: '9:38' }],
    want: 'Double · 20 → 22 déc. · 2 pers.',
    drafts: [{ t: '¡Hola Martina! Sí, nos queda una habitación doble para el 20 y 21: $ 190.000 las dos noches, con desayuno. ¿Te la reservo?', fr: 'Bonjour Martina ! Oui, il nous reste une double pour le 20 et le 21 : 190 000 $ les deux nuits, petit-déjeuner compris. Je vous la réserve ?' },
      { t: '¡Hola Martina! Nos queda una doble, y también una cabaña para 4 por $ 280.000. ¿Cuál te gusta más?', fr: 'Bonjour Martina ! Il nous reste une double, et aussi une cabane pour 4 à 280 000 $. Laquelle vous plaît le plus ?' }] },
  { id: 'ramon', name: 'Ramón Díaz', photo: 'men/76', chan: 'whatsapp', h: '9:31', nb: 2, cat: 'act', why: 'Client sur place', whyLong: 'Il est chez vous en ce moment : c’est à vous de lui répondre.', resa: 'ramon',
    msgs: [{ t: 'Buen día! Todo hermoso 😍', fr: 'Bonjour ! Tout est magnifique.', h: '9:30' }, { t: 'Una cosita: no sale agua caliente en la ducha', fr: 'Petite chose : il n’y a pas d’eau chaude dans la douche.', h: '9:31' }],
    drafts: [{ t: '¡Buen día Ramón! Mil disculpas, ahora mismo voy a verlo.', fr: 'Bonjour Ramón ! Mille excuses, je viens voir tout de suite.' }] },
  { id: 'graciela', name: 'Graciela Ponce', photo: 'women/79', chan: 'whatsapp', h: '8:54', nb: 1, cat: 'act', why: 'Demande délicate', whyLong: 'Santé et remboursement : Tino vous laisse décider et prépare deux réponses.', resa: 'graciela',
    msgs: [{ t: 'Hola Inés, me operan la semana que viene y no voy a poder viajar el 28. ¿Me devuelven la seña?', fr: 'Bonjour Inés, je me fais opérer la semaine prochaine et je ne pourrai pas venir le 28. Vous me rendez l’acompte ?', h: '8:54' }],
    drafts: [{ t: 'Graciela, lo primero es tu salud. Si querés, te guardo la seña y elegís otra fecha cuando estés bien, sin costo.', fr: 'Graciela, votre santé d’abord. Si vous voulez, je garde l’acompte et vous choisissez une autre date quand vous irez mieux, sans frais.' },
      { t: 'Graciela, lo primero es tu salud. Te devolvemos la seña completa, quedate tranquila. ¡Que salga todo bien!', fr: 'Graciela, votre santé d’abord. On vous rend tout l’acompte, soyez tranquille. Que tout se passe bien !' }] },
  { id: 'emily', name: 'Emily Carter', photo: 'women/17', chan: 'instagram', h: '9:40', nb: 0, cat: 'tino', busy: true, msgs: [{ t: 'Hi! Is breakfast included? And can we arrive late, around 10 pm?', fr: 'Bonjour ! Le petit-déjeuner est compris ? Et peut-on arriver tard, vers 22 h ?', h: '9:40' }] },
  { id: 'sofia', name: 'Sofía Herrera', photo: 'women/26', chan: 'whatsapp', h: '8:52', nb: 0, cat: 'pay', resa: 'sofia',
    msgs: [{ t: 'Perfecto, la doble del 22 al 24 entonces', fr: 'Parfait, la double du 22 au 24 alors.', h: '8:50' }, { me: 1, by: 'Tino', t: '¡Genial, Sofía! Te dejo el link de pago. Apenas se acredita, queda confirmada.', fr: 'Super, Sofía ! Voici le lien de paiement. Dès qu’il est reçu, c’est confirmé.', h: '8:52', pay: 190000 }] },
  { id: 'agustin', name: 'Agustín Vega', photo: 'men/85', chan: 'whatsapp', h: '8:20', nb: 0, cat: 'pay', resa: 'agustin',
    msgs: [{ me: 1, by: 'Tino', t: 'Acá va el link para la cabaña del 27 al 30 🙌', fr: 'Voici le lien pour la cabane du 27 au 30.', h: '8:11', pay: 420000 }, { t: 'Dale, lo pago a la tarde', fr: 'D’accord, je paie cet après-midi.', h: '8:20' }] },
  { id: 'torres', name: 'Familia Torres', photo: 'women/44', chan: 'whatsapp', h: '8:05', nb: 0, cat: 'tino', resa: 'torres',
    msgs: [{ t: 'Llegamos tipo 15 h, en auto desde Salta', fr: 'On arrive vers 15 h, en voiture depuis Salta.', h: '8:03' }, { me: 1, by: 'Tino', t: '¡Buenísimo! La cabaña está lista desde las 14 h. El estacionamiento es gratis.', fr: 'Super ! La cabane est prête dès 14 h. Le parking est gratuit.', h: '8:05' }] },
  { id: 'lucas', name: 'Lucas Benítez', photo: 'men/3', chan: 'instagram', h: '7:47', nb: 0, cat: 'tino',
    msgs: [{ t: 'Hola! Aceptan perros?', fr: 'Bonjour ! Vous acceptez les chiens ?', h: '7:46' }, { me: 1, by: 'Tino', t: '¡Hola Lucas! Sí, son bienvenidos 🐶 ¿Para qué fechas estás buscando?', fr: 'Bonjour Lucas ! Oui, ils sont les bienvenus. Pour quelles dates cherchez-vous ?', h: '7:47' }] },
  { id: 'vale', name: 'Valentina Ríos', photo: 'women/12', chan: 'messenger', h: 'Hier', nb: 0, cat: 'tino', resa: 'vale',
    msgs: [{ t: 'Listo, ya pagué 🙌', fr: 'C’est bon, j’ai payé.', h: '19:02' }, { sys: 'Paiement reçu, réservation confirmée' }, { me: 1, by: 'Tino', t: '¡Recibido, Valentina! Te esperamos el sábado desde las 14 h.', fr: 'Bien reçu, Valentina ! On vous attend samedi dès 14 h.', h: '19:03' }, { t: 'Gracias! Nos vemos el sábado', fr: 'Merci ! On se voit samedi.', h: '19:05' }] },
  { id: 'mama', name: 'Mamá', photo: 'women/85', chan: 'whatsapp', h: 'Hier', nb: 0, cat: 'perso', msgs: [{ t: '¿Vienen el domingo a almorzar? Hago empanadas 🥟', fr: 'Vous venez déjeuner dimanche ? Je fais des empanadas.', h: '20:14' }, { me: 1, by: 'Inés', t: '¡Sí ma! Llevamos el postre ❤️', fr: 'Oui maman ! On apporte le dessert.', h: '20:20' }] },
  { id: 'jose', name: 'Don José verduras', photo: '', chan: 'whatsapp', h: 'Hier', nb: 0, cat: 'perso', msgs: [{ t: 'Mañana le dejo el cajón a las 8', fr: 'Demain je vous dépose la caisse à 8 h.', h: '18:32' }] },
]
const EQUIPE = () => [
  { id: 'ines', name: 'Inés', role: 'Propriétaire', photo: 'women/32', acc: [1, 1, 1, 1, 1, 1], actif: 1 },
  { id: 'mateo', name: 'Mateo', role: 'Réception', photo: 'men/29', acc: [1, 1, 1, 1, 0, 0], actif: 1 },
  { id: 'rosa', name: 'Rosa', role: 'Ménage', photo: 'women/50', acc: [0, 0, 1, 0, 0, 0], actif: 0 },
]
const ACCES = [['chat', 'Répondre aux voyageurs'], ['calendar', 'Gérer les réservations'], ['arrivee', 'Arrivées et départs'], ['card', 'Voir les paiements'], ['bed', 'Chambres et prix'], ['sparkles', 'Régler Tino']]
const ROLES = { 'Réception': [1, 1, 1, 1, 0, 0], 'Ménage': [0, 0, 1, 0, 0, 0], 'Bras droit': [1, 1, 1, 1, 1, 1] }
const MODES = () => [['Infos pratiques', 'Petit-déjeuner, parking, animaux, horaires', 1], ['Prix et disponibilités', 'Il lit votre calendrier', 1], ['Liens de paiement', 'Mercado Pago, la chambre est retenue', 0], ['Relances', 'À ceux qui n’ont pas réservé', 1],
  ['Dernière chambre', 'Toujours vous : impossible de se tromper', -1], ['Réclamations, santé, remboursements', 'Toujours vous', -1]]

/* ── L'état ── */
let S
const neuf = () => ({ pile: [{ s: 'home' }], sheet: null, toast: null, convs: CONVS(), resas: RESAS(), equipe: EQUIPE(), modes: MODES(), alt: {}, tr: true, filtre: 'tout', jour: AUJ, ob: 0, num: '388 555 0142', actif: true, fait: 0, plus: [],
  ask: [{ t: 'Bonjour Inés ! Ce matin, je me suis occupé de 5 voyageurs. 3 autres vous attendent.', card: 'act' }, { t: 'Et voici votre journée.', card: 'jour' }],
  log: [['9:40', 'Répond à Emily', 'Petit-déjeuner et arrivée tardive', 'emily'], ['8:52', 'Lien envoyé à Sofía', '190\u202f000\u00a0$ · double retenue', 'sofia'], ['8:20', 'Attend le paiement d’Agustín', '420\u202f000\u00a0$ · cabane retenue', 'agustin'], ['8:05', 'A répondu aux Torres', 'Heure d’arrivée et parking', 'torres'], ['7:47', 'A répondu à Lucas', 'Les chiens sont acceptés', 'lucas']] })
S = neuf()
const cur = () => S.pile[S.pile.length - 1]
const conv = (id) => S.convs.find((c) => c.id === id)
const resa = (id) => S.resas.find((r) => r.id === id)
const act = () => S.convs.filter((c) => c.cat === 'act')
const last = (c) => [...c.msgs].reverse().find((m) => !m.sys)
const draft = (c) => c.drafts && c.drafts.length ? c.drafts[(S.alt[c.id] || 0) % c.drafts.length] : null
const occ = (d, t) => S.resas.filter((r) => r.a <= d && d < r.b && (!t || r.type === t) && r.st !== 'ann')
const libre = (a, b, t) => { let m = 9; for (let d = a; d < b; d++) m = Math.min(m, T[t].n - occ(d, t).length); return m }
const arr = (d) => S.resas.filter((r) => r.a === d && r.st !== 'bloc' && r.st !== 'ann')
const dep = (d) => S.resas.filter((r) => r.b === d && r.st !== 'bloc' && r.st !== 'ann')
const du = () => S.resas.filter((r) => r.st !== 'bloc' && r.a <= AUJ && r.b > AUJ && r.paid < r.total)
const enc = () => S.resas.reduce((n, r) => n + r.paid, 0)
const reste = (d) => TYPES.map((t) => [t, t.n - occ(d, t.id).length]).filter((x) => x[1] > 0)
const phraseReste = (d) => { const r = reste(d); if (!r.length) return 'Tout est complet.'; return 'Il reste ' + r.map(([t, n]) => n === 1 ? t.art : `${n} ${t.pl.toLowerCase()}`).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.' }
const ST = { ok: ['Confirmée', 'ok', 'check'], att: ['En attente', 'att', 'clock'], bloc: ['Bloquée', 'blo', 'lock'], ann: ['Annulée', 'ann', 'x'] }
const pill = (r) => `<span class="pill ${ST[r.st][1]}">${ic(ST[r.st][2], 13, 2.6)}${ST[r.st][0]}</span>`
const sous = (r) => `${T[r.type].nom} · ${dd(r.a)} → ${dd(r.b)}`

/* ── Naviguer : la page glisse, on sait toujours d'où l'on vient ── */
function peindre() {
  const pos = {}; el.querySelectorAll('[data-sc]').forEach((n) => pos[n.dataset.sc] = [n.scrollTop, n.scrollLeft])
  const c = cur(), cle = c.s + (c.a || '')
  el.className = `v${V} s-${c.s}`
  el.innerHTML = ecran(c) + (S.sheet ? `<div class="voile" data-a="fermer"></div><section class="sheet" role="dialog"><i class="poignee"></i>${feuille(S.sheet)}</section>` : '') + (S.toast ? `<div class="toast">${S.toast}</div>` : '')
  el.querySelectorAll('textarea').forEach((z) => { if (z.value) { z.style.height = 'auto'; z.style.height = Math.min(z.scrollHeight, 190) + 'px' } })
  el.querySelectorAll('[data-sc]').forEach((n) => { const p = pos[n.dataset.sc]; if (n.dataset.bas !== undefined && !(p && peindre.cle === cle && p[0] < n.dataset.bas)) n.scrollTop = 1e6; else if (p) { n.scrollTop = p[0]; n.scrollLeft = p[1] } })
  const j = el.querySelector('.jours .on'); if (j && !pos.jours) j.parentNode.scrollLeft = j.offsetLeft - 20
  peindre.cle = cle
  if (APP.apres) APP.apres(c)
  if (c.s === 'chat') conv(c.a).msgs.forEach((m) => delete m.neuf)
}
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
function bouge(dir, f) {
  if (!document.startViewTransition || calme || document.hidden) { f(); peindre(); return }
  document.documentElement.dataset.dir = dir
  document.startViewTransition(() => { f(); peindre() }).finished.catch(() => {})
}
const TABS = () => APP.tabs.map((t) => t[0])
const go = (s, a) => { const top = TABS().includes(s) && !a; const de = TABS().indexOf(cur().s), vers = TABS().indexOf(s); bouge(top ? (vers >= de ? 'fondu' : 'fondu') : 'avant', () => { S.sheet = null; if (top) S.pile = [{ s }]; else S.pile.push({ s, a }) }) }
const back = () => bouge('arriere', () => { S.sheet = null; if (S.pile.length > 1) S.pile.pop(); else S.pile = [{ s: 'home' }] })
const ouvrir = (k, a) => bouge('feuille', () => { S.sheet = { k, a } })
const maj = (dir = 'fondu') => bouge(dir, () => {})
const doux = () => { const f = document.activeElement; if (S.drag || (f && f.matches('textarea,input') && f.value)) return; peindre() }
let tt; function dire(t) { S.toast = t; peindre(); clearTimeout(tt); tt = setTimeout(() => { S.toast = null; const n = el.querySelector('.toast'); if (n) n.remove() }, 2800) }
const coche = (t) => `${ic('check', 18, 3)}<span>${t}</span>`

/* ── Ce que font les boutons ── */
function repond(c, t, fr, ms, puis) {
  setTimeout(() => { c.tape = true; doux(); setTimeout(() => { c.tape = false; if (t) c.msgs.push({ t, fr, h: '9:42', neuf: 1 }); c.h = '9:42'; if (puis) puis(); doux() }, 1500) }, ms)
}
function envoyer(id, texte) {
  const c = conv(id), d = draft(c), auto = !texte || (d && texte.trim() === d.t)
  const m = auto ? { ...d } : { t: texte }
  if (!m.t) return
  c.msgs.push({ me: 1, by: 'Inés', t: m.t, fr: m.fr, h: '9:42', pay: d && d.pay, neuf: 1 })
  c.h = '9:42'; c.nb = 0; S.fait++
  const suite = c.etape || 0
  c.drafts = null; delete S.alt[id]; if (S.edit === id) S.edit = null
  if (id === 'martina' && suite === 0) {
    c.cat = 'tino'; c.etape = 1
    repond(c, '¡Dale, reservala! 🙌', 'D’accord, réservez-la !', 700, () => {
      c.cat = 'act'; c.nb = 1; c.why = 'Elle a dit oui'; c.whyLong = 'La double sera retenue 2 h, le temps du paiement. Elle n’est confirmée qu’une fois payée.'
      c.drafts = [{ t: '¡Genial! Te dejo el link de pago. Apenas se acredita, la habitación queda confirmada.', fr: 'Super ! Voici le lien de paiement. Dès qu’il est reçu, la chambre est confirmée.', pay: 190000 }]
    })
  } else if (id === 'martina' && suite === 1) {
    c.etape = 2; c.cat = 'pay'
    S.resas.push({ id: 'martina', name: c.name, type: 'dbl', a: 20, b: 22, pers: 2, total: 190000, paid: 0, chan: 'whatsapp', st: 'att', photo: c.photo, conv: 'martina', neuf: 1 }); c.resa = 'martina'
    repond(c, 'Listo, ya pagué ✅', 'C’est bon, j’ai payé.', 2200, () => {
      const r = resa('martina'); r.st = 'ok'; r.paid = r.total; c.cat = 'tino'
      c.msgs.push({ sys: 'Paiement reçu, réservation confirmée', neuf: 1 }, { me: 1, by: 'Tino', t: '¡Recibido, Martina! Te esperamos el domingo 20 desde las 14 h.', fr: 'Bien reçu, Martina ! On vous attend dimanche 20 dès 14 h.', h: '9:42', neuf: 1 })
      S.log.unshift(['9:42', 'Martina a payé', `${fmt(r.total)} · double confirmée`, 'martina']); S.plus.push('martina')
      dire(coche('Martina a payé. C’est confirmé.'))
    })
  } else {
    c.cat = 'tino'
    if (id === 'ramon') repond(c, '¡Gracias, un genio! 🙏', 'Merci, vous êtes au top !', 900)
    if (id === 'graciela') repond(c, 'Muchísimas gracias Inés, qué alivio ❤️', 'Merci infiniment Inés, quel soulagement.', 900)
  }
}
function demander(t) {
  S.ask.push({ me: 1, t }); const l = t.toLowerCase(); let r
  if (/arriv/.test(l)) r = { t: `${arr(AUJ).length} arrivées aujourd’hui, dès 14 h.`, card: 'arr' }
  else if (/samedi|place|libre|dispo/.test(l)) r = { t: `Samedi 19 : ${occ(19).length} chambres sur ${TOT} sont prises. ${phraseReste(19)}` }
  else if (/pay|doit|encaiss/.test(l)) r = { t: 'Voici ce qu’il reste à encaisser chez les clients de ce soir.', card: 'du' }
  else if (/carla|prolong/.test(l)) r = resa('carla').b === 24 ? { t: 'C’est déjà fait : Carla part le 24.' } : { t: 'Carla Núñez reste une nuit de plus ? La double est libre le 23.', card: 'carla' }
  else if (/attend|valid/.test(l)) r = { t: act().length ? 'Ils attendent votre réponse.' : 'Personne ne vous attend.', card: act().length ? 'act' : null }
  else r = { t: 'Dans cette maquette, je ne sais répondre qu’aux questions proposées juste en dessous.' }
  peindre(); S.pense = true; setTimeout(() => { S.pense = false; S.ask.push(r); doux() }, 1000); peindre()
}
const A = {
  go: (x) => { const [s, a] = x.split(':'); go(s, a) }, back, fermer: () => bouge('feuille', () => { S.sheet = null }),
  sheet: (x) => { const [k, a] = x.split(':'); ouvrir(k, a) },
  send: (id) => { const z = el.querySelector('textarea'); const v = z && z.value; if (z) z.blur(); envoyer(id, v || undefined); if (cur().s === 'chat') peindre(); else maj('fondu') },
  alt: (id) => { S.alt[id] = (S.alt[id] || 0) + 1; peindre() },
  edit: (id) => { S.edit = id; S.sheet = null; if (cur().s !== 'chat') { go('chat', id); return } peindre(); const z = el.querySelector('textarea'); if (z) { z.focus(); z.setSelectionRange(1e4, 1e4) } },
  main: (id) => { const c = conv(id); c.main = !c.main; dire(c.main ? 'Vous avez la main. Tino ne répond plus ici.' : 'Tino reprend la conversation.') },
  tr: () => { S.tr = !S.tr; peindre() },
  filtre: (f) => { S.filtre = f; peindre() },
  jour: (d) => bouge('fondu', () => { S.jour = +d }),
  ask: (t) => { if (cur().s !== 'ask') { bouge('avant', () => { S.sheet = null; S.pile.push({ s: 'ask' }) }) } setTimeout(() => demander(t), 350) },
  dicter: () => { const z = el.querySelector('#q'); if (z && z.value.trim()) { const t = z.value.trim(); z.value = ''; z.blur(); A.ask(t) } else ouvrir('vocal') },
  vocalfin: () => { bouge('feuille', () => { S.sheet = null }); setTimeout(() => A.ask('Prolonge Carla d’une nuit'), 420) },
  carla: () => { const r = resa('carla'); if (r.b === 23) { r.b = 24; r.total += T.dbl.prix; S.ask.push({ t: `C’est fait. Carla part le jeudi 24, il reste ${fmt(T.dbl.prix)} à encaisser. Je la préviens sur WhatsApp.` }); S.log.unshift(['9:42', 'Séjour de Carla prolongé', 'Double · jusqu’au 24 déc.', '']) } peindre() },
  encaisse: (x) => { const [id, how] = x.split(':'), r = resa(id); if (how === 'esp') { r.paid = r.total; bouge('feuille', () => { S.sheet = null }); setTimeout(() => dire(coche(`Encaissé. ${esc(r.name)} a tout réglé.`)), 380); S.fait++ } else { bouge('feuille', () => { S.sheet = null }); setTimeout(() => dire(coche('Lien Mercado Pago envoyé. On attend le paiement.')), 380) } },
  checkin: (id) => { resa(id).in = !resa(id).in; dire(resa(id).in ? coche('Arrivée notée.') : 'Arrivée annulée.') },
  mode: (i) => { const m = S.modes[+i]; if (m[2] < 0) { dire(`${ic('lock', 17)}<span>Celle-ci reste toujours à vous.</span>`); return } m[2] = m[2] ? 0 : 1; peindre() },
  actif: () => { S.actif = !S.actif; dire(S.actif ? 'Tino répond à nouveau.' : 'Tino est en pause. Vous répondez à tout.') },
  acces: (x) => { const [id, i] = x.split(':'), m = S.equipe.find((e) => e.id === id); if (id === 'ines') return; m.acc[+i] = m.acc[+i] ? 0 : 1; m.role = (Object.entries(ROLES).find(([, v]) => v.join() === m.acc.join()) || ['Sur mesure'])[0]; peindre() },
  role: (x) => { const [id, r] = x.split(':'), m = S.equipe.find((e) => e.id === id); m.role = r; m.acc = [...ROLES[r]]; peindre() },
  prix: (x) => { const [id, v] = x.split(':'); T[id].prix = Math.max(5000, T[id].prix + +v); peindre() },
  creer: (x) => { const [t, a, b] = x.split(':'); if (libre(+a, +b, t) < 1) return; S.resas.push({ id: 'n' + Date.now(), name: 'Nouveau client', type: t, a: +a, b: +b, pers: T[t].pers, total: T[t].prix * (b - a), paid: 0, chan: 'whatsapp', st: 'att', photo: '' }); bouge('feuille', () => { S.sheet = null }); setTimeout(() => dire(coche(`${T[t].nom} retenue. Elle sera confirmée au paiement.`)), 380) },
  ob: (d) => bouge(+d < 0 ? 'arriere' : 'avant', () => { S.ob = Math.max(0, S.ob + +d); S.lu = 0 }),
  touche: (k) => { S.num = k === 'x' ? S.num.replace(/\s?\d$/, '') : S.num.replace(/\D/g, '').length < 10 ? (S.num.replace(/\D/g, '') + k).replace(/^(\d{3})(\d{0,3})(\d*)$/, (_, a, b, c) => [a, b, c].filter(Boolean).join(' ')) : S.num; peindre() },
  choix: (i) => { S.ch = { ...S.ch, [S.ob]: +i }; peindre() },
  fin: () => { bouge('fondu', () => { const s = neuf(); s.pile = [{ s: 'home' }]; S = s }) },
  rien: () => dire('Pas dessiné dans cette maquette.'),
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [f, ...x] = b.dataset.a.split(' '); if (A[f]) { e.preventDefault(); A[f](x.join(' ')) } })
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'q') { e.preventDefault(); A.dicter() } if (e.key === 'Enter' && e.target.matches && e.target.matches('[role=button]')) e.target.click() })
document.addEventListener('input', (e) => { if (e.target.matches('textarea')) hauteur(e.target); if (e.target.id === 'q') { const b = el.querySelector('.qb'); if (b) b.innerHTML = ic(e.target.value.trim() ? 'send' : 'mic', 20) } })
const hauteur = (z) => { z.style.height = 'auto'; z.style.height = Math.min(z.scrollHeight, 190) + 'px'; const f = el.querySelector('.fil'); if (f) f.scrollTop = 1e6 }
/* La page qui montre les quatre téléphones commande les écrans par message. */
addEventListener('message', (e) => { const m = e.data; if (!m || !m.roomz) return; const [s, a] = m.roomz.split(':'); if (s === 'neuf') { S = neuf(); peindre(); return } S.sheet = null; if (s === 'ob') { S.ob = +(a || 0); S.pile = [{ s: 'home' }, { s: 'ob' }] } else S.pile = TABS().includes(s) && !a ? [{ s }] : [{ s: 'home' }, { s, a }]; maj('fondu') })
/* Tino travaille pendant qu'on regarde. */
setTimeout(() => { const c = conv('emily'); if (!c || !c.busy) return; c.busy = false; c.msgs.push({ me: 1, by: 'Tino', t: 'Hi Emily! Yes, breakfast is included, and arriving at 10 pm is no problem. Which dates do you have in mind?', fr: 'Bonjour Emily ! Oui, le petit-déjeuner est compris, et arriver à 22 h ne pose aucun problème. Quelles dates avez-vous en tête ?', h: '9:41', neuf: 1 }); c.h = '9:41'; S.log[0] = ['9:41', 'A répondu à Emily', 'Petit-déjeuner et arrivée tardive', 'emily']; doux() }, 9000)
