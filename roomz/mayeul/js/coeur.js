/* Le cœur commun : l'état, les règles métier, la navigation et tout ce que font les boutons.
   Les quatre apps ont le même. Rien n'est réel, rien ne sort de la page. */
const CADRE = window.self !== window.top || Q.has('cadre')
document.documentElement.classList.toggle('cadre', CADRE)
document.documentElement.classList.toggle('fixe', Q.has('fixe'))

/* Ce que l'app sait d'un voyageur en plus de sa conversation */
const PSEUDO = { emily: 'emilyc.travels', lucas: 'lucas.benitez' }
const HOTEL = { nom: 'Posada La Quebrada', lieu: 'Tilcara, Jujuy', tel: '+54 388 555-0142', insta: '@posadalaquebrada', page: 'reserva.app/la-quebrada', monnaie: 'Peso argentin' }

/* L'apprentissage de Tino : cinq étapes, les mêmes partout, présentées autrement dans chaque app */
const ETAPES = [
  ['decouvrir', 'Faire connaissance', 'Trois phrases, pas plus.'],
  ['lire', 'Lui montrer vos conversations', 'Il garde celles qui parlent de réservations.'],
  ['style', 'Vérifier son style', 'Ce qu’il a compris de vous.'],
  ['attentes', 'Dire ce que vous attendez', 'Ses capacités, et ce qu’il vous laisse.'],
  ['essai', 'Le mettre à l’essai', 'Il répond devant vous.'],
]
/* Les stories : titre, phrase, geste de Tino, les cases qui se relient. La dernière est le schéma complet. */
const PHRASES = [
  ['J’écris comme vous.', 'Je lis vos réponses. J’apprends.', 'repos', [['chat', 'Votre ton'], ['edit', 'Vos mots'], ['smile', 'Vos emojis']]],
  ['J’utilise vos outils.', 'Vous branchez. Je m’en sers.', 'repos', [['whatsapp', 'WhatsApp'], ['calendar', 'Calendrier'], ['banque', 'Mercado Pago']]],
  ['J’apprends vos règles.', 'Un doute ? Je vous demande.', 'repos', [['clock', 'Horaires'], ['billet', 'Acompte'], ['undo', 'Annulation']]],
  ['Un message. Une réservation.', 'Du bonjour au paiement.', 'repos', [['chat', 'Je réponds'], ['calendar', 'Je vérifie les dates'], ['link', 'J’envoie le lien de paiement'], ['banque', 'Je vérifie l’argent reçu'], ['check', 'C’est réservé']]],
]
/* habitude, exemple tiré des messages, gardée ou non, part des messages */
const TRAITS = () => [
  ['Vous tutoyez', '« ¿Te la reservo? »', 1, '100 %'], ['Vous faites court', '« Dale, te espero. »', 1, '9 mots'],
  ['Vous dites le prénom', '« ¡Hola Martina! »', 1, '8 sur 10'], ['Vous aimez les emojis', '😊 🙌', 1, '1 sur 3'],
]
/* Ce qu'il faut encore apprendre à Tino, par secteur (`s`, voir SECTEURS dans savoir.js) : la question, des réponses toutes prêtes, pourquoi il la pose,
   son nom court dans « Votre hôtel », ce qu'on dicterait. `g` : la réponse est un fait, rangé dans ce groupe de REGLES. `m` : la réponse règle aussi ce mode, allumé sauf pour le dernier choix. */
