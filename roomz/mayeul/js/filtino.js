/* Parler à Tino : le chat de la maquette 1 (« Solde »), choisi avec Mayeul le 29/12, à la place de la conversation façon WhatsApp.
   C'est la même conversation partout : l'onglet Tino, l'accueil et les réglages ouvrent `ask`. Tino n'est plus épinglé dans Discussions (Adrien, 30/12). */
/* Les suggestions, dans l'ordre d'Adrien (29/12). La dernière pousse à en dire le plus possible à Tino. Avec une action, on y va tout droit ; sinon c'est une question. */
const SUGG = [['Qui arrive aujourd’hui ?'], ['Teste mon style d’écriture', 'go style'], ['Fais-moi les comptes'], ['Continuer à te former', 'former']]
const sugg = (k = '') => SUGG.map(([t, a]) => `<button class="${k}" data-a="${!a ? `ask ${esc(t)}` : S.ob.fini ? a : 'reprendre'}">${t}</button>`).join('')

/* « Fais-moi les comptes » (Adrien, 29/12) : le mois, puis ceux qui n'ont pas tout payé. En retard : partis sans avoir tout réglé, le plus ancien d'abord. À venir : les autres.
   Rien n'est écrit en dur : les mêmes sommes que la page « Décembre », les fiches et Encaisser. */
