/* La fiche client (Adrien, 27/12) : une seule page par client, ouverte de partout. Elle a deux côtés :
   à gauche sa conversation, dans son application, à droite tout ce qu'on sait de lui et l'encaissement (sens voulu par Adrien : d'une conversation, on glisse vers la fiche). On passe de l'un à l'autre du doigt. */
const COTES = ['chat', 'client']
const MES = ['diciembre', 'enero', 'febrero', 'marzo', 'abril']
/* Ce qu'il a dit dans ses messages et qui sert à l'accueil */
const SAVOIR = {
  torres: [['clock', 'Arrive vers 15 h', 'En voiture, depuis Salta'], ['users', 'Vient avec ses enfants', 'A demandé le parking']],
  emily: [['clock', 'Arriverait tard, vers 22 h', 'A demandé le petit-déjeuner'], ['langue', 'Parle anglais', 'Tino lui répond en anglais']],
  lucas: [['info', 'Voyage avec son chien', 'N’a pas encore donné ses dates']],
  ramon: [['alert', 'Pas d’eau chaude', 'Signalé ce matin à 9:31']],
  graciela: [['alert', 'Ne peut plus venir le 28', 'Demande si on rend l’acompte']],
  agustin: [['card', 'A dit qu’il payait', 'Ce matin à 9:24']],
}

/* ── Qui est-ce ? ── */
/** Une réservation sans fil dans Discussions a quand même sa conversation : celle où elle a été confirmée. */
const motOption = (r) => { const p = chs(r).length > 1, f = r.opt === AUJ; return { t: `Te guardo ${p ? 'las habitaciones' : 'la habitación'} hasta ${f ? 'esta noche' : `el ${numero(r.opt)} de ${MES[moisDe(r.opt)]}`}, sin pagar nada. Avisame si confirmás 🙌`, fr: `Je vous garde ${p ? 'les chambres' : 'la chambre'} jusqu’${f ? 'à ce soir' : `au ${dd(r.opt)}`}, sans rien payer. Dites-moi si vous confirmez.` } }
function filDe(id) {
  if (typeof id !== 'string' || !id.startsWith('f-')) return
  const r = resa(id.slice(2)); if (!r || r.st === 'bloc') return
  if (S.fils[id]) return S.fils[id]
  const LIEUX = { sui: ['una suite', 'une suite', 'suites', 'suites'], dbl: ['una doble', 'une double', 'dobles', 'doubles'], dor: ['un dormitorio', 'un dortoir', 'dormitorios', 'dortoirs'], cab: ['una cabaña', 'une cabane', 'cabañas', 'cabanes'] }
  const lieu = [[0, ' y '], [1, ' et ']].map(([i, et]) => parType(chs(r)).map(([t, n]) => n > 1 ? `${n} ${LIEUX[t.id][i + 2]}` : LIEUX[t.id][i]).join(', ').replace(/, ([^,]*)$/, et + '$1'))
  const es = `${numero(r.a)} al ${numero(r.b)} de ${MES[moisDe(r.b)]}`, fr = `du ${dd(r.a)} au ${dd(r.b)}`, neuve = /^n\d/.test(r.id)
  const msgs = [{ t: `¡Hola! Quiero reservar ${lieu[0]} del ${es}. Somos ${r.pers}.`, fr: `Bonjour ! Je veux réserver ${lieu[1]} ${fr}. Nous sommes ${r.pers}.`, h: neuve ? '9:42' : '18:20' }]
  const tout = acompte(r) >= r.total
  msgs.push(r.opt && r.st === 'att' ? { me: 1, by: 'Tino', ...motOption(r), h: '9:42' } : r.st === 'att' ? { me: 1, by: 'Tino', t: `¡Genial! Te dejo el link ${tout ? 'de pago' : 'de la seña'}. Apenas se acredita, queda confirmada.`, fr: `Super ! Voici le lien ${tout ? 'de paiement' : 'de l’acompte'}. Dès qu’il est reçu, c’est confirmé.`, h: neuve ? '9:42' : '18:21', pay: acompte(r) }
    : { me: 1, by: 'Tino', t: `¡Listo! Tu reserva está confirmada. Te esperamos el ${numero(r.a)} desde las 14 h.`, fr: `C’est fait ! Votre réservation est confirmée. On vous attend le ${dd(r.a)} dès 14 h.`, h: '18:24' })
  if (!neuve) msgs.push(...demandes(r.id))
  return S.fils[id] = { id, name: r.name, photo: r.photo, chan: ['instagram', 'messenger'].includes(r.chan) ? r.chan : 'whatsapp', h: neuve ? '9:42' : 'Hier', nb: 0, cat: r.st === 'att' && !r.opt ? 'pay' : 'tino', resa: r.id, tel: r.tel, msgs }
}
const convDe = (r) => !r || r.st === 'bloc' ? undefined : r.conv ? conv(r.conv) : S.convs.find((c) => c.resa === r.id) || conv('f-' + r.id)
/** Dès qu'on lui écrit ou qu'on le range, il entre dans Discussions. */
const adopte = (c) => { if (S.convs.includes(c)) return; S.convs.unshift(c); const r = resa(c.id.slice(2)); if (r) r.conv = c.id }
const resasDe = (c) => S.resas.filter((r) => r.st !== 'bloc' && (r.conv === c.id || r.id === c.resa))
const principale = (c) => { const l = resasDe(c), p = l.find((r) => r.id === c.resa); return p && p.st !== 'ann' ? p : l.find((r) => r.st !== 'ann') || p }
/** Le client de cet écran : sa réservation et sa conversation, quel que soit l'endroit d'où l'on vient. */
const quiEst = (e) => { const r0 = resa(e.r) || (e.s === 'client' && resa(e.a)) || null, c = r0 ? convDe(r0) : conv(e.a); return { c, r: r0 || (c && principale(c)) || null } }
const deuxCotes = (e) => { if (!COTES.includes(e.s) || entree()) return null; const q = quiEst(e); return q.c && (q.r || q.c.cat !== 'perso') ? q : null }
const cleEcran = (e) => { if (e.s === 'ask' && tinoLa()) return 'tino'; const q = deuxCotes(e); return q ? 'duo' + q.c.id : e.s + (e.a || '') }