const QUESTIONS = () => [
  { s: 'regles', q: 'Un client annule la veille. On rembourse ?', r: ['Non, on garde l’acompte', 'On garde, mais il change de date', 'Oui, si c’est grave'], de: 'Graciela se fait opérer. Elle le demande ce matin.', k: 'Annulation tardive', d: 'On garde l’acompte, sauf maladie. Là, on rembourse tout.' },
  { s: 'regles', q: 'Il ne vient pas et ne prévient pas. On fait quoi ?', r: ['On garde l’acompte', 'On fait payer la première nuit', 'On fait payer tout le séjour'], de: 'Je dois savoir quand relouer la chambre.', k: 'Client absent', d: 'On garde l’acompte et on reloue la chambre le lendemain à midi.' },
  { s: 'regles', q: 'Un client casse quelque chose. Il paie ?', r: ['Oui, le prix de l’objet', 'Seulement si c’est cher', 'Non, jamais'], de: 'Je l’annonce avant l’arrivée, ou je me tais.', k: 'Casse', d: 'Un verre, on laisse. Au-dessus de vingt mille, il paie.' },
  { s: 'regles', q: 'Du bruit à minuit. Je vais jusqu’où ?', r: ['Un message, puis je vous appelle', 'Je vous appelle tout de suite', 'Deux rappels, puis il part'], de: 'Votre règle dit silence après 22 h, pas la suite.', k: 'Bruit la nuit', d: 'Un message poli. S’il continue, tu m’appelles.' },
  { s: 'prix', q: 'Je peux baisser jusqu’où sans vous demander ?', r: ['Jamais', 'Jusqu’à 10 %', 'Jusqu’à 20 %'], de: 'On vous demande souvent une remise.', k: 'Remise maximum', d: 'Dix pour cent maximum, et seulement à partir de trois nuits.' },
  { s: 'prix', q: 'Presque complet. On monte les prix ?', r: ['Non, prix fixes', 'Oui, de 10 %', 'Oui, de 20 %'], de: 'Quand il reste une ou deux chambres.', k: 'Presque complet', d: 'Vingt pour cent le week-end, rien en semaine.' },
  { s: 'prix', q: 'Une chambre vide ce soir. On la brade ?', r: ['Non, jamais', 'Oui, à moins 20 %', 'Oui, à moins 30 %'], de: 'Après 18 h, elle a peu de chances de partir.', k: 'Dernière minute', d: 'Moins trente après vingt heures, sauf la suite.' },
  { s: 'prix', q: 'Il reste une semaine. Il paie moins ?', r: ['Non, même prix', 'Une nuit offerte', '15 % de moins'], de: 'Pour les séjours de 7 nuits et plus.', k: 'Long séjour', d: 'La septième nuit est offerte.' },
  { s: 'tino', q: 'Il veut réserver. Je vais jusqu’où seul ?', r: ['Jusqu’au bout, s’il a payé', 'J’envoie le lien, vous confirmez', 'Je propose, vous envoyez'], de: 'La dernière chambre reste toujours à vous.', k: 'Réservation', m: 2, d: 'Jusqu’au bout si c’est payé, sauf pour les groupes.' },
  { s: 'tino', q: 'Il n’a pas payé. Je le relance ?', r: ['Une fois, le lendemain', 'Deux fois, puis je libère', 'Non, jamais'], de: 'Sofía et Agustín n’ont pas encore payé.', k: 'Relance d’un impayé', m: 3, d: 'Une relance deux heures après, une autre le lendemain, puis tu libères.' },
  { s: 'tino', q: 'La nuit, je vous réveille pour quoi ?', r: ['Une urgence sur place', 'Une urgence ou une arrivée', 'Rien, je gère'], de: 'Je réponds aux clients jour et nuit.', k: 'La nuit', d: 'Seulement si un client est dehors ou s’il y a un danger.' },
  { s: 'tino', q: 'Je propose vos suppléments ?', r: ['Oui, à chaque réservation', 'Seulement si on demande', 'Non'], de: 'Dîner, excursion, départ tardif.', k: 'Vendre les suppléments', m: 4, d: 'Le dîner à tout le monde, l’excursion à partir de deux nuits.' },
  { s: 'cas', q: 'Un client est furieux. Je fais quoi ?', r: ['Je m’excuse et je vous appelle', 'Je vous laisse répondre', 'J’offre un geste'], de: 'La première réponse compte le plus.', k: 'Client furieux', d: 'Tu t’excuses, tu ne promets rien, et tu m’appelles.' },
  { s: 'cas', q: 'Une chambre vendue deux fois. Qui la garde ?', r: ['Le premier qui a réservé', 'Je surclasse le second', 'Je vous appelle'], de: 'Booking met jusqu’à 3 h à se mettre à jour.', k: 'Chambre vendue deux fois', d: 'Le premier garde la chambre. L’autre, tu le surclasses, ou tu m’appelles.' },
  { s: 'cas', q: 'Il exige un remboursement une fois parti.', r: ['Je refuse poliment', 'Je propose une remise au retour', 'Je vous laisse décider'], de: 'Parfois avec la menace d’un mauvais avis.', k: 'Remboursement après départ', d: 'On ne rembourse pas, mais dix pour cent s’il revient.' },
  { s: 'cas', q: 'Une urgence la nuit. Je préviens qui ?', r: ['Vous', 'Mateo, à la réception', 'Vous deux'], de: 'Fuite, panne, client malade.', k: 'Urgence', d: 'Mateo d’abord. S’il ne répond pas en cinq minutes, moi.' },
  { s: 'place', q: 'Le petit-déjeuner, c’est de quand à quand ?', r: ['7 h à 10 h', '8 h à 10 h 30'], de: 'Demandé 4 fois cette semaine', g: 'Vie sur place', k: 'Heure du petit-déjeuner', d: 'De sept heures et demie à dix heures.' },
  { s: 'place', q: 'On peut laisser ses bagages avant 14 h ?', r: ['Oui, gratuitement', 'Oui, payant', 'Non'], de: 'Demandé par Hugo ce matin', g: 'Arrivée et départ', k: 'Bagages avant 14 h', d: 'Oui, à la réception, dès huit heures.' },
  { s: 'place', q: 'Le wifi marche dans les chambres ?', r: ['Oui, partout', 'Seulement à la réception', 'Non'], de: 'Demandé 2 fois cette semaine', g: 'Vie sur place', k: 'Wifi dans les chambres', d: 'Oui, sauf dans les cabanes.' },
]
const OPTIONS = () => [['Dîner', 18000, 'par personne'], ['Excursion aux Salinas', 65000, 'par personne'], ['Départ tardif', 20000, 'par chambre'], ['Lit bébé', 0, 'offert']]
const REGLES = () => [
  ['Arrivée et départ', [['Arrivée', 'à partir de 14 h'], ['Départ', 'avant 11 h'], ['Arrivée tardive', 'possible, en prévenant']]],
  ['Réservation et paiement', [['Acompte', '30 % à la réservation'], ['Annulation', 'gratuite jusqu’à 15 jours avant'], ['Chambre gardée', '30 minutes après le lien']]],
  ['Enfants et animaux', [['Animaux', 'bienvenus'], ['Dortoir', 'à partir de 16 ans']]],
  ['Vie sur place', [['Petit-déjeuner', 'compris'], ['Parking', 'gratuit'], ['Silence', 'après 22 h']]],
]

