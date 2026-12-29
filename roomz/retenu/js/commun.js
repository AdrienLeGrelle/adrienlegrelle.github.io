/* Les écrans que les quatre apps partagent, bâtis avec les mêmes composants. L'accueil, le calendrier et Tino sont dans app1.js à app4.js. */
const btn = (t, a, k = '', i) => `<button class="btn ${k}" data-a="${a}">${i ? ic(i, k.includes('mini') ? 16 : 20, 2.2) : ''}${t}</button>`
const ib = (i, a, l, k = '') => `<button class="i44 ${k}" data-a="${a}" aria-label="${l}">${ic(i, 22)}</button>`
const li = ({ i, av, t, s, d, ds, a, on, coche, nu }) => {
  const g = av || (i ? `<span class="pic">${ic(i, 20)}</span>` : ''), tag = a ? 'button' : 'div'
  return `<${tag} class="li ${on ? 'on' : ''}" ${a ? `data-a="${a}"` : ''} ${on !== undefined ? `role="switch" aria-checked="${!!on}"` : ''}>${g}<span class="c"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${d || ds ? `<span class="d">${d ? `<b>${d}</b>` : ''}${ds ? `<small>${ds}</small>` : ''}</span>` : ''}${on !== undefined ? (coche ? `<span class="rondc">${ic('check', 16, 3)}</span>` : '<span class="inter"></span>') : a && !nu && !d && !ds ? `<span class="chev">${ic('chevR', 18)}</span>` : ''}</${tag}>`
}
const carte = (...l) => `<div class="carte">${l.flat().join('')}</div>`
const sec = (t, x, lien) => `<section class="sec"><div class="st"><span>${t}</span>${lien ? `<button data-a="${lien[1]}">${lien[0]}</button>` : ''}</div>${x}</section>`
const haut = (t, d = '') => `<header class="haut">${ib('chevL', 'back', 'Retour')}<h1>${t}</h1>${d || '<span class="i44"></span>'}</header>`
const page = (t, x, d) => `${haut(t, d)}<main class="ecran" data-sc="p">${x}</main>`
const nav = (s) => `<nav class="nav">${APP.tabs.map(([k, l, i]) => `<button class="${k === s ? 'on' : ''}" data-a="go ${k}" ${k === s ? 'aria-current="page"' : ''}>${k === 'tino' ? tino(24) : ic(i, 24, 1.9)}${l}${k === 'discussions' && act().length ? `<em>${act().length}</em>` : ''}</button>`).join('')}</nav>`
const pas = (b, moins, plus, l) => `<span class="pas">${ib('minus', moins, 'Moins, ' + l, 'plein')}<b>${b}</b>${ib('plus', plus, 'Plus, ' + l, 'plein')}</span>`
const liResa = (r) => li({ av: ava(r, 44), t: esc(r.name), s: r.ferme ? T[r.type].nom : `${T[r.type].nom} · ${pers(r.pers)}`, a: `go client:${r.id}`, ...(r.st === 'bloc' ? { ds: r.ferme ? '' : 'Prise' } : reste(r) ? { d: fmt(reste(r)), ds: 'à payer' } : { ds: '<span class="vert">Payé</span>' }) })
const SUJET = (c) => c.why || (c.cat === 'pay' ? 'Attend son paiement' : c.cat === 'perso' ? '' : 'Tino s’en occupe')

/* ── La liste des conversations, dans la peau de l'app ── */
const FILTRES = () => [['act', 'À vous', filtrer('act').length], ['tino', 'Tino', 0], ['pay', 'Lien envoyé', S.convs.filter((c) => c.cat === 'pay').length], ['all', 'Toutes', 0], ['perso', 'Perso', 0], ...S.cats.map((c) => ['c:' + c, esc(c), 0])]
const filtrer = (f) => S.convs.filter((c) => f === 'all' ? c.cat !== 'perso' : f.startsWith('c:') ? c.tag === f.slice(2) : f === 'agent' ? ['tino', 'pay'].includes(c.cat) && !c.main : f === 'ig' ? c.chan === 'instagram' : f === 'ms' ? c.chan === 'messenger' : f === 'act' ? c.cat === 'act' || !!(c.main && c.cat !== 'perso') : c.cat === f && !c.main)
const puces = () => `<div class="bande">${FILTRES().map(([k, l, n]) => `<button class="puce ${S.filtre === k ? 'on' : ''}" data-a="filtre ${k}">${l}${n ? ` <i>${n}</i>` : ''}</button>`).join('')}<button class="puce" data-a="sheet categorie" aria-label="Nouvelle catégorie">${ic('plus', 18)}</button></div>`
const liConv = (c) => { const m = last(c); return `<button class="li" data-a="go chat:${c.id}" data-long="ranger:${c.id}">${ava(c, 48)}<span class="c"><b>${esc(c.name)}</b><small class="un">${c.main && c.cat !== 'perso' ? '<span class="ambre">Vous avez la main</span> · ' : c.cat === 'act' ? `<span class="ambre">${c.why}</span> · ` : ''}${c.tape ? '<span class="moi-c">écrit…</span>' : esc(m.fr || m.t)}</small></span><span class="d"><small>${c.h}</small>${c.cat === 'pay' ? '<small>Lien envoyé</small>' : ''}</span></button>` }
const vide = (t, s) => `<div class="centre" style="padding:48px 24px"><h2>${t}</h2><p class="doux mt8">${s}</p></div>`
const listeConvs = () => { const l = filtrer(S.filtre); return l.length ? carte(l.map(liConv)) : S.filtre === 'act' ? vide('Personne ne vous attend', 'Tino vous appelle dès qu’il a besoin de vous.') : vide('Rien ici', 'Restez appuyé sur une conversation pour la ranger ici.') }