const CPT = 3 // au-delà, « Voir tout »
const retards = () => aRecevoir().filter((r) => r.b < AUJ).sort((a, b) => a.b - b.b)
const aVenir = () => aRecevoir().filter((r) => r.b >= AUJ).sort((a, b) => a.a - b.a)
const liDu = (r, s, ds) => li({ av: ava(r, 44), t: esc(r.name), s, d: fmt(reste(r)), ds, a: `sheet encaisser:${r.id}` })
const groupeC = (t, l, k = '') => l.length ? `<div class="carte"><div class="cpt-t ${k}"><span>${t}</span><b>${fmt(somme(l, reste))}</b></div>` : ''
function comptes() {
  const e = encaisse(), d = resteMois(), l = retards(), v = aVenir(), x = extras('att'), n = S.cpt ? v.length : CPT
  return `<div class="carte pad cpt-m"><div class="cpt-l"><span><small>Encaissé en décembre</small><b class="f2">${fmt(e)}</b></span></div><div class="cpt-b" role="img" aria-label="${Math.round(e / (e + d || 1) * 100)} % encaissé"><i style="width:${e / (e + d || 1) * 100}%"></i></div><div class="cpt-l"><small>Reste à recevoir</small><b>${fmt(d)}</b></div></div>
    ${l.length ? groupeC('En retard', l, 'rouge') + l.map((r) => liDu(r, `Départ le ${dd(r.b)}`, `<span class="rouge">${pluriel(AUJ - r.b, 'jour')}</span>`)).join('') + '</div>' : ''}
    ${v.length ? groupeC('À venir', v) + v.slice(0, n).map((r) => liDu(r, ou(r), r.st === 'att' ? '<span class="ambre">Lien envoyé</span>' : 'à payer')).join('') + (v.length > CPT ? `<button class="cpt-v" data-a="cpt">${S.cpt ? 'Réduire' : `Voir les ${v.length}`}</button>` : '') + '</div>' : ''}
    ${x.length ? carte(x.map(liExtra)) : ''}`
}
const motComptes = () => { const n = retards().length; return `Voici décembre. ${n ? `${pluriel(n, 'client')} ${n > 1 ? 'sont partis' : 'est parti'} sans tout payer.` : 'Personne n’est en retard.'}` }
/** Le client dont on parle : un mot de son nom suffit, sans accent. */
const clientDit = (l) => { const m = sansAccent(l).split(/[^a-z]+/).filter((x) => x.length > 3 && !['familia', 'grupo', 'club'].includes(x)); return S.resas.find((r) => r.st !== 'bloc' && r.st !== 'ann' && sansAccent(r.name).split(' ').some((n) => m.includes(n))) }
function repliquer(l) {
  l = l.toLowerCase().replace(/'/g, '’'); const j = /demain/.test(l) ? AUJ + 1 : AUJ, q = j === AUJ ? 'aujourd’hui' : 'demain', r = clientDit(l)
  if (/laisse|annule|non merci/.test(l)) return { t: 'D’accord, je n’y touche pas.' }
  if (/prolong/.test(l) && (!r || r.id === 'carla')) return resa('carla').b >= 24 ? { t: 'C’est déjà fait : Carla part le 24.' } : { t: 'Carla Núñez resterait jusqu’au jeudi 24. La double est libre. Je le fais et je la préviens ?', card: 'carla' }
  if (r) return { t: `${r.name} : ${sejour(r).replace(/\.$/, '')}. ${reste(r) ? `Il reste ${fmt(reste(r))} à payer.` : 'Tout est payé.'}`, lien: ['Ouvrir sa fiche', `go client:${r.id}`, 'user'] }
  if (/compte|compta|bilan|retard|impay/.test(l)) return { t: motComptes(), card: 'comptes' }
  if (/style|comme moi/.test(l)) return { t: 'Écrivez-moi comme un client, je réponds comme vous. Vous corrigez.', lien: ['Tester mon style', 'go style', 'edit'] }
  if (/\bform(er|ation|e)\b|apprend/.test(l)) return { t: aFormer().length ? `Avec plaisir. Il me reste ${pluriel(manque().length, 'question')}.` : 'Vous m’avez déjà tout dit. Je vous redis si j’ai un doute.', lien: ['Continuer à te former', S.ob.fini ? 'former' : 'reprendre', 'sparkles'] }
  if (/arriv/.test(l)) return arr(j).length ? { t: `${pluriel(arr(j).length, 'arrivée')} ${q}, dès 14 h.`, card: 'arr', j } : { t: `Personne n’arrive ${q}.` }
  if (/part|départ/.test(l)) return dep(j).length ? { t: `${pluriel(dep(j).length, 'départ')} ${q}, avant 11 h.`, card: 'dep', j } : { t: `Personne ne part ${q}.` }
  if (/samedi|reste|place|libre|dispo/.test(l)) { const d = /ce soir|aujourd/.test(l) ? AUJ : 19; return { t: `${quand(d)}, ${occ(d).length} chambres sur ${TOT} sont prises. ${phraseLibre(d)}` } }
  if (/pay|doit|doiv|encaiss/.test(l)) return { t: dus().length ? 'Voici ce qu’il reste à encaisser chez les clients de ce soir.' : 'Tout le monde a payé.', card: dus().length ? 'du' : null }
  if (/attend|valid|répon|message/.test(l)) return { t: act().length ? 'Ils attendent votre réponse.' : 'Personne ne vous attend.', card: act().length ? 'act' : null }
  if (/prix|tarif/.test(l)) return { t: 'Vos prix sont ici. Vous les changez, je m’en sers tout de suite.', lien: ['Chambres et prix', 'go chambres', 'bed'] }
  if (/merci|parfait|super|top/.test(l)) return { t: 'Avec plaisir. Je reste là.' }
  if (/bonjour|salut|hola|coucou|bonsoir/.test(l)) return { t: `Bonjour ${S.equipe[0].name.split(' ')[0]} ! ${act().length ? `${pluriel(act().length, 'client')} ${act().length > 1 ? 'attendent' : 'attend'} votre réponse.` : 'Personne ne vous attend.'}`, card: act().length ? 'act' : null }
  return { t: 'Cette maquette ne sait pas encore répondre à ça. Essayez une question juste en dessous, ou le nom d’un client.' }
}
/** On ne change que le fil : ni le champ où l'on écrit, ni le clavier, ni un glissement en cours ne bougent. */
function peintAsk() {
  const f = el.querySelector('.a-fil'); if (!f) { doux(); return }
  const n = document.createElement('div'); n.innerHTML = typo(filTino())
  f.innerHTML = n.querySelector('.a-fil').innerHTML; f.scrollTop = 1e6
  // une longue réponse se lit du début : la question reste en haut
  const q = [...f.querySelectorAll('.dit.moi')].pop(), d = S.ask[S.ask.length - 1]; if (d.card === 'comptes' && q) f.scrollTop = Math.min(f.scrollTop, q.offsetTop - f.offsetTop - 12)
  // il se fait plus petit dès qu'on parle, le gros micro s'en va
  const w = f.closest('.cote'), s = w.querySelector('.a-scene'), v = n.querySelector('.a-scene'); if (s.className !== v.className) { s.className = v.className; if (window.TINO) TINO.mesurer() }
  const m = w.querySelector('.a-mic'); if (m) m.remove()
  const b = n.querySelector('.bas-t .bande'); if (b && !w.querySelector('.bas-t .bande')) w.querySelector('.bas-t').prepend(b)
}
/** Lui parler avant la fin de l'installation, c'est la remettre à plus tard. */
const sansIssue = () => { if (!tinoLa()) S.ob.tard = true }
function demander(t) {
  sansIssue()
  S.ask.forEach((m) => { delete m.neuf }); S.ask.push({ me: 1, t, neuf: 1 }); S.pense = true
  const z = el.querySelector('#q'); if (z) { hauteur(z); plein(z) }
  if (cur().s !== 'ask' && !el.querySelector('.a-fil')) bouge('avant', () => { S.sheet = null; S.pile.push({ s: 'ask' }) }); else { if (el.querySelector('.feuille')) { S.sheet = null; peindre() } else peintAsk(); versTino('ask') }
  const s = S; setTimeout(() => { if (S !== s) return; S.ask.forEach((m) => { delete m.neuf }); S.pense = false; S.ask.push({ ...repliquer(t), neuf: 1 }); peintAsk() }, 1100)
}

/* ── Son onglet ouvre cette conversation. Elle a deux côtés, comme une fiche client (Adrien, 30/12) : à gauche ses messages, à droite son tableau de bord
   (écran `tino`, celui de la maquette 1 : questions en un clic, ce qu'il fait seul, règles), aussi dans Hôtel. Le repère en haut à droite porte l'engrenage : un seul accès, on glisse ou on le touche. ── */
const tinoLa = () => S.ob.fini || S.ob.tard, COTES_T = ['ask', 'tino']
const duoTino = (page) => { const k = COTES_T.indexOf(cur().s); return `<div class="duo-c duo-a"><section class="cote" ${k ? 'inert' : ''}>${filTino()}</section><section class="cote" ${k ? '' : 'inert'}>${page}</section></div>${reperes(`${ic('reglages', 20, 2.1)}<span class="hors">Tableau de bord de Tino</span>`, 'go tino', 'go ask', k)}` }
function passeTino(k) {
  const e = cur(), s = COTES_T[k]; if (e.s === s) return
  e.de = e.de || e.s; e.s = s; el.classList.remove('s-ask', 's-tino'); el.classList.add('s-' + s); teinte(); if (window.TINO) TINO.placer(el)
  if (k && document.activeElement) document.activeElement.blur()
}
/** Déjà chez lui ? On glisse. Juste en dessous ? On y revient, du bon côté. Jamais une seconde page de lui par-dessus. */
function versTino(s) {
  if (!COTES_T.includes(s)) return false
  if (el.querySelector('.duo-a')) { if (S.sheet) { S.sheet = null; peindre() } glisserVers(COTES_T.indexOf(s)); return true }
  if (S.sheet || !COTES_T.includes((S.pile[S.pile.length - 2] || {}).s)) return false
  bouge('arriere', () => { S.pile.pop(); const e = cur(); if (e.s !== s) { e.de = e.de || e.s; e.s = s } }); return true
}
function tinoApres(e) {
  const t = el.querySelector('.duo-a'); if (!t) return
  brancher(t, COTES_T.indexOf(e.s), passeTino); if (e.s === 'ask') entrouvre(t, 'entrouvertT')
}

/* ── La conversation : lui en 3D qui écoute, les réponses mises en page, et un gros micro tant qu'on n'a rien dit (idée d'Adrien, 29/12), qui s'efface dès qu'on touche la barre pour écrire ── */
const suiteAsk = (m) => (m.lien ? btn(m.lien[0], m.lien[1], '', m.lien[2]) : '')
  + (!m.card ? '' : m.card === 'carla' ? `<div class="duo-b">${btn('Oui, fais-le', 'carla', 'pri')}${btn('Non', 'ask Non, laisse comme ça')}</div>`
    : m.card === 'comptes' ? `<div class="cpt">${comptes()}</div>`
    : carte({ arr: () => arr(m.j).map(liResa), dep: () => dep(m.j).map(liResa), du: () => dus().map(liResa), act: () => act().map(liConv) }[m.card]()))
const filTino = () => { const seul = S.ask.length < 2, dort = S.ob.fini && !S.actif; return `${haut('', '<span class="i44"></span>')}<div class="scene a-scene ${seul ? '' : S.ask.length > 2 ? 'petit' : 'moyen'}" data-tino="ecoute" ${dort ? 'data-eteint' : ''} data-cadre="buste" data-cle="ask"></div>
  ${seul ? `<button class="a-mic" data-a="sheet vocal" aria-label="Parler à Tino">${ic('mic', 34, 2)}</button>` : ''}
  <main class="ecran a-fil" data-sc="ask" data-bas><div class="fil-t ${seul ? 'debut' : ''}">${S.ask.map((m, i) => `<div class="dit ${m.me ? 'moi' : ''} ${m.neuf ? 'neuf' : ''}">${esc(m.t)}</div>${S.ask[i + 1] ? '' : suiteAsk(m)}`).join('')}${S.pense ? '<div class="dit neuf"><span class="points"><i></i><i></i><i></i></span></div>' : ''}${seul ? carte(SUGG.map(([t, a]) => li({ t, a: !a ? `ask ${esc(t)}` : S.ob.fini ? a : 'reprendre' }))) : ''}</div></main>
  <footer class="bas-t saisie">${seul ? '' : `<div class="bande">${sugg('puce')}</div>`}<div class="a-barre"><label class="input"><input id="q" placeholder="Demandez à Tino" aria-label="Message à Tino" autocomplete="off" enterkeyhint="send"></label><button class="btn pri vide" data-a="sheet vocal" aria-label="Parler">${ic('mic', 22)}</button><button class="btn pri partir" data-a="dicter" aria-label="Envoyer">${pleinAvion(20)}</button></div></footer>` }
COMMUN.ask = () => { sansIssue(); return APP.ecrans.tino() }
// déplier sur place : ni le reste du fil, ni le défilement ne bougent
ACT.cpt = () => { S.cpt = !S.cpt; const n = el.querySelector('.cpt'); if (n) n.innerHTML = typo(comptes()) }