let S
const neuf = () => ({
  pile: [{ s: APP.tabs[APP.debut || 0][0] }], sheet: null, toast: null, convs: enrichir(CONVS()), resas: RESAS(), equipe: EQUIPE(), modes: MODES(), options: OPTIONS(), regles: REGLES(), traits: TRAITS(), questions: QUESTIONS(), besoins: BESOINS(), bs: {}, photos: {}, jv: {}, fq: {}, te: teNeuf(),
  appli: null, toutes: false, series: {}, vues: [], entree: false, r: rNeuf(), g: gNeuf(), pays: null, filtreWA: '', bulleVue: false, extras: [], fils: {}, libre: { n: 0, m: '' }, cherchePaie: '',
  filtre: APP.filtre || 'act', boite: 'whatsapp', logos: false, jour: AUJ, mois: true, trad: { emily0: 1, emily1: 1 }, m: 0, choisi: {}, num: '', code: '', actif: true, fait: 0, clair: false, cherche: '', carte: 0, idee: 0,
  ob: { n: 0, p: 0, mode: 'prop', conn: ['whatsapp'], lus: CONVS().filter((c) => c.cat !== 'perso').map((c) => c.id), fini: false, fil: 0 }, cats: [],
  ask: [{ t: 'Bonjour Inés. Dites-moi ce que vous voulez faire.' }],
  log: [['9:41', 'A répondu à Emily', 'Petit-déjeuner et arrivée tardive', 'emily'], ['9:30', 'Lien envoyé à Sofía', `Acompte de ${fmt(57000)} · double retenue`, 'sofia'], ['9:21', 'Lien envoyé à Agustín', `Acompte de ${fmt(126000)} · cabane retenue`, 'agustin'], ['8:05', 'A répondu aux Torres', 'Heure d’arrivée et parking', 'torres'], ['7:47', 'A répondu à Lucas', 'Les chiens sont acceptés', 'lucas']],
})
/* Ce qui rend un fil vivant : un vocal, une photo, une note de Tino, comme dans un vrai téléphone */
function enrichir(l) {
  const c = (id) => l.find((x) => x.id === id)
  Object.entries(PSEUDO).forEach(([k, v]) => { c(k).pseudo = v })
  c('martina').msgs.push({ note: 'C’est votre dernière double ces nuits-là. Je vous laisse décider.' })
  c('ramon').msgs.push({ note: 'Client sur place : c’est vous qui envoyez.' })
  c('graciela').msgs.push({ note: 'Elle annule 10 jours avant. Votre règle dit 15 jours. À vous de voir.' })
  c('torres').msgs.splice(1, 0, { voc: '0:14', t: '¿Hay lugar para dejar el auto? Venimos con los chicos.', fr: 'Il y a de la place pour la voiture ? On vient avec les enfants.', h: '8:04' })
  c('agustin').msgs.unshift(...demandes('agustin', '9:14'))
  c('emily').busy = false
  c('emily').msgs.push({ me: 1, by: 'Tino', t: 'Hi Emily! Yes, breakfast is included, and arriving at 10 pm is no problem. Which dates do you have in mind?', fr: 'Bonjour Emily ! Oui, le petit-déjeuner est compris, et arriver à 22 h ne pose aucun problème. Quelles dates avez-vous en tête ?', h: '9:41' })
  c('emily').h = '9:41'
  const n = (h) => h === 'Hier' ? -1 : +h.split(':')[0] * 60 + +h.split(':')[1]
  return l.sort((a, b) => n(b.h) - n(a.h))
}
const cur = () => S.pile[S.pile.length - 1]
const conv = (id) => S.convs.find((c) => c.id === id) || filDe(id)
const resa = (id) => S.resas.find((r) => r.id === id)
/* L'ordre dans lequel on répond : le même sur l'accueil et quand on passe d'une personne à la suivante */
const ORDRE = ['martina', 'ramon', 'graciela', 'nora', 'ibarra', 'beatriz', 'mateus', 'tomas', 'lucia', 'chloe', 'gaston', 'sol', 'elena', 'bruno'], rang = (c) => (ORDRE.indexOf(c.id) + 1) || 99
const act = () => S.convs.filter((c) => c.cat === 'act').sort((a, b) => rang(a) - rang(b))
const last = (c) => [...c.msgs].reverse().find((m) => !m.sys && !m.note)
/* Une réservation peut prendre plusieurs chambres (Adrien, 29/12) : r.ch les liste, sinon c'est r.type. Toujours passer par chs, nomCh et prixNuit. */
const chs = (r) => r.ch || [r.type]
const parType = (l) => TYPES.map((t) => [t, l.filter((x) => x === t.id).length]).filter((x) => x[1])
const nomTypes = (l) => parType(l).map(([t, n]) => n > 1 ? `${n} ${t.pl.toLowerCase()}` : t.nom).map((x, i) => i ? x.toLowerCase() : x).join(' + ')
const nomCh = (r) => nomTypes(chs(r)), prixNuit = (r) => somme(chs(r), (t) => T[t].prix)
/** Les chambres prises ce jour-là : une réservation y revient autant de fois qu'elle a de chambres. */
const occ = (d, t) => S.resas.filter((r) => r.a <= d && d < r.b && r.st !== 'ann').flatMap((r) => chs(r).filter((x) => !t || x === t).map(() => r))
const libre = (a, b, t) => { let m = 9; for (let d = a; d < b; d++) m = Math.min(m, T[t].n - occ(d, t).length); return m }
const arr = (d) => S.resas.filter((r) => r.a === d && r.st !== 'bloc' && r.st !== 'ann')
const dep = (d) => S.resas.filter((r) => r.b === d && r.st !== 'bloc' && r.st !== 'ann')
const dus = () => S.resas.filter((r) => r.st === 'ok' && r.a <= AUJ && r.b > AUJ && r.paid < r.total)
const reste = (r) => Math.max(0, r.total - r.paid), trop = (r) => Math.max(0, r.paid - r.total)
/** L'acompte : 30 %, ou le montant choisi au crayon de « Nouvelle réservation » (r.ac). */
const acompte = (r) => r.ac ? Math.min(r.ac, r.total) : Math.round(r.total * .3)
const deDec = (r) => r.a <= 31, directs = () => S.resas.filter((r) => deDec(r) && (r.st === 'ok' || r.st === 'att')).length
/** Tino a déjà une histoire ici ? Pas avant l'embauche, ni le jour même. */
const vecu = () => S.ob.fini && !S.premier
const dureeTino = () => !S.ob.fini ? 's’installe' : S.actif ? 'au travail' : 'en pause' // dit aux lecteurs d'écran ; à l'œil, c'est son antenne
const auTravail = () => S.ob.fini && S.actif
const somme = (l, f) => l.reduce((n, x) => n + f(x), 0)
const encaisse = () => somme(S.resas.filter((r) => r.a <= 31), (r) => r.paid) + somme(S.extras, (x) => x.paid)
/** Ce que décembre doit encore rapporter : les réservations pas soldées (une option n’est pas due), et les liens envoyés hors réservation. */
const aRecevoir = () => S.resas.filter((r) => deDec(r) && !r.opt && r.st !== 'bloc' && r.st !== 'ann' && reste(r)), resteMois = () => somme(aRecevoir(), reste) + somme(extras('att'), reste)
const libres = (d) => TYPES.map((t) => [t, t.n - occ(d, t.id).length]).filter((x) => x[1] > 0)
const phraseLibre = (d) => { const r = libres(d); return r.length ? 'Il reste ' + r.map(([t, n]) => n === 1 ? t.art : `${n} ${t.pl.toLowerCase()}`).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.' : 'Tout est complet.' }
const ST = { ok: ['Confirmée', 'ok', 'check'], att: ['En attente', 'att', 'clock'], bloc: ['Bloquée', 'att', 'lock'], ann: ['Annulée', 'ann', 'x'] }
const motEtat = (r) => r.opt && r.st === 'att' ? `Option · ${dd(r.opt)}` : r.ferme ? 'Fermée' : r.st === 'bloc' ? `Prise sur ${CHAN[r.chan][0]}` : ST[r.st][0]
const etat = (r) => `<span class="etat-r ${ST[r.st][1]}">${ic(ST[r.st][2], 14, 2.6)}${motEtat(r)}</span>`
const sejour = (r) => `${nomCh(r)} · ${dd(r.a).replace(' déc.', r.b <= 31 ? '' : ' déc.')} → ${dd(r.b)}`
const nuits = (n) => `${n} nuit${n > 1 ? 's' : ''}`
const pers = (n) => `${n} pers.`
const statut = (c) => c.cat === 'perso' ? '' : c.resa && resa(c.resa) && resa(c.resa).st === 'ok' ? 'Réservé' : c.cat === 'pay' || (c.etape || 0) > 0 ? 'Intéressé' : 'Nouveau'
const pluriel = (n, un, des) => `${n} ${n > 1 ? des || un + 's' : un}`

/* ── Dessiner ── */
/** Les espaces françaises : jamais un « ? » seul à la ligne. */
const typo = (h) => h.replace(/>([^<]+)/g, (m, t) => '>' + t.replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (h|min|\$)(?![a-zé])/g, '$1\u00a0$2'))
const DEFILS = {}
function peindre() {
  if (poseDuo) poseDuo() // un glissement en cours se pose d'abord là où il en est
  const pos = {}; el.querySelectorAll('[data-sc]').forEach((n) => { pos[n.dataset.sc] = [n.scrollTop, n.scrollLeft] })
  const c = cur(), cle = cleEcran(c), meme = peindre.cle === cle
  // un onglet, ou l'écran d'où l'on vient, se retrouve là où on l'avait laissé
  if (peindre.cle) DEFILS[peindre.cle] = pos
  const garde = meme ? pos : (estTab(c.s) || peindre.retour) && DEFILS[cle] || {}; peindre.retour = false
  const t2 = c.s === 'ask' && tinoLa(), ong = t2 ? 'tino' : c.s // la conversation avec Tino est l'autre côté de son onglet (js/filtino.js)
  el.className = `v${V} s-${ong}${t2 ? ' sur-fil' : ''}` + (APP.nuit(c) ? ' nuit' : S.clair ? ' clair' : '') + (entree() ? ' entree' : '') + (serieIci() ? ' en-serie' : '')
  const f = (APP.ecrans[c.s] || COMMUN[c.s])
  const barre = t2 || S.pile.length === 1 && avecNav(c.s), nav0 = barre && el.querySelector(':scope>.nav')
  const ecran = typo((CADRE ? barreEtat(c) : '') + f(c.a)), dessus = typo((S.sheet ? `<div class="voile ${PAIENT.includes(S.sheet.k) ? 'leger' : ''}" data-a="fermer"></div><section class="feuille" role="dialog" aria-modal="true"><i class="poignee"></i>${feuille(S.sheet)}</section>` : '')
    + (S.toast ? `<div class="toast" role="status">${S.toast}</div>` : '') + (CADRE ? '<i class="fin"></i>' : ''))
  // la barre du bas n'est jamais recréée d'un onglet à l'autre : sa pastille glisse, et le doigt la garde
  if (nav0) { [...el.children].forEach((n) => { if (n !== nav0) n.remove() }); nav0.insertAdjacentHTML('beforebegin', ecran); nav0.insertAdjacentHTML('afterend', dessus); majNav(nav0, ong) } else el.innerHTML = ecran + (barre ? typo(APP.nav(ong)) : '') + dessus
  el.querySelectorAll('input,textarea').forEach((n) => { n.spellcheck = false; n.setAttribute('autocorrect', 'off') }) // ni souligné rouge, ni mot changé tout seul
  el.querySelectorAll('textarea').forEach(hauteur)
  el.querySelectorAll('[data-sc]').forEach((n) => { const p = garde[n.dataset.sc]; if (n.dataset.bas !== undefined) n.scrollTop = 1e6; else if (p) { n.scrollTop = p[0]; n.scrollLeft = p[1] } })
  el.querySelectorAll('[data-voir]').forEach((n) => { const z = !garde[n.dataset.sc] && n.querySelector(n.dataset.voir); if (z) n.scrollTop = z.offsetTop - n.clientHeight / 2 })
  const j = el.querySelector('[data-centre] .on'); if (j) { const b = j.closest('[data-centre]'); if (!garde[b.dataset.sc] || peindre.jour !== S.jour) b.scrollLeft = j.offsetLeft - b.clientWidth / 2 + j.clientWidth / 2 }
  peindre.cle = cle; peindre.jour = S.jour
  if (window.TINO) TINO.placer(el)
  if (APP.apres) APP.apres(c)
  if (c.s === 'chat') conv(c.a).msgs.forEach((m) => { delete m.neuf })
}
const barreEtat = () => `<div class="barre-etat" aria-hidden="true"><b>9:42</b><i></i><span><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.500" width="3" height="6.500" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" width="3" height="12" rx=".8"/></svg><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><path d="M8.500 2.300c2.300 0 4.400.9 6 2.400l1.100-1.200A10.300 10.300 0 0 0 8.500.6 10.300 10.300 0 0 0 1.400 3.500l1.100 1.200a8.700 8.700 0 0 1 6-2.400Zm0 3.600c1.400 0 2.600.5 3.500 1.400l1.200-1.200a6.700 6.700 0 0 0-9.400 0L5 7.300c.9-.9 2.100-1.400 3.500-1.400Zm0 3.500c-.7 0-1.300.3-1.700.7l1.700 1.800 1.700-1.800c-.4-.4-1-.7-1.700-.7Z"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="9" rx="2.500" fill="currentColor"/><path d="M25 4.500v4c.8-.3 1.400-1.100 1.400-2s-.6-1.700-1.400-2Z" fill="currentColor" opacity=".5"/></svg></span></div>`
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
function bouge(dir, f) {
  if (!document.startViewTransition || calme || document.hidden || Q.has('fixe')) { f(); peindre(); return }
  document.documentElement.dataset.dir = dir
  document.startViewTransition(() => { f(); peindre() }).finished.catch(() => {})
}
const estTab = (s) => APP.tabs.some((t) => t[0] === s)
const go = (s, a) => { S.idee = 0; if (s === 'resa') s = 'client'; if (COTES.includes(s) && versClient(s, a) || versTino(s)) return; const top = estTab(s) && !a; if (top && cur().s === s && S.pile.length === 1) { if (s === 'discussions' && !entree()) { ACT.logos(); return } const n = el.querySelector('[data-sc]'); if (n) n.scrollTo({ top: 0, behavior: 'smooth' }); return } if (top && !S.sheet && S.pile.length === 1 && avecNav(cur().s) && avecNav(s)) { passerOnglet(s); return } bouge(top ? 'fondu' : 'avant', () => { S.sheet = null; if (top) S.pile = [{ s }]; else S.pile.push({ s, a }) }) }
/* Venu de l'autre côté d'une fiche client, on y revient d'abord */
const back = () => cur().s === 'ask' && !S.sheet && S.pile.length > 1 && S.pile[S.pile.length - 2].s === 'tino' && versTino('tino') ? null : cur().de && cur().de !== cur().s && !S.sheet ? glisserVers(COTES.indexOf(cur().de)) : bouge('arriere', () => { S.sheet = null; peindre.retour = true; if (S.pile.length > 1) S.pile.pop(); else S.pile = [{ s: APP.tabs[0][0] }] })
const ouvrir = (k, a) => bouge('feuille', () => { if (k === 'modifier') S.edit = null; S.sheet = { k, a } })
const fermer = (puis) => { bouge('feuille', () => { S.sheet = null; S.neuve = null }); if (puis) setTimeout(puis, 320) }
/** On est déjà dans la conversation de quelqu'un d'autre : ce qui arrive à celui-ci ne doit pas y fermer le clavier. */
const ailleurs = (c) => cur().s === 'chat' && cur().a !== c.id
/** Repeindre sans gêner quelqu'un qui écrit. */
const doux = (c) => { if (c && ailleurs(c)) return; if (poseDuo) { setTimeout(doux, 200, c); return } const f = document.activeElement; if (f && f.matches && f.matches('textarea,input') && f.value) return; peindre() }
let tt
function dire(t, annuler, c) { S.toast = `<span>${t}</span>${annuler ? '<button data-a="annuler">Annuler</button>' : ''}`; if (c && ailleurs(c)) { const n = el.querySelector('.toast'); if (n) n.remove(); el.insertAdjacentHTML('beforeend', typo(`<div class="toast" role="status">${S.toast}</div>`)) } else peindre(); clearTimeout(tt); tt = setTimeout(() => { S.toast = null; S.defait = null; const n = el.querySelector('.toast'); if (n) n.remove() }, annuler ? 4200 : 2800) }