/* ── La frise : une bande par chambre du stock, sans jamais lui donner de nom ── */
const motLibres = (t) => { const n = t.n - occ(S.jour, t.id).length; return `${n} libre${n > 1 ? 's' : ''} sur ${t.n}, ${S.jour === AUJ ? 'ce soir' : `le ${dd(S.jour)}`}` }
function frise(a, n) {
  const fj = 48, rows = TYPES.map((t) => {
    const l = Array.from({ length: t.n }, () => [])
    S.resas.filter((r) => r.type === t.id && r.st !== 'ann' && r.b > a && r.a < a + n).sort((x, y) => x.a - y.a).forEach((r) => { (l.find((v) => v.every((o) => o.b <= r.a || o.a >= r.b)) || l[0]).push(r) })
    return `<div class="fr-t"><span>${t.pl}</span><small data-libres="${t.id}">${motLibres(t)}</small></div>${l.map((v) => `<div class="fr-l" style="width:${n * fj}px">${v.map((r) => { const x = Math.max(r.a, a), y = Math.min(r.b, a + n); return `<button class="fr-r ${r.st}" style="left:${(x - a) * fj + (r.a >= a ? fj / 2 : 0) + 1}px;width:${(y - x) * fj + (r.b <= a + n && r.a < a ? fj / 2 : 0) - (r.b > a + n ? fj / 2 : 0) - 3}px" data-a="go client:${r.id}"><span>${y - x < 2 && r.st !== 'bloc' ? esc(r.name.split(' ').map((n) => n[0]).join('')) : esc(r.name)}</span></button>` }).join('')}</div>`).join('')}`
  }).join('')
  return `<div class="frise" data-sc="frise" data-centre style="--fj:${fj}px;--lf:min(100vw,402px)"><div class="fr-in"><div class="fr-j">${Array.from({ length: n }, (_, i) => a + i).map((d) => `<button class="${d === S.jour ? 'on' : ''}" data-a="jour ${d}" aria-label="${quand(d)}">${d === AUJ ? 'Auj.' : jour(d).slice(0, 3)}<b>${numero(d)}</b></button>`).join('')}</div>${rows}</div></div>`
}
const jourDetail = (d) => { const a = arr(d), p = dep(d), b = occ(d).filter((r) => r.a < d); return `<p class="doux">${occ(d).length} chambres prises sur ${TOT}. ${phraseLibre(d)}</p>${a.length ? sec(pluriel(a.length, 'arrivée'), carte(a.map(liResa))) : ''}${p.length ? sec(pluriel(p.length, 'départ'), carte(p.map(liResa))) : ''}${b.length ? sec('Déjà sur place', carte(b.map(liResa))) : ''}` }

/* ── Chercher ── */
function resultats(q) {
  q = q.trim().toLowerCase(); if (!q) return `<p class="doux mt16">Un nom, une chambre ou un mot d’un message.</p>`
  const has = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
  const r = S.resas.filter((x) => has(x.name) || has(T[x.type].nom)).slice(0, 8), c = S.convs.filter((x) => has(x.name) || x.msgs.some((m) => has((m.t || '') + ' ' + (m.fr || '')))).slice(0, 6)
  return (r.length ? sec('Réservations', carte(r.map((x) => li({ av: ava(x, 44), t: esc(x.name), s: sejour(x), a: `go client:${x.id}` })))) : '') + (c.length ? sec('Conversations', carte(c.map(liConv))) : '') || vide('Rien trouvé', 'Essayez un prénom.')
}

