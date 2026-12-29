/* Parler à Tino (Adrien, 27/12, repris de « Fil ») : il est épinglé en haut de Discussions, et on lui écrit comme à un contact WhatsApp.
   C'est la même conversation partout : la barre de l'accueil, l'onglet Tino et Discussions ouvrent `ask`. */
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
const w0 = (f) => f.closest('.wa').querySelector('.wa-tete').getBoundingClientRect().height + 12
function peintAsk() {
  const f = el.querySelector('.a-fil'); if (!f) { doux(); return }
  const n = document.createElement('div'); n.innerHTML = typo(filTino())
  f.innerHTML = n.querySelector('.a-fil').innerHTML; f.scrollTop = 1e6
  // une longue réponse se lit du début : la question reste en haut
  const q = [...f.querySelectorAll('.bulle.moi')].pop(), d = S.ask[S.ask.length - 1]; if (d.card === 'comptes' && q) f.scrollTop = Math.min(f.scrollTop, q.offsetTop - w0(f))
  const w = f.closest('.wa'); w.querySelector('.qui small').innerHTML = n.querySelector('.qui small').innerHTML
  const b = n.querySelector('.a-saisie .bande'); if (b && !w.querySelector('.a-saisie .bande')) w.querySelector('.a-saisie').prepend(b)
}
/** Lui écrire avant la fin de l'installation, c'est la remettre à plus tard : on a tout de suite ses deux côtés, jamais une conversation sans issue. */
const sansIssue = () => { if (!tinoLa()) S.ob.tard = true }
function demander(t) {
  sansIssue()
  S.ask.forEach((m) => { delete m.neuf }); S.ask.push({ me: 1, t, neuf: 1 }); S.pense = true
  const z = el.querySelector('#q'); if (z) { hauteur(z); plein(z) }
  if (cur().s !== 'ask' && !el.querySelector('.a-fil')) bouge('avant', () => { S.sheet = null; S.pile.push({ s: 'ask' }) }); else { if (el.querySelector('.feuille')) { S.sheet = null; peindre() } else peintAsk(); versTino('ask') }
  const s = S; setTimeout(() => { if (S !== s) return; S.ask.forEach((m) => { delete m.neuf }); S.pense = false; S.ask.push({ ...repliquer(t), neuf: 1 }); peintAsk() }, 1100)
}

/* ── Son onglet et sa conversation : deux côtés, comme une fiche client. À gauche ses messages, à droite Tino.
   Glisser jusqu'à lui, c'est comme toucher son onglet : la barre du bas arrive avec lui et on est vraiment dans l'onglet. ── */
const tinoLa = () => S.ob.fini || S.ob.tard
const duoTino = (page) => { const k = cur().s === 'tino'; return `<div class="duo-c duo-a"><section class="cote cote-w" ${k ? 'inert' : ''}>${filTino()}</section><section class="cote cote-t" ${k ? '' : 'inert'}>${page}</section></div>${reperes('Tino', 'go tino', 'go ask', +k)}` }
function passeTino(k) {
  const s = k ? 'tino' : 'ask'; if (cur().s === s) return
  S.pile = k ? [{ s }] : [{ s: 'tino' }, { s }]; el.classList.toggle('sur-fil', !k); teinte(); jaugeMonte()
  if (k && document.activeElement) document.activeElement.blur()
}
/** Déjà chez lui ? On glisse. */
function versTino(s) { if (!['tino', 'ask'].includes(s) || !el.querySelector('.duo-a') || cur().s === s) return false; if (S.sheet) { S.sheet = null; peindre() } glisserVers(s === 'ask' ? 0 : 1); return true }
function tinoApres(e) {
  const t = el.querySelector('.duo-a'), n = el.querySelector(':scope>.nav'); if (n) { n.classList.toggle('suit', !!t); if (!t) { n.style.transform = ''; n.inert = false } }
  if (!t) return
  brancher(t, +(e.s === 'tino'), passeTino); if (e.s === 'ask') entrouvre(t, 'entrouvertT')
}