/* ── Les conversations ── */
function repond(c, t, fr, ms, puis) { setTimeout(() => { c.tape = true; doux(c); setTimeout(() => { c.tape = false; if (t) c.msgs.push({ t, fr, h: '9:42', neuf: 1 }); c.h = '9:42'; if (puis) puis(); doux(c) }, 1500) }, ms) }
/** Une proposition corrigée reste une proposition : Tino garde le fil. Un message écrit de zéro, c'est l'hôtelier qui prend la main. */
function envoyer(id, texte, i) {
  const c = conv(id), n = i !== undefined ? i : c.drafts && S.choisi[id] !== undefined ? S.choisi[id] : -1, d = n >= 0 ? c.drafts[n] : null, m = d ? (texte && texte !== d.t ? { t: texte, pay: d.pay } : { ...d }) : { t: (texte || '').trim() }
  if (!m.t) return
  adopte(c)
  const avant = { msgs: [...c.msgs], drafts: c.drafts, cat: c.cat, nb: c.nb, why: c.why, main: c.main, etape: c.etape }
  c.msgs.push({ me: 1, by: 'Inés', t: m.t, fr: m.fr, h: '9:42', pay: m.pay, neuf: 1 })
  c.h = '9:42'; c.nb = 0; S.idee = 0; S.fait++; delete S.choisi[id]
  const suite = c.etape || 0
  // écrire soi-même, c'est prendre la main : Tino se tait ici. Envoyer sa proposition la lui laisse.
  if (!d && c.cat !== 'perso' && !c.main && !entree()) { c.main = true; c.etapeMain = 1; c.msgs.push({ sys: 'Vous avez la main. Tino ne répond plus ici.', rendre: 1, neuf: 1 }) }
  c.drafts = null
  let annule = false, enchaine = false
  S.defait = () => { annule = true; Object.assign(c, avant); serieAnnule(c); if (enchaine) { const e = { s: 'chat', a: id }; bouge('arriere', () => { S.sheet = null; if (S.pile.length > 1) S.pile[S.pile.length - 1] = e; else S.pile.push(e) }) } else peindre() }
  const apres = () => {
    if (annule) return
    if (id === 'martina' && suite === 0 && d) {
      c.cat = 'tino'; c.etape = 1
      repond(c, '¡Dale, reservala! 🙌', 'D’accord, réservez-la !', 0, () => {
        c.cat = 'act'; c.nb = cur().s === 'chat' && cur().a === id ? 0 : 1; c.why = 'Elle a dit oui'; c.whyLong = 'La double sera gardée 30 minutes, le temps du paiement.'
        c.msgs.push({ note: 'Elle dit oui. Le lien garde la double 30 minutes. Elle est confirmée une fois payée.', neuf: 1 })
        c.drafts = [{ t: '¡Genial! Te dejo el link de la seña. Apenas se acredita, la habitación queda confirmada.', fr: 'Super ! Voici le lien de l’acompte. Dès qu’il est reçu, la chambre est confirmée.', pay: 57000 }]
      })
    } else if (id === 'martina' && suite === 1 && d) {
      c.etape = 2; c.cat = 'pay'
      S.resas.push({ id: 'martina', name: c.name, type: 'dbl', a: 20, b: 22, pers: 2, total: 190000, paid: 0, chan: 'whatsapp', st: 'att', photo: c.photo, conv: 'martina' }); c.resa = 'martina'
      c.msgs.push({ sys: 'Double retenue 30 minutes', neuf: 1 }); doux(c)
      repond(c, 'Listo, ya pagué ✅', 'C’est bon, j’ai payé.', 1400, () => {
        const r = resa('martina'); r.st = 'ok'; r.paid = acompte(r); c.cat = 'tino'
        c.msgs.push({ sys: 'Acompte reçu, réservation confirmée', neuf: 1 }); if (S.actif) c.msgs.push({ me: 1, by: 'Tino', t: '¡Recibido, Martina! Te esperamos el domingo 20 desde las 14 h.', fr: 'Bien reçu, Martina ! On vous attend dimanche 20 dès 14 h.', h: '9:42', neuf: 1 })
        S.log.unshift(['9:42', 'Martina a payé l’acompte', `${fmt(r.paid)} · double confirmée`, 'martina'])
        dire('Martina a payé l’acompte. C’est confirmé.', false, c)
      })
    } else {
      if (c.cat !== 'perso') c.cat = 'tino'
      if (id === 'ramon') repond(c, '¡Gracias, un genio! 🙏', 'Merci, vous êtes au top !', 300)
      if (id === 'graciela') repond(c, 'Muchísimas gracias Inés, qué alivio ❤️', 'Merci infiniment Inés, quel soulagement.', 300)
      if (c.rep) { repond(c, ...c.rep, 300); c.rep = null }
      doux(c)
    }
  }
  setTimeout(apres, 4300)
  if (c.cat === 'act') c.cat = 'tino'
  dire('Envoyé', true)
  // parti de l'accueil, on répond à la chaîne, comme des stories (Adrien, 29/12) : le temps de voir partir sa réponse, et la personne suivante arrive
  if (avant.cat === 'act' && !entree() && S.pile.length === 2 && S.pile[0].s === 'accueil' && cur().s === 'chat') {
    const page = cur(), passe = () => {
      if (annule || cur() !== page || page.s !== 'chat' || S.sheet || texteDe('.saisie textarea')) return
      if (poseDuo) { setTimeout(passe, 200); return }
      enchaine = true; const n = suivant(c)
      if (S.toast && S.defait) S.toast = `<span>${n ? `Envoyé à ${prenom(c)}` : 'Tout le monde a sa réponse'}</span><button data-a="annuler">Annuler</button>`
      if (n) bouge('avant', () => { S.pile[1] = { s: 'chat', a: n.id } }); else bouge('arriere', () => { peindre.retour = true; S.pile.pop() })
    }
    setTimeout(passe, serieFinie() ? 1900 : 900) // la série est finie : on laisse voir le check
  }
}
/** À qui répondre ensuite : la même appli d'abord, dans l'ordre de l'accueil, puis les autres. */
const suivant = (c) => { const l = act().filter((x) => x !== c), m = l.filter((x) => x.chan === c.chan), q = m.length ? m : l; return q.find((x) => rang(x) > rang(c)) || q[0] }