/* ── Une réservation ── */
const ficheActions = (r) => r.st === 'ann' ? '' : `<div class="pile-b mt16">${V !== 3 && reste(r) && r.st !== 'bloc' ? btn(`Encaisser ${fmt(reste(r))}`, `sheet encaisser:${r.id}`, 'pri') : ''}${r.st === 'ok' && r.a === AUJ ? btn(r.in ? 'Arrivée notée' : 'Voyageur arrivé', `checkin ${r.id}`, r.in ? '' : reste(r) ? '' : 'pri', r.in ? 'check' : 'arrivee') : ''}</div>`
const ficheDetail = (r) => carte(
  li({ i: 'calendar', t: `${quand(r.a)} → ${quand(r.b).toLowerCase()}`, s: `${dd(r.a)} au ${dd(r.b)} · ${nuits(r.b - r.a)}` }), li({ i: 'bed', t: T[r.type].nom, s: r.ferme ? 'Fermée par vous' : pers(r.pers) }),
  li({ av: `<span class="pic">${chan(r.chan, 24)}</span>`, t: r.ferme ? 'Personne ne peut la réserver' : CHAN[r.chan][0], s: r.ferme ? 'Travaux, famille, repos' : r.st === 'bloc' ? 'Bloquée par son calendrier' : 'Réservé par ce canal' }))
const ficheCompte = (r) => r.st === 'bloc' ? '' : sec('Paiement', carte(lignesPrix(r).map(([t, s, v]) => li({ t, s, d: v ? fmt(v) : 'Offert' })), li({ t: 'Déjà payé', d: fmt(r.paid) }), trop(r) ? li({ t: 'À rembourser', d: `<span class="ambre">${fmt(trop(r))}</span>` }) : li({ t: 'Reste à payer', d: `<span class="${reste(r) ? 'ambre' : 'vert'}">${fmt(reste(r))}</span>` }), lienDe(r) ? li({ t: 'Lien envoyé', d: lienDe(r) }) : ''))
const lienDe = (r) => reste(r) ? r.lien || { sofia: '9:30', agustin: '9:21' }[r.id] : ''
const ficheReste = (r) => r.ferme && r.st !== 'ann' ? `<div class="mt24">${btn('Rouvrir la chambre', `annuleresa ${r.id}`, 'large')}</div>` : r.st === 'ann' || r.st === 'bloc' ? '' : sec('Modifier', carte(li({ i: 'edit', t: 'Dates et voyageurs', a: `sheet modifier:${r.id}` }), li({ i: 'plus', t: 'Ajouter un supplément', a: `sheet supplement:${r.id}` }), li({ i: 'x', t: '<span class="rouge">Annuler la réservation</span>', a: `sheet annuler:${r.id}` })))
const ficheTete = (r) => `<div class="centre">${ava(r, 80)}<h2 class="f2 mt12">${esc(r.name)}</h2><p class="mt8">${etat(r)}</p></div>`

/* ── Ce qu'on montre à Tino : le contenu des étapes, que chaque app met en scène à sa façon ── */
const DEJA = ['torres', 'lucas', 'vale']
const obVues = () => S.convs.filter((c) => S.ob.conn.includes(c.chan))
const obConvs = () => { const l = obVues().filter((c) => c.cat !== 'perso'); return [...l.filter((c) => DEJA.includes(c.id)), ...l.filter((c) => !DEJA.includes(c.id))] }
/* Le tri est déjà fait : les réservations sont cochées, le perso reste fermé. */
const obLire = () => carte(obConvs().map((c) => li({ av: ava(c, 44), t: esc(c.name), s: pluriel(c.msgs.filter((m) => !m.sys && !m.note).length * 14 + c.name.charCodeAt(2) % 23, 'message'), a: `lire ${c.id}`, on: S.ob.lus.includes(c.id), coche: 1 })), obVues().filter((c) => c.cat === 'perso').map((c) => li({ av: ava(c, 44), t: esc(c.name), s: 'Perso. Jamais lu.', ds: ic('lock', 20) })))
const obStyle = () => carte(S.traits.map((t, i) => li({ t: t[0], s: t[1], d: t[3], a: `trait ${i}`, on: !!t[2], coche: 1 })))
const obModes = (f) => carte(S.modes.map((m, i) => [m, i]).filter(([m]) => f === undefined || (f ? m[2] >= 0 : m[2] < 0)).map(([m, i]) => m[2] < 0 ? li({ i: 'lock', t: m[0], s: m[1] }) : li({ t: m[0], s: m[1], a: `mode ${i}`, on: !!m[2] })))
const BILAN = () => [pluriel(connectes().length, 'connexion'), 'Style d’écriture chargé', ((k) => k ? `${pluriel(k, 'sujet géré', 'sujets gérés')} seul` : 'Mode Proposition')(S.modes.filter((m) => m[2] === 1).length)]