/* ── La fiche ── */
const ou = (r) => r.st === 'ann' ? '' : r.b < AUJ ? `Parti le ${dd(r.b)}` : r.b === AUJ ? 'Part aujourd’hui' : r.a < AUJ || r.in ? 'Sur place' : r.a === AUJ ? 'Arrive aujourd’hui' : r.a === AUJ + 1 ? 'Arrive demain' : `Arrive dans ${r.a - AUJ} jours`
const joindre = (c) => c.tel ? c.tel : c.name[0] === '+' ? 'WhatsApp' : c.chan === 'whatsapp' ? `+54 9 388 555-0${100 + [...c.name].reduce((n, l) => (n * 7 + l.charCodeAt(0)) % 97, 3)}` : c.chan === 'instagram' ? '@' + (c.pseudo || sansAccent(c.name).replace(/[^a-z]+/g, '.')) : 'Messenger'
const extrasDe = (c) => S.extras.filter((x) => x.st !== 'neuf' && x.conv === c.id)
const prenom = (c) => esc(/^(\+|Familia|Grupo|Club|Los|Escuela)/.test(c.name) ? c.name : c.name.split(' ')[0])
const versFil = (c) => { const m = last(c); return carte(li({ av: `<span class="pic nu">${chan(c.chan, 40)}</span>`, t: c.cat === 'act' ? `<span class="ambre">${c.why}</span>` : CHAN[c.chan][0], s: `${m.me ? 'Vous : ' : ''}${esc(m.fr || m.t)}`, ds: c.h, a: `go chat:${c.id}` })) }
function fiche({ r, c }) {
  const l = SAVOIR[c.id] || [], x = extrasDe(c), autres = resasDe(c).filter((y) => y !== r), actif = r && r.st !== 'ann'
  const libre = btn('Encaisser un montant', `libre tap:${r ? r.id : c.id}`, '', 'card')
  return `${haut('', '<span class="i44"></span>')}<main class="ecran fiche-c" data-sc="p">
    <div class="centre">${ava(c, 88, false)}<h2 class="f2 mt12">${esc(c.name)}</h2><p class="doux">${esc(joindre(c))}</p><p class="mt8 etats">${r ? `${etat(r)}${ou(r) ? `<span class="doux">${ou(r)}</span>` : ''}` : `<span class="doux">${statut(c) || 'Pas de réservation'}</span>`}</p></div>
    ${actif ? ficheActions(r) + (reste(r) ? '' : `<div class="pile-b mt8">${libre}</div>`) : `<div class="pile-b mt16">${btn(`Réserver pour ${prenom(c)}`, `reserver ${c.id}`, 'pri', 'calendar')}${libre}</div>`}
    <div class="mt24 vers-l">${versFil(c)}</div>
    ${r ? `<div class="mt12">${ficheDetail(r)}</div>` : ''}
    ${l.length || c.want && !r ? sec('À savoir', carte(c.want && !r ? li({ i: 'bed', t: 'Ce qu’il cherche', s: c.want }) : '', l.map(([i, t, s]) => li({ i, t, s })))) : ''}
    ${r ? ficheCompte(r) : ''}${x.length ? sec('Hors réservation', carte(x.map(liExtra))) : ''}
    ${autres.length ? sec('Ses autres séjours', carte(autres.map((y) => li({ i: 'calendar', t: sejour(y), s: motEtat(y), a: `go client:${y.id}` })))) : ''}
    ${actif ? ficheReste(r) : ''}
    ${sec('Conversation', carte(li({ i: 'hand', t: 'Vous répondez', s: c.main ? 'Tino se tait avec ce client' : 'Éteint : Tino lui répond', a: `main ${c.id}`, on: !!c.main }), li({ i: 'archive', t: 'Ranger la conversation', a: `sheet ranger:${c.id}` }), actif ? li({ i: 'plus', t: 'Nouvelle réservation', a: `reserver ${c.id}` }) : ''))}</main>`
}
/** Une chambre bloquée par Booking, ou fermée par vous : personne derrière, donc pas de conversation. */
const ficheBloc = (r) => page('Réservation', `${(APP.ficheTete || ficheTete)(r)}${ficheActions(r)}<div class="mt24">${ficheDetail(r)}</div>${ficheReste(r)}`)
const ecranClient = () => {
  const e = cur(), q = deuxCotes(e); if (!q) { const { r } = quiEst(e); return e.s === 'client' && r ? ficheBloc(r) : FIL(e.a) }
  const k = COTES.indexOf(e.s), cote = (i, x) => `<section class="cote" ${i === k ? '' : 'inert'}>${x}</section>`
  return `<div class="duo-c">${cote(0, FIL(q.c.id))}${cote(1, fiche(q))}</div>${reperes('Fiche', `go client:${q.r ? q.r.id : q.c.id}`, `go chat:${q.c.id}`, k, q.c.nb)}${barreSerie()}`
}
COMMUN.client = COMMUN.chat = ecranClient