const texteDe = (sel) => { const z = el.querySelector(sel); return z ? z.value.trim() : '' }
function envoiLien(c, r, somme) { adopte(c); remplace(c); c.msgs.push({ me: 1, by: 'Inés', t: somme ? 'Te dejo el link de pago 🙌' : 'Te dejo el link de la seña. Apenas se acredita, queda confirmada 🙌', fr: somme ? 'Voici le lien de paiement.' : 'Voici le lien de l’acompte. Dès qu’il est reçu, c’est confirmé.', h: '9:42', pay: somme || acompte(r), pour: motifLien(r, somme || acompte(r)), neuf: 1 }); c.h = '9:42'; r.lien = '9:42'; r.opt = 0; return c.msgs[c.msgs.length - 1] }
/* Ce que paie un lien, écrit sur sa carte */
const motifLien = (r, n) => n === reste(r) ? 'Reste à payer' : r.st === 'att' && n === acompte(r) ? 'Acompte' : `${nomCh(r)} · ${nuits(r.b - r.a)}`
const retenir = (t, v, ou = 'Vos consignes') => { let g = S.regles.find((x) => x[0] === ou); if (!g) S.regles.push(g = [ou, []]); g[1].push([t, v]) }
/* La rencontre avec Tino ne se rejoue pas à chaque ouverture */
const vu = (v) => { try { if (v === undefined) return localStorage.getItem('roomz-mayeul-vu3') === '1'; if (v) localStorage.setItem('roomz-mayeul-vu3', '1'); else localStorage.removeItem('roomz-mayeul-vu3') } catch (e) {} return false }
/** Le code est bon : on arrive dans l'app. */
const entrer = () => { clearTimeout(APP.tc); if (!['num', 'code'].includes(cur().s)) return; bouge('avant', () => { S.sheet = null; S.pile = [{ s: vu() ? APP.tabs[APP.debut || 0][0] : 'discussions' }]; S.entree = !vu(); S.code = ''; S.num = ''; if (S.entree) setTimeout(() => dire('WhatsApp connecté'), 450) }) }
const ACT = {
  // « Passer » saute tout l'onboarding : l'accueil, Tino déjà installé
  passer: () => { clearTimeout(APP.tc); vu(1); bouge('fondu', () => { S = { ...neuf(), clair: S.clair }; S.ob = { ...S.ob, fini: true, n: 5, conn: [...CONNECT] } }) },
  onboarding: () => { vu(0); bouge('fondu', () => { S = { ...neuf(), clair: S.clair, pile: [{ s: 'num' }] } }) },
  go: (x) => { const [s, a] = x.split(':'); go(s, a) }, back, fermer: () => fermer(), annuler: () => { const f = S.defait; S.toast = null; S.defait = null; clearTimeout(tt); if (f) f() },
  sheet: (x) => { const [k, ...a] = x.split(':'); if (k === 'encaisser') { S.mont = null; ficheDerriere(a[0]) } ouvrir(k, a.join(':')) },
  // les fils
  idee: (x) => { const [id, i] = x.split(':'); envoyer(id, null, +i) },
  envoie: (id) => { const v = texteDe('.saisie textarea'); if (!v) return; const c = conv(id), i = S.choisi[id], corrige = i !== undefined && c.drafts && c.drafts[i].t !== v; envoyer(id, v); if (corrige) dire('Correction apprise.') },
  corrige: (x) => { const [id, i] = x.split(':'); if (cur().s !== 'chat') { S.pile.push({ s: 'chat', a: id }); S.sheet = null } S.choisi[id] = +i; peindre(); const z = el.querySelector('.saisie textarea'); if (z) { z.value = conv(id).drafts[i].t; hauteur(z); plein(z); z.focus() } },
  trad: (k) => { S.trad[k] = !S.trad[k]; peindre() },
  main: (id) => { const c = conv(id); c.main = !c.main; c.msgs = c.msgs.filter((m) => !m.rendre && !m.repris) /* une seule ligne à la fois, même en hésitant */; c.msgs.push(c.main ? { sys: 'Vous avez la main. Tino ne répond plus ici.', rendre: 1, neuf: 1 } : { sys: 'Tino a repris la conversation', repris: 1, neuf: 1 }); if (S.sheet) S.sheet = null; peindre() },
  ranger: (x) => { const [id, cat] = x.split(':'); const c = conv(id); adopte(c); c.cat = cat; if (cat === 'perso') c.nb = 0; fermer(() => dire(cat === 'perso' ? `${esc(c.name)} est dans Perso. Tino n’y répond pas.` : `Tino s’occupe de ${esc(c.name)}.`)) },
  filtre: (f) => { S.filtre = f; peindre() },
  categorie: () => { const v = texteDe('#cat'); if (!v) return; S.cats.push(v); fermer(() => { S.filtre = 'c:' + v; dire(`Catégorie « ${esc(v)} » créée.`) }) },
  resolu: (id) => { const c = conv(id); c.cat = 'tino'; c.nb = 0; S.fait++; dire('Réglé.') },
  // calendrier : le reste est dans glisse.js
  creer: (how) => {
    gardeNeuve()
    const { a, b } = S.neuve, opt = how === 'opt' ? finOpt(S.neuve) : 0, ch = chN(S.neuve), sup = supNeuve(S.neuve), tel = S.neuve.tel, nom = S.neuve.nom || tel, chez = S.neuve.fil; if (!tient(ch, a, b)) return
    if (!nom) { const z = el.querySelector('#quic, #nom'); if (z) z.focus(); dire('Il manque le client.'); return }
    const total = prixNeuve(S.neuve), c = S.neuve && S.neuve.conv && conv(S.neuve.conv), r = { id: 'n' + S.resas.length, name: nom, type: ch[0], ch, a, b, pers: persNeuve(S.neuve), total, sup, opt, paid: how === 'esp' ? total : 0, chan: c ? c.chan : 'whatsapp', st: how === 'esp' ? 'ok' : 'att', photo: c ? c.photo : '', conv: c ? c.id : undefined, tel }
    // un lien au montant changé : au-delà du prix, la différence est un supplément, comme dans Encaisser
    const ac = how === 'lien' && S.neuve && S.neuve.ac; if (ac) { r.ac = ac; if (ac > total) { r.total = ac; r.sup = [...sup, ['Ajustement', ac - total]] } }
    S.resas.push(r); S.jour = +a; S.m = moisDe(+a); S.neuve = null
    // une demande qui attend une réponse attend toujours, sauf si l'on réserve depuis sa conversation
    const range = (k) => { if (chez || c.cat !== 'act') { c.drafts = null; c.cat = k } }
    if (c) { const v = resa(c.resa); if (v && !v.conv) v.conv = c.id; c.resa = r.id; if (how === 'lien') { envoiLien(c, r, acompte(r) < r.total ? 0 : r.total); range('pay') } else if (opt) { adopte(c); c.msgs.push({ me: 1, by: 'Inés', ...motOption(r), h: '9:42', neuf: 1 }); c.h = '9:42'; range('tino') } } else if (how === 'lien') r.lien = '9:42'
    fermer(() => dire(how === 'esp' ? `Réservé et payé. ${nomCh(r)} pour ${esc(nom)}.` : opt ? `Option posée, ${opt === AUJ ? 'jusqu’à ce soir' : `jusqu’au ${numero(opt)}`}.` : `Lien envoyé. ${ch.length > 1 ? 'Les chambres sont gardées' : 'La chambre est gardée'} 30 minutes.`))
  },
  confirme: (id) => { const r = resa(id); r.st = 'ok'; r.opt = 0; dire('Réservation confirmée.') },
  bloquer: () => { const { a, b } = S.neuve, ch = chN(S.neuve); if (!tient(ch, a, b)) return; for (const t of ch) S.resas.push({ id: 'f' + S.resas.length, name: 'Fermée', type: t, a, b, pers: 0, total: 0, paid: 0, chan: 'site', st: 'bloc', ferme: 1, photo: '' }); S.jour = +a; S.m = moisDe(+a); fermer(() => dire(`${nomTypes(ch)} : fermé du ${dd(a)} au ${dd(b)}`)) },
  reserver: (id) => { const c = conv(id), v = { martina: { t: 'dbl', a: 20, b: 22 } }[id] || neuveDu(AUJ); S.neuve = { ...v, nom: c.name, conv: id, fil: 1 }; ouvrir('creer') },
  // chambres et options : on touche une case pour choisir ou changer, « + » en ajoute une, la croix la retire
  choisir: (x) => { gardeNeuve(); ouvrir('choisir', x) },
  choisi: (x) => { const [k, i, v] = x.split(':'), l = [...(k === 'ch' ? chN(S.neuve) : optN(S.neuve))]; l[+i] = k === 'ch' ? v : +v; S.neuve = { ...S.neuve, [k]: l, ac: 0 }; ouvrir(feuilleN()) },
  retire: (x) => { const [k, i] = x.split(':'); gardeNeuve(); S.neuve = { ...S.neuve, [k]: (k === 'ch' ? chN(S.neuve) : optN(S.neuve)).filter((_, j) => j !== +i), ac: 0 }; peindre() },
  // réservations
  checkin: (id) => { const r = resa(id); r.in = !r.in; dire(r.in ? 'Arrivée notée.' : 'Arrivée annulée.') },
  encaisse: (x) => {
    const [id, how] = x.split(':'), r = resa(id), avant = { opt: r.opt, paid: r.paid, st: r.st, total: r.total, sup: r.sup }, du = aEncaisser(r)
    if (how === 'esp') { payer(r); fermer(() => { S.defait = () => { Object.assign(r, avant); peindre() }; dire(`Encaissé ${fmt(du)}`, true) }) } else { const c = convDe(r); if (c) { const m = envoiLien(c, r, r.st === 'att' && du === acompte(r) && du < r.total ? 0 : du); m.suivi = 1; paieBientot(c, m, () => r.st !== 'ann' && reste(r), () => payer(r, m.pay)) } r.lien = '9:42'; S.mont = null; fermer(() => dire('Lien envoyé. On attend le paiement.')) }
  },
  supplement: (x) => { const [id, i] = x.split(':'), r = resa(id), o = S.options[+i], n = !o[1] ? 1 : /personne/.test(o[2]) ? r.pers : /chambre/.test(o[2]) ? chs(r).length : 1; r.total += o[1] * n; r.sup = [...(r.sup || []), [o[0], o[1] * n, n]]; fermer(() => dire(`${o[0]} ajouté. Il reste ${fmt(reste(r))} à payer.`)) },
  // on essaie dans la feuille, rien ne change avant « Enregistrer »
  modif: (x) => { const [id, k, v] = x.split(':'), r = resa(id), e = S.edit && S.edit.id === id ? S.edit : (S.edit = { id, b: r.b, pers: r.pers }), n = +v; if (k === 'p') e.pers = Math.max(1, Math.min(somme(chs(r), (t) => T[t].pers), e.pers + n)); else { const b = e.b + n; if (b <= r.a) return; if (b > r.b && !tient(chs(r), r.b, b)) { dire('Complet la nuit suivante.'); return } e.b = b } peindre() },
  prevenir: (id) => { const r = resa(id), e = S.edit; if (e && e.id === id) { r.total += (e.b - r.b) * prixNuit(r); r.b = e.b; r.pers = e.pers } S.edit = null; fermer(() => dire('Modifié. Le voyageur est prévenu.')) },
  annuleresa: (id) => { const r = resa(id); r.st = 'ann'; fermer(() => dire('Réservation annulée. La chambre est de nouveau libre.')) },
  // Tino
  ask: (t) => demander(t), dicter: () => { const v = texteDe('#q'); if (v) { el.querySelector('#q').value = ''; demander(v) } else ouvrir('vocal') },
  vocalfin: () => { S.sheet = null; demander('Fais-moi les comptes') },
  carla: () => { const r = resa('carla'); if (r.b === 23) { r.b = 24; r.total += T.dbl.prix; S.ask.push({ neuf: 1, t: `C’est fait. Il reste ${fmt(T.dbl.prix)} à encaisser. Carla est prévenue sur WhatsApp.` }); S.log.unshift(['9:42', 'Séjour de Carla prolongé', 'Double · jusqu’au 24 déc.', '']) } peindre() },
  mode: (i) => { const m = S.modes[+i]; if (m[2] < 0) { dire('Celle-ci reste toujours à vous.'); return } m[2] = m[2] ? 0 : 1; accorde(+i); peindre() },
  actif: () => { S.actif = !S.actif; dire(S.actif ? 'Tino répond à nouveau.' : 'Tino est en pause. Vous répondez à tout.') },
  detail: () => { S.ob.det = !S.ob.det; peindre() },
  lire: (id) => { const l = S.ob.lus, i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); peindre() },
  ob: (d) => { const o = S.ob; if (o.ana && +d < 0) { o.ana = null; peindre(); return } o.ana = null; if (o.n === 0 && !APP.obListe && +d > 0 && o.p < PHRASES.length) o.p++; else if (o.n === 0 && +d < 0 && o.p > 0) o.p--; else { if (o.n === 3 && +d > 0 && !o.modeOk) appliqueMode(); if (o.n === 1 && +d > 0) o.lus = obConvs().map((c) => c.id); o.n = Math.max(0, Math.min(5, o.n + +d)); if (o.n === 0) o.p = PHRASES.length } S.idee = 0; if (o.n === 5 && +d > 0) setTimeout(() => window.TINO && TINO.jouer('content', 2600), 60); peindre() },
  obva: (n) => { S.ob.n = +n; S.ob.p = 0; S.idee = 0; peindre() },
  embaucher: () => { vu(1); S.entree = false; peindre.cle = ''; S.log = [['9:42', 'A commencé à travailler', 'Son premier jour', '']]; S.ob.fini = true; S.ob.n = 5; S.premier = true; S.convs.forEach((c) => c.msgs.forEach((m) => { if (m.by === 'Tino') m.by = 'Inés' })); bouge('fondu', () => { S.pile = [{ s: 'tino' }] }); setTimeout(() => dire('Tino est au travail.'), 350) },
  autreidee: () => { S.idee = (S.idee + 1) % 3; peindre() },
  revoir: () => { vu(0); S.ob = { ...S.ob, ana: null, n: 0, p: 0, fini: false, tard: false }; bouge('fondu', () => { S.pile = [{ s: 'tino' }] }) },
  // l'hôtel
  acces: (x) => { const [id, i] = x.split(':'), m = S.equipe.find((e) => e.id === id); if (id === 'ines') { dire('La propriétaire garde tous les accès.'); return } m.acc[+i] = m.acc[+i] ? 0 : 1; m.role = (Object.entries(ROLES).find(([, v]) => v.join() === m.acc.join()) || ['Sur mesure'])[0]; peindre() },
  role: (x) => { const [id, r] = x.split(':'), m = S.equipe.find((e) => e.id === id); m.role = r; m.acc = [...ROLES[r]]; peindre() },
  inviter: () => { const v = texteDe('#inv'); if (!v) return; S.equipe.push({ id: 'e' + S.equipe.length, name: v, role: 'Réception', photo: '', acc: [...ROLES['Réception']], actif: 0 }); fermer(() => dire('Invitation envoyée sur WhatsApp.')) },
  prix: (x) => { const [id, v] = x.split(':'); T[id].prix = Math.max(5000, T[id].prix + +v); peindre() },
  regle: () => { const v = texteDe('#regle'); if (!v) return; S.compris = v; peindre() },
  regleok: () => { retenir(S.compris, ''); S.compris = null; fermer(() => dire('Règle notée. Tino l’applique.')) },
  copier: () => dire('Lien copié.'), clair: () => { S.clair = !S.clair; peindre() },
  chercher: () => {},
  voix: (id) => { const c = conv(id); adopte(c); fermer(() => { c.msgs.push({ me: 1, by: 'Inés', voc: '0:06', t: 'Dale, ahora te confirmo.', fr: 'D’accord, je vous confirme tout de suite.', h: '9:42', neuf: 1 }); if (!c.main && c.cat !== 'perso' && !entree()) { c.main = true; c.msgs.push({ sys: 'Vous avez la main. Tino ne répond plus ici.', rendre: 1, neuf: 1 }) } c.drafts = null; if (c.cat === 'act') c.cat = 'tino'; dire('Vocal envoyé') }) }, rien: () => dire('Pas dessiné dans cette maquette.'),
  // connexion
  touche: (k) => { const l = S.pile.length && cur().s === 'code'; if (l) { S.code = k === 'x' ? S.code.slice(0, -1) : (S.code + k).slice(0, 6); if (S.code.length === 6) setTimeout(entrer, 450) } else S.num = k === 'x' ? S.num.slice(0, -1) : (S.num + k).replace(/^0/, '').slice(0, tailleNum()); peindre() },
  sortir: () => bouge('arriere', () => { S.sheet = null; S.pile = [{ s: 'num' }] }), reset: () => { ACT.passer(); setTimeout(() => dire('Tout est remis à zéro.'), 350) },
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [f, ...x] = b.dataset.a.split(' '); if (ACT[f]) { e.preventDefault(); ACT[f](x.join(' ')) } })
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && S.sheet) fermer()
  if (e.key !== 'Enter' || e.shiftKey) return
  if (e.target.id === 'q') { e.preventDefault(); ACT.dicter() }
  if (e.target.dataset && e.target.dataset.entree) { e.preventDefault(); const [f, ...x] = e.target.dataset.entree.split(' '); ACT[f](x.join(' ')) }
})
/* La barre de saisie : le bouton vert remplace le micro dès qu'on écrit */
const plein = (z) => { const s = z.closest('.saisie'); if (s) s.classList.toggle('ecrit', !!z.value.trim()) }
const hauteur = (z) => { if (!z.value) { z.style.height = ''; return } z.style.height = 'auto'; z.style.height = Math.min(z.scrollHeight, 150) + 'px' }
document.addEventListener('input', (e) => {
  const z = e.target
  if (z.matches('textarea')) { hauteur(z); plein(z) }
  if (z.id === 'cherche') { S.cherche = z.value; const l = el.querySelector('#resultats'); if (l) l.innerHTML = resultats(z.value) }
  if (z.id === 'qui') { S.cherchePaie = z.value; majPaie() }
  if (z.id === 'cmd' && APP.commandes) { const l = el.querySelector('#commandes'); if (l) l.innerHTML = APP.commandes(z.value) }
})
/* La page qui montre les quatre téléphones commande les écrans par message. */
addEventListener('message', (e) => {
  const m = e.data; if (e.origin !== location.origin || !m || !m.ecran) return
  if (m.ecran === 'neuf') { S = neuf(); peindre(); return }
  if (m.ecran === 'clair') { ACT.clair(); return }
  aller(m.ecran)
})
function aller(x) {
  const [s, a, b] = x.replace(/^resa:/, 'client:').split(':'); S.sheet = null; S.toast = null; S.entree = false
  if (s === 'entree' || s === 'rencontre') { S.entree = true; S.pile = [{ s: 'discussions' }]; peindre(); if (s === 'rencontre') ouvreRencontre(); return }
  if (s === 'num' || s === 'code') { vu(0); S.pile = [{ s: 'num' }, ...(s === 'code' ? [{ s }] : [])]; peindre(); return }
  if (s === 'profil') S.premier = false
  if (s === 'ob') { S.ob = { ...S.ob, fini: false, tard: false, n: +(a || 0), p: +(b || 0), conn: +(a || 0) > 1 ? [...CONNECT] : ['whatsapp'] }; S.pile = [{ s: 'tino' }] } else if (s === 'profil') { S.ob = { ...S.ob, fini: true, n: 5, conn: [...CONNECT] }; S.pile = APP.ecrans.profil ? [{ s: 'tino' }, { s: 'profil' }] : [{ s: 'tino' }] }
  else if (s === 'pret') { vu(1); S.ob = { ...S.ob, fini: true, n: 5, conn: [...CONNECT] }; S.pile = [{ s: APP.tabs[APP.debut || 0][0] }] } // l'accueil, Tino déjà installé
  else if (s === 'debut') S.pile = [{ s: APP.tabs[APP.debut || 0][0] }]
  else if (s === 'f') { S.pile = [{ s: 'accueil' }]; S.sheet = { k: a, a: b } } else S.pile = estTab(s) && !a ? [{ s }] : [{ s: APP.tabs[APP.debut || 0][0] }, { s, a }]
  peindre()
}
addEventListener('tino-pret', () => { if (S) TINO.placer(el) })