/* Les étapes 1 à 5, dans les mots de Tino */
const VUES = () => [null,
  { t: 'On connecte quoi ?', plein: 1, c: obConnexions, b: 'Continuer', ok: !S.ob.encours },
  { t: 'Je vous lis.', s: 'Pour écrire comme vous.', c: obChoix, b: S.ob.lus.length ? 'Analyser' : 'Cochez une conversation', act: 'analyser', g: 'lit', ok: S.ob.lus.length > 0 },
  { t: 'Deux modes.', plein: 1, c: obModesConv, b: 'Continuer', ok: 1 },
  { t: 'Je gère quoi ?', s: 'Allumé, j’envoie. Éteint, je propose.', c: () => obModes(true) + `<div class="mt12">${obModes(false)}</div>`, b: 'Validé', g: 'ecoute', ok: 1 },
  { t: 'Ready.', plein: 1, c: obReady, b: 'Au travail', ok: 1 }]
const suite = (v) => `<button class="btn tin large" data-a="${S.ob.n >= 5 ? 'embaucher' : v.act || 'ob 1'}" ${v.ok ? '' : 'disabled'}>${v.b}</button>`

/* ── Tino une fois au travail ── */
const pausee = () => S.ob.fini && !S.actif ? `<div class="mt12 mb12">${carte(`<div class="li"><span class="pic">${ic('pause', 20)}</span><span class="c"><b>Tino est en pause</b></span>${btn('Reprendre', 'actif', 'mini')}</div>`)}</div>` : ''
/* Les questions et les conseils sont derrière les deux cercles (js/savoir.js) ; « Ce qu'il fait » et « Pause » sont dans les trois cartes au-dessus */
const profilCorps = () => `<div class="mt16">${carte(S.ob.fini ? '' : li({ i: 'livre', t: 'Finir de lui apprendre la maison', s: '2 minutes', a: 'reprendre' }), li({ i: 'edit', t: 'Tester son style d’écriture', a: 'go style' }), S.ob.fini ? li({ i: 'rules', t: 'Ce qu’il a fait aujourd’hui', a: 'go journal' }) : '')}</div>${carteDoc()}`