/* ── Où l'on est (Adrien, 27/12) : en haut à droite, un repère qui ne bouge pas quand les pages glissent ; sa pastille suit le doigt.
   Le même chez un client et chez Tino, dans l'ordre des pages : la conversation à gauche, la fiche à droite. ── */
const reperes = (nom, fiche, conv, k, nb) => `<div class="reperes" role="group" aria-label="Où vous êtes"><i class="pouce"></i><button class="${k ? '' : 'on'}" data-a="${conv}" aria-pressed="${!k}" aria-label="Conversation">${ic('bulle', 20, 2.1)}${nb && k ? `<em>${nb}</em>` : ''}</button><button class="${k ? 'on' : ''}" data-a="${fiche}" aria-pressed="${!!k}">${nom}</button></div>`
const marqueReperes = (k) => el.querySelectorAll('.reperes button').forEach((b, i) => { const on = i === k; if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) } })

/* ── Le glissement, chez un client comme chez Tino. Rien ne doit coûter pendant le geste (l'iPhone d'Adrien saccadait) :
   le téléphone fait défiler, la pastille et la barre du bas sont liées au défilement par la feuille de style (`.suit`, scroll-timeline) ;
   classes, couleur de la barre d'état, clavier et Tino en 3D attendent que la page soit posée. ── */
const LIE = CSS.supports('animation-timeline: --duo') && CSS.supports('timeline-scope: --duo')
let poseDuo = null
function brancher(t, k0, passe) {
  const n = el.querySelector(':scope>.nav.suit'), r = el.querySelector('.reperes .pouce'), w = () => t.clientWidth || 1, cote = () => borne(Math.round(t.scrollLeft / w()), 0, 1); let tm = 0, l = [], kv = k0
  const lieux = (p) => [r && [r, `translate3d(${p * r.offsetWidth}px,0,0)`], n && [n, `translate3d(${(1 - p) * w()}px,0,0)`]].filter(Boolean)
  const suit = () => { if (!LIE) lieux(t.scrollLeft / w()).forEach(([x, v]) => { x.style.transform = v }) }
  const inertes = (k) => { [...t.children].forEach((c, i) => { c.inert = i !== k }); if (n) n.inert = !k }
  const pose = () => { clearTimeout(tm); poseDuo = null; if (!t.isConnected) return; l.splice(0).forEach((a) => a.cancel()); t.style.scrollSnapType = ''; const k = cote(); marqueReperes(kv = k); passe(k); inertes(k); el.classList.remove('glisse') }
  const attend = () => { clearTimeout(tm); tm = setTimeout(() => { const f = t.scrollLeft / w(); if (t.isConnected && !l.length && Math.abs(f - Math.round(f)) > .02) attend(); else if (!l.length) pose() }, 120) }
  const part = () => { if (!poseDuo) { poseDuo = pose; el.classList.add('glisse') } }
  t.style.scrollSnapType = 'none'; t.scrollLeft = k0 * w(); t.style.scrollSnapType = ''; suit(); inertes(k0)
  t.onscroll = () => { if (!t.isConnected || l.length) return; const k = cote(); suit(); if (!poseDuo && k === kv && Math.abs(t.scrollLeft - k * w()) < 1) return; part(); if (k !== kv) marqueReperes(kv = k); attend() }
  t.onscrollend = () => { if (poseDuo && !l.length) { const f = t.scrollLeft / w(); if (Math.abs(f - Math.round(f)) < .02) pose() } }
  t.addEventListener('pointerdown', () => { if (l.length) pose() })
  /* Toucher : on est tout de suite à l'arrivée, et ce sont les images qui glissent, sans passer par le défilement */
  t.vers = (k) => {
    if (l.length) pose(); const p = t.scrollLeft / w(); if (Math.abs(p - k) < .01) return
    if (calme || Q.has('fixe') || !t.animate) { t.scrollLeft = k * w(); suit(); pose(); return }
    part(); const avant = lieux(p), apres = lieux(k), o = { duration: 340, easing: 'cubic-bezier(.3,.8,.2,1)' }, d = (k - p) * w()
    t.style.scrollSnapType = 'none'; t.scrollLeft = k * w(); suit(); marqueReperes(kv = k)
    l = [...[...t.children].map((c) => c.animate([{ transform: `translate3d(${d}px,0,0)` }, { transform: 'translate3d(0,0,0)' }], o)), ...avant.map(([x, v], i) => x.animate([{ transform: v }, { transform: apres[i][1] }], o))]
    l[0].onfinish = pose
  }
}