/* ── Sa ligne, toujours la première ── */
const derAsk = () => { const m = S.ask[S.ask.length - 1]; return S.pense ? '<em class="tp">écrit…</em>' : (m.me ? vu2(1) + ' ' : '') + esc(m.t) }
const ligneTino = (b) => {
  if (!['act', 'agent', 'all'].includes(S.filtre)) return ''
  const neuf = !S.ob.fini && !S.ob.tard, m = S.ask[S.ask.length - 1]
  if (b !== 'whatsapp') return `<button class="ig-ligne" data-a="${neuf ? 'reprendre' : 'go ask'}"><span class="t-ava">${tino(56)}</span><span><b>Tino</b><small class="${neuf ? 'nv' : ''}">${neuf ? 'On fait connaissance ?' : S.pense ? 'écrit…' : (m.me ? 'Vous : ' : '') + esc(m.t)}</small><time>· 9:42</time></span>${neuf ? '<i></i>' : ic('pin', 17)}</button>`
  return `<button class="wa-ligne" data-a="${neuf ? 'reprendre' : 'go ask'}"><span class="t-ava">${tino(56)}</span><span class="wa-c"><span class="l1"><b>Tino</b><time class="${neuf ? 'nv' : ''}">9:42</time></span><span class="l2"><span class="ap">${neuf ? 'Je commence aujourd’hui. On fait connaissance ?' : derAsk()}</span>${neuf ? '<i>1</i>' : ic('pin', 17)}</span></span></button>`
}

/* ── La conversation ── */
const suiteAsk = (m) => (m.lien ? `<div class="r-choix"><button data-a="${m.lien[1]}">${ic(m.lien[2], 19, 2.1)}${esc(m.lien[0])}</button></div>` : '')
  + (!m.card ? '' : m.card === 'carla' ? `<div class="r-choix deux"><button data-a="carla">${ic('check', 19, 2.4)}Oui, fais-le</button><button data-a="ask Non, laisse comme ça">${ic('x', 19, 2.1)}Non</button></div>`
    : m.card === 'comptes' ? `<div class="wa-carte cpt">${comptes()}</div>`
    : `<div class="wa-carte">${carte({ arr: () => arr(m.j).map(liResa), dep: () => dep(m.j).map(liResa), du: () => dus().map(liResa), act: () => act().map(liConv) }[m.card]())}</div>`)
const filTino = () => `<div class="wa"><div class="wa-fond"></div><div class="wa-fil a-fil" data-sc="ask" data-bas><div class="r-carte">${tino(96)}<b>Tino</b><small>${S.actif ? 'Votre employé, jour et nuit' : 'En pause. Il vous répond quand même.'}</small></div><span class="wa-jour">Aujourd’hui</span>${S.ask.map((m, i) => {
  const a = S.ask[i - 1], b = S.ask[i + 1]
  return `<div class="bulle ${m.me ? 'moi' : 'eux'} ${!a || !a.me !== !m.me ? 'tete' : ''} ${!b || !b.me !== !m.me ? 'queue' : ''} ${m.neuf ? 'neuf' : ''}">${esc(m.t)}<span class="cale ${m.me ? 'l' : ''}"></span><time>9:42${m.me ? vu2(1) : ''}</time></div>${b ? '' : suiteAsk(m)}`
}).join('')}${S.pense ? '<div class="bulle eux tete queue tape neuf"><i></i><i></i><i></i></div>' : ''}${S.ask.length < 2 ? `<div class="r-choix">${sugg()}</div>` : ''}</div>
  <header class="wa-tete"><button class="verre retour" data-a="back" aria-label="Retour">${ico(P.chevL, 26, 2.3)}</button><button class="qui" data-a="go tino">${tino(38)}<span><b>Tino</b><small>${S.pense ? '<em>écrit…</em>' : 'en ligne'}</small></span></button></header>
  <footer class="wa-saisie saisie a-saisie">${S.ask.length < 2 ? '' : `<div class="bande">${sugg('puce verre')}</div>`}<label class="verre champ"><textarea id="q" rows="1" enterkeyhint="send" autocomplete="off" placeholder="Écrivez à Tino" aria-label="Message à Tino"></textarea></label><button class="rd vert vide" data-a="sheet vocal" aria-label="Vocal">${pleinMic(20)}</button><button class="rd vert partir" data-a="dicter" aria-label="Envoyer">${pleinAvion(20)}</button></footer></div>`
COMMUN.ask = () => tinoLa() ? APP.ecrans.tino() : filTino()
// déplier sur place : ni le reste du fil, ni le défilement ne bougent
ACT.cpt = () => { S.cpt = !S.cpt; const n = el.querySelector('.cpt'); if (n) n.innerHTML = typo(comptes()) }