const COMMUN = {
  /* la fiche client et sa conversation : js/client.js */
  cherche: () => `${haut('Chercher')}<div style="padding:0 var(--m)"><label class="input">${ic('search', 20)}<input id="cherche" placeholder="Martina, cabane, chien…" value="${esc(S.cherche)}" autocomplete="off"></label></div><main class="ecran" data-sc="p" id="resultats">${resultats(S.cherche)}</main>`,
  autonomie: () => page('Ce qu’il fait seul', `<p class="doux">Éteint, vous validez.</p><div class="mt16">${carte(S.modes.map((m, i) => m[2] < 0 ? '' : li({ t: m[0], s: !vecu() ? m[1] : `${NOTES.find((n) => n[0] === m[0])[2]} % ${m[2] || NOTES.find((n) => n[0] === m[0])[2] >= 90 ? 'envoyés sans retouche' : 'sans retouche. Encore un peu.'}`, a: `mode ${i}`, on: !!m[2] })))}</div>${sec('Toujours vous', obModes(false))}<p class="doux f5 mt12">Ces deux-là ne se débloquent pas. C’est ce qui évite de louer deux fois la même chambre.</p>`),
  style: () => ecranTest(), // js/style.js
  lire: () => page('Vos conversations', `<p class="doux">${S.ob.lus.length}/${obVues().length} cochées.</p><div class="mt16">${obLire()}</div>`),
  regles: () => docHotel(), // js/savoir.js
  journal: () => page('Aujourd’hui', carte(S.log.map((l) => li({ t: l[1], s: l[2], ds: l[0], a: l[3] ? `go chat:${l[3]}` : '' })))),
  chiffres: () => { const j = Array.from({ length: 31 }, (_, i) => i + 1), p = Math.round(somme(j, (d) => occ(d).length) / 31 / TOT * 100), ota = S.resas.filter((r) => deDec(r) && r.st === 'bloc' && !r.ferme).length, n = directs() + ota, e = encaisse(); return page('Décembre', `<p class="doux">Encaissé</p><p class="f1">${fmt(e)}</p><div class="carte pad mt24"><div class="histo" role="img" aria-label="Chambres prises chaque jour">${j.map((d) => `<i class="${d === AUJ ? 'j' : d < AUJ ? 'f' : ''}" style="height:${Math.max(4, occ(d).length / TOT * 100)}%"></i>`).join('')}</div><div class="f6 doux mt8" style="display:flex;justify-content:space-between"><span>1</span><span>Chambres prises par nuit</span><span>31</span></div></div><div class="mt12">${carte(li({ t: 'Remplissage du mois', d: `${p} %` }), li({ t: 'Réservations en direct', s: 'WhatsApp, Instagram, votre page', d: `${n - ota} sur ${n}` }), li({ t: 'Reste à encaisser', d: fmt(somme(S.resas.filter((r) => deDec(r) && r.st !== 'bloc' && r.st !== 'ann'), reste)) }), li({ t: 'Commission de l’app', d: fmt(0) }))}</div>${vecu() ? sec('Tino ce mois-ci', carte(li({ t: 'Messages envoyés', d: '214' }), li({ t: 'Temps de réponse', d: '40 s' }), li({ t: 'Sans retouche de votre part', d: '94 %' }))) : ''}`) },
  /* l'hôtel */
  hotel: () => hotelPage(haut('L’hôtel'), ''),
  etablissement: () => page('Établissement', carte(li({ t: 'Nom', ds: HOTEL.nom }), li({ t: 'Lieu', ds: HOTEL.lieu }), li({ t: 'Téléphone', ds: HOTEL.tel }), li({ t: 'Arrivée', ds: regle('Arrivée') }), li({ t: 'Départ', ds: regle('Départ') }), li({ t: 'Monnaie', ds: HOTEL.monnaie }))),
  chambres: () => page('Chambres et prix', `<p class="doux">Le prix d’une nuit.</p><div class="mt16">${carte(TYPES.map((t) => `<div class="li prix"><span class="c"><b>${t.nom}</b><small>${t.n} chambres · ${pers(t.pers)}</small></span>${pas(fmt(t.prix), `prix ${t.id}:-5000`, `prix ${t.id}:5000`, 'prix ' + t.nom)}</div>`))}</div>`),
  options: () => page('Suppléments', carte(S.options.map((o) => li({ t: o[0], s: o[2], d: o[1] ? fmt(o[1]) : 'Offert' })))),
  paiements: () => page('Paiements', `<div class="carte">${li({ av: chan('mercadopago', 40), t: 'Mercado Pago', s: 'L’argent arrive sur votre compte', ds: '<span class="vert">Connecté</span>' })}</div><div class="mt12">${carte(li({ t: 'Acompte demandé', ds: '30 %' }), li({ t: 'Chambre gardée après le lien', ds: '30 min' }), li({ t: 'Commission de l’app', ds: 'Aucune' }))}</div><p class="doux f5 mt12">Une réservation est confirmée quand le paiement est reçu, jamais avant.</p>`),
  canaux: () => page('Messageries et calendriers', `${carte(li({ av: chan('whatsapp', 40), t: 'WhatsApp', s: HOTEL.tel, ds: '<span class="vert">Connecté</span>' }), li({ av: chan('instagram', 40), t: 'Instagram', s: HOTEL.insta, ds: '<span class="vert">Connecté</span>' }), li({ av: chan('messenger', 40), t: 'Messenger', s: HOTEL.nom, ds: '<span class="vert">Connecté</span>' }))}${sec('Calendriers', carte(li({ av: chan('booking', 40), t: 'Booking', s: 'Lu il y a 40 min', ds: '<span class="vert">Relié</span>' }), li({ av: chan('airbnb', 40), t: 'Airbnb', s: 'Lu il y a 2 h', ds: '<span class="vert">Relié</span>' })))}<p class="doux f5 mt12">Booking et Airbnb relisent votre calendrier toutes les 1 à 3 heures. Entre-temps, Tino ne promet jamais la dernière chambre.</p>`),
  equipe: () => page('Équipe', `${carte(S.equipe.map((m) => li({ av: ava(m, 44, false), t: esc(m.name), s: m.role, a: `go membre:${m.id}` })))}<div class="mt16">${btn('Inviter quelqu’un', 'sheet inviter', 'pri large')}</div>`),
  membre: (a) => { const m = S.equipe.find((e) => e.id === a); return page(esc(m.name), `<div class="centre">${ava(m, 80, false)}<p class="doux mt8">${m.role}</p></div>${a === 'ines' ? '' : `<div class="bande mt16">${Object.keys(ROLES).map((r) => `<button class="puce ${m.role === r ? 'on' : ''}" data-a="role ${a}:${r}">${r}</button>`).join('')}</div>`}<div class="mt16">${carte(ACCES.map((x, i) => li({ i: x[0] === 'sparkles' ? 'tino' : x[0], t: x[1], a: `acces ${a}:${i}`, on: !!m.acc[i] })))}</div>`) },
  pageresa: () => page('Page de réservation', `<div class="carte pad centre">${chan('site', 56).replace('class="chan"', 'class="chan" ').replace('style="', 'style="margin:0 auto;')}<b class="f3 mt12" style="display:block">${HOTEL.page}</b><p class="doux f5 mt8">Vos chambres libres et le paiement. À mettre dans votre profil Instagram.</p></div><div class="duo-b mt12">${btn('Copier le lien', 'copier', 'pri', 'copy')}${btn('Voir la page', 'rien')}</div>`),
  perso: () => page('Zone Perso', `<p class="doux">Tino ne lit jamais ces conversations et n’y répond pas.</p><div class="mt16">${carte(obVues().filter((c) => c.cat === 'perso').map((c) => li({ av: ava(c, 44), t: esc(c.name), a: `sheet ranger:${c.id}` })))}</div>`),
  /* se connecter (num, code) et la conversation avec Tino : js/rencontre.js */
}
const pave = (a = 'touche', coin = '') => `<div class="pave">${[1, 2, 3, 4, 5, 6, 7, 8, 9, coin, 0, 'x'].map((k) => k === '' ? '<span></span>' : `<button data-a="${a} ${k}" ${k === 'x' ? 'aria-label="Effacer"' : ''}>${k === 'x' ? ic('effacer', 26, 1.8) : k}</button>`).join('')}</div>`
const hotelCorps = () => `${carte(li({ i: 'play', t: 'Voir l’onboarding', s: 'Du numéro à « Ready. »', a: 'onboarding' }), li({ i: 'grille', t: 'Toutes les idées', s: 'Quitter l’app, voir les huit maquettes', a: 'idees' }))}${sec('Votre hôtel', carte(li({ i: 'building', t: 'Établissement', a: 'go etablissement' }), li({ i: 'bed', t: 'Chambres et prix', a: 'go chambres' }), li({ i: 'plus', t: 'Suppléments', a: 'go options' }), li({ i: 'globe', t: 'Page de réservation', a: 'go pageresa' })))}
  ${sec('Ce qui est relié', carte(li({ i: 'chat', t: 'Messageries et calendriers', s: 'WhatsApp, Instagram, Booking…', a: 'go canaux' }), li({ i: 'card', t: 'Paiements', s: 'Mercado Pago', a: 'go paiements' })))}
  ${sec('Vous et l’équipe', carte(li({ i: 'users', t: 'Équipe', s: pluriel(S.equipe.length, 'personne'), a: 'go equipe' }), li({ i: 'lock', t: 'Zone Perso', a: 'go perso' }), li({ i: 'trendUp', t: 'Chiffres du mois', a: 'go chiffres' }), li({ i: 'soleil', t: 'Affichage clair', a: 'clair', on: S.clair })))}
  <div class="pile-b mt24">${btn('Remettre la maquette à zéro', 'reset')}${btn('Se déconnecter', 'sortir', 'nu')}</div>`