/* ── D'un côté à l'autre : le défilement est celui du téléphone, rien n'est redessiné ── */
function passeCote(k) {
  const e = cur(), q = deuxCotes(e); if (!q || e.s === COTES[k]) return
  e.de = e.de || e.s; e.r = q.r && q.r.id; e.s = COTES[k]; e.a = !k || !q.r ? q.c.id : q.r.id
  el.classList.remove('s-client', 's-chat'); el.classList.add('s-' + e.s); teinte()
  if (!k) { q.c.nb = 0; el.querySelectorAll('.reperes em').forEach((n) => n.remove()) } else if (document.activeElement) document.activeElement.blur()
}
const glisserVers = (k) => { const t = el.querySelector('.duo-c'); if (t && t.vers) t.vers(k) }
/** Déjà chez ce client ? On glisse, on n'empile pas une page de plus. */
function versClient(s, a) {
  const ici = deuxCotes(cur()), la = deuxCotes({ s, a }); if (!ici || !la || ici.c !== la.c) return false
  const autre = s === 'client' && la.r && la.r !== ici.r
  if (autre) cur().r = la.r.id
  if (S.sheet || autre) { S.sheet = null; peindre() }
  glisserVers(COTES.indexOf(s)); return true
}
/** La première fois, la page s'entrouvre : on voit qu'il y a quelque chose à droite, sa fiche ou l'écran de Tino. */
function entrouvre(t, fait) {
  if (S[fait] || calme || Q.has('fixe')) return
  S[fait] = true; const l = [...t.children].map((n) => n.animate([{ transform: 'none' }, { transform: 'translateX(-56px)', offset: .4 }, { transform: 'translateX(-56px)', offset: .55 }, { transform: 'none' }], { duration: 1000, delay: 550, easing: 'cubic-bezier(.3,.8,.3,1)' })), stop = () => l.forEach((x) => x.cancel())
  t.addEventListener('pointerdown', stop, { once: true }); const r = el.querySelector('.reperes'); if (r) r.addEventListener('pointerdown', stop, { once: true })
}
/* Le repère ressemble à un interrupteur : on peut aussi tirer sa pastille (Mayeul, 29/12, n'arrivait pas à changer de côté) */
let tireR = null
document.addEventListener('pointerdown', (e) => { tireR = e.target.closest && e.target.closest('.reperes') ? { id: e.pointerId, x: e.clientX } : null })
document.addEventListener('pointermove', (e) => { if (!tireR || tireR.fait || e.pointerId !== tireR.id) return; const d = e.clientX - tireR.x; if (Math.abs(d) > 12) { tireR.fait = 1; glisserVers(+(d > 0)) } })
document.addEventListener('pointerup', () => { if (tireR && tireR.fait) avale = performance.now(); tireR = null })
document.addEventListener('pointercancel', () => { tireR = null })
function cliApres(e) {
  const t = el.querySelector('.duo-c:not(.duo-a)'); if (!t) return
  brancher(t, COTES.indexOf(e.s), passeCote)
  if (e.s === 'chat') entrouvre(t, 'entrouvert')
}
/** Une photo qu'on touche ouvre la fiche, où qu'elle soit. */
const avaF = (o, s, badge, id) => entree() || o.cat === 'perso' ? ava(o, s, badge) : `<span class="ava-f" data-a="go client:${id || o.id}">${ava(o, s, badge)}</span>`