const hotelPage = (h, k) => `${h}<main class="ecran ${k}" data-sc="p"><div style="display:flex;align-items:center;gap:16px"><span class="pic" style="width:56px;height:56px">${ic('maison', 26)}</span><div><h2>${HOTEL.nom}</h2><p class="doux f5">${HOTEL.lieu}</p></div></div>${hotelCorps()}</main>`


/* ── Les feuilles qui montent du bas ── */
/** On propose d'emblée une chambre libre, jamais un « complet ». */
const premier = (d) => { for (let a = d; a < FINCAL; a++) for (const n of [2, 1]) { const t = TYPES.find((x) => libre(a, a + n, x.id) > 0); if (t) return { t: t.id, a, b: a + n } } return { t: 'dbl', a: d, b: d + 1 } }
const ed = (r) => S.edit && S.edit.id === r.id ? S.edit : r
function feuille({ k, a }) {
  const r = a && resa(a), c = a && conv(a)
  return ({
    pays: () => feuillePays(), drive: FEUILLES_G.drive, gprix: () => FEUILLES_G.gprix(a),
    contact: () => `<div class="centre">${ava(c, 80)}<h2>${esc(c.name)}</h2><p class="doux">${CHAN[c.chan][0]}${statut(c) ? ' · ' + statut(c) : ''}</p></div>${c.whyLong && c.cat === 'act' && !entree() ? `<p class="centre mt12">${c.whyLong}</p>` : ''}<div class="pile-b mt16">${c.resa ? btn('Voir la réservation', `go client:${c.resa}`, 'pri') : c.cat !== 'perso' ? btn(`Réserver pour ${esc(c.name.startsWith('Familia') ? c.name : c.name.split(' ')[0])}`, `reserver ${c.id}`, 'pri') : ''}${c.cat !== 'perso' ? btn(c.main ? 'Rendre la main à Tino' : 'Prendre la main', `main ${c.id}`) : ''}${btn('Ranger la conversation', `sheet ranger:${c.id}`)}</div>`,
    ranger: () => `<h2>Ranger ${esc(c.name)}</h2><p>Où va cette conversation ?</p>${carte(li({ av: tino(40), t: 'Tino', s: 'Il répond et vous appelle au besoin', a: `ranger ${a}:tino` }), li({ i: 'lock', t: 'Perso', s: 'Tino ne lit plus et ne répond plus', a: `ranger ${a}:perso` }), S.cats.map((x) => li({ i: 'pin', t: esc(x), a: `etiquette ${a}:${x}` })), li({ i: 'plus', t: 'Nouvelle catégorie', a: 'sheet categorie' }))}`,
    joindre: () => `<h2>Joindre</h2><p></p>${carte(li({ i: 'link', t: 'Lien de paiement', s: c.resa ? 'Mercado Pago' : 'Avec la chambre et les dates', a: `lien ${a}` }), li({ i: 'bed', t: 'Les chambres libres', s: 'Avec les prix', a: `dispos ${a}` }), li({ i: 'image', t: 'Photo', a: 'rien' }), li({ i: 'pin', t: 'Où nous trouver', a: `lieu ${a}` }))}`,
    habitudes: () => `<h2>Ses habitudes</h2><p>Apprises dans vos messages.</p>${obStyle()}<div class="mt12">${btn('Lui montrer d’autres conversations', 'go lire', 'large')}</div>`,
    formation: () => feuilleFormation(), conseils: () => feuilleConseils(),
    encaisser: () => choixPaye(r),
    especes: () => feuilleEspeces(r),
    montant: () => feuilleMontant(r), lienprix: () => feuilleLienPrix(), libre: () => feuilleLibre(a), qr: () => feuilleQR(extra(a)), qrenvoi: () => feuilleQRenvoi(extra(a)), qrnum: () => feuilleQRnum(extra(a)), qrpays: () => feuillePays('Son pays'),
    supplement: () => `<h2>Ajouter un supplément</h2><p>${esc(r.name)}</p>${carte(S.options.map((o, i) => li({ t: o[0], s: o[2], d: o[1] ? fmt(o[1]) : 'Offert', a: `supplement ${a}:${i}` })))}`,
    modifier: () => `<h2>Modifier</h2><p>${esc(r.name)} · ${sejour(r)}</p><div class="carte"><div class="li"><span class="c"><b>Départ</b></span>${pas(dd(ed(r).b), `modif ${a}:b:-1`, `modif ${a}:b:1`, 'nuits')}</div><div class="li"><span class="c"><b>Voyageurs</b></span>${pas(ed(r).pers, `modif ${a}:p:-1`, `modif ${a}:p:1`, 'voyageurs')}</div></div><p class="mt12 centre">Nouveau total : <b class="fort">${fmt(r.total + (ed(r).b - r.b) * T[r.type].prix)}</b></p>${btn('Enregistrer et prévenir', `prevenir ${a}`, 'pri large')}`,
    annuler: () => `<h2>Annuler ${esc(r.name)} ?</h2><p>La chambre redevient libre. ${!r.paid ? 'Rien n’a encore été payé.' : r.a - AUJ >= 15 ? `C’est gratuit, on rend ${fmt(r.paid)}.` : `L’arrivée est ${r.a > AUJ ? `dans ${pluriel(r.a - AUJ, 'jour')}` : 'passée ou aujourd’hui'} : selon votre règle, les ${fmt(r.paid)} payés restent à vous.`}</p><div class="pile-b">${btn('Oui, annuler', `annuleresa ${a}`, 'dan')}${btn('Garder la réservation', 'fermer', 'pri')}</div>`,
    creer: () => { const n = S.neuve || (S.neuve = premier(Math.max(S.jour, AUJ))), l = libre(n.a, n.b, n.t), prix = prixNeuve(n); return `<h2>Nouvelle réservation</h2><p>Confirmée quand le paiement est reçu.</p><label class="input">${ic('user', 20)}<input id="nom" placeholder="Nom du voyageur" value="${esc(n.nom || '')}" autocomplete="off"></label>${n.conv ? '' : `<label class="input mt8">${ic('phone', 20)}<input id="tel" type="tel" placeholder="Son numéro WhatsApp" value="${esc(n.tel || '')}" autocomplete="off"></label>`}<div class="bande mt12">${TYPES.map((t) => `<button class="puce ${n.t === t.id ? 'on' : ''}" data-a="neuve t=${t.id}">${t.nom} <i>${Math.max(0, libre(n.a, n.b, t.id))}</i></button>`).join('')}</div><div class="carte mt12"><div class="li"><span class="c"><b>Arrivée</b></span>${pas(dd(n.a), `neuve a=${Math.max(AUJ, n.a - 1)}`, `neuve a=${Math.min(FINCAL, n.a + 1)}`, 'arrivée')}</div><div class="li"><span class="c"><b>Départ</b></span>${pas(dd(n.b), `neuve b=${n.b - 1}`, `neuve b=${Math.min(FINCAL + 1, n.b + 1)}`, 'départ')}</div></div><p class="mt12 centre">${l < 1 ? 'Complet à ces dates' : `${nuits(n.b - n.a)} · <b class="fort">${fmt(Math.max(prix, n.ac || 0))}</b>`}</p><div class="pile-b"><div class="btn-cr"><button class="btn pri large" data-a="creer ${n.t}:${n.a}:${n.b}:lien" ${l < 1 ? 'disabled' : ''}>Envoyer le lien · ${fmt(lienNeuve(n))}</button>${l < 1 ? '' : `<button class="cr" data-a="lienprix" aria-label="Modifier le montant">${ic('edit', 20, 2.2)}</button>`}</div><button class="btn" data-a="creer ${n.t}:${n.a}:${n.b}:esp" ${l < 1 ? 'disabled' : ''}>Payé sur place</button>${n.conv ? '' : `<button class="btn nu" data-a="bloquer ${n.t}:${n.a}:${n.b}" ${l < 1 ? 'disabled' : ''}>Fermer la chambre à ces dates</button>`}</div>` },
    categorie: () => `<h2>Nouvelle catégorie</h2><p>Pour ranger vos conversations à votre façon.</p><label class="input"><input id="cat" placeholder="Groupes, fournisseurs…" data-entree="categorie" autocomplete="off"></label><div class="mt12">${btn('Créer', 'categorie', 'pri large')}</div>`,
    inviter: () => `<h2>Inviter quelqu’un</h2><p>La personne reçoit un code sur WhatsApp.</p><label class="input">${ic('user', 20)}<input id="inv" placeholder="Prénom" data-entree="inviter" autocomplete="off"></label><div class="mt12">${btn('Envoyer l’invitation', 'inviter', 'pri large')}</div>`,
    regle: () => S.compris ? `<h2>Voici ce que j’ai compris</h2><p></p><div class="carte pad">${esc(S.compris)}</div><div class="pile-b mt16">${btn('C’est ça', 'regleok', 'pri')}${btn('Je reformule', 'reformule')}</div>` : `<h2>Apprendre à Tino</h2><p>Dites-le comme à un nouvel employé.</p><label class="input"><input id="regle" placeholder="Pas d’arrivée après 23 h" data-entree="regle" autocomplete="off"></label><div class="mt12">${btn('Expliquer à Tino', 'regle', 'pri large')}</div>`,
    voix: () => `<div class="centre"><h2>Votre message vocal</h2><p class="doux">${esc(c.name)} le reçoit avec votre voix.</p><div class="ondes mt16">${Array.from({ length: 21 }, (_, i) => `<i style="animation-delay:${-(i * 37 % 100) / 90}s"></i>`).join('')}</div>${btn('Envoyer', `voix ${a}`, 'pri large')}</div>`,
    vocal: () => `<div class="centre"><h2>Tino écoute</h2><p class="doux">« Prolonge Carla d’une nuit »</p><div class="ondes mt16">${Array.from({ length: 21 }, (_, i) => `<i style="animation-delay:${-(i * 37 % 100) / 90}s"></i>`).join('')}</div>${btn('C’est dit', 'vocalfin', 'pri large')}</div>`,
  })[k]()
}
Object.assign(ACT, {
  etiquette: (x) => { const [id, t] = x.split(':'), c = conv(id); adopte(c); c.tag = t; fermer(() => dire(`Rangé dans « ${esc(t)} ».`)) },
  reformule: () => { S.compris = null; peindre() },
  lien: (id) => { const c = conv(id), r = c.resa && resa(c.resa); if (r && reste(r)) { envoiLien(c, r, r.st === 'att' ? 0 : reste(r)); fermer(() => dire('Lien envoyé. On attend le paiement.')) } else if (r) fermer(() => dire('Tout est déjà payé.')); else ACT.reserver(id) },
  dispos: (id) => { const c = conv(id), r = c.resa && resa(c.resa), j = id === 'martina' ? 20 : r ? Math.max(AUJ, r.a) : AUJ + 1; fermer(() => { const z = el.querySelector('.saisie textarea'); if (z) { z.value = `Para el ${numero(j)} tenemos: ${libres(j).map(([t]) => ({ sui: 'suite', dbl: 'doble', dor: 'dormitorio', cab: 'cabaña' }[t.id] + ' ' + fmt(t.prix))).join(', ')} por noche.`; hauteur(z); plein(z) } }) },
  lieu: () => fermer(() => { const z = el.querySelector('.saisie textarea'); if (z) { z.value = 'Estamos en Tilcara, a tres cuadras de la plaza. Te mando la ubicación.'; hauteur(z); plein(z) } }),
  plustard: () => { S.ob.tard = true; bouge('fondu', () => { S.pile = [{ s: APP.tabs[APP.debut || 0][0] }] }) },
  reprendre: () => { S.ob.tard = false; S.ob.fini = false; bouge('fondu', () => { S.pile = [{ s: 'tino' }] }) },
  carte: (i) => { S.carte = +i; S.idee = 0; peindre() },
  etapeok: (i) => { S.ob.n = Math.max(S.ob.n, +i + 1); back(); if (S.ob.n >= 5) setTimeout(() => window.TINO && TINO.jouer('content', 2400), 420) },
})
