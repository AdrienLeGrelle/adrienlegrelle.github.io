/* Parler à Tino (Adrien, 27/12, repris de « Fil ») : il est épinglé en haut de Discussions, et on lui écrit comme à un contact WhatsApp.
   C'est la même conversation partout : la barre de l'accueil, l'onglet Tino et Discussions ouvrent `ask`. */
const SUGG = ['Qui arrive aujourd’hui ?', 'Il reste quoi samedi ?', 'Qui doit payer ?', 'Prolonge Carla d’une nuit']
/** Le client dont on parle : un mot de son nom suffit, sans accent. */
const clientDit = (l) => { const m = sansAccent(l).split(/[^a-z]+/).filter((x) => x.length > 3 && !['familia', 'grupo', 'club'].includes(x)); return S.resas.find((r) => r.st !== 'bloc' && r.st !== 'ann' && sansAccent(r.name).split(' ').some((n) => m.includes(n))) }
function repliquer(l) {
  l = l.toLowerCase().replace(/'/g, '’'); const j = /demain/.test(l) ? AUJ + 1 : AUJ, q = j === AUJ ? 'aujourd’hui' : 'demain', r = clientDit(l)
  if (/laisse|annule|non merci/.test(l)) return { t: 'D’accord, je n’y touche pas.' }
  if (/prolong/.test(l) && (!r || r.id === 'carla')) return resa('carla').b >= 24 ? { t: 'C’est déjà fait : Carla part le 24.' } : { t: 'Carla Núñez resterait jusqu’au jeudi 24. La double est libre. Je le fais et je la préviens ?', card: 'carla' }
  if (r) return { t: `${r.name} : ${sejour(r)}. ${reste(r) ? `Il reste ${fmt(reste(r))} à payer.` : 'Tout est payé.'}`, lien: ['Ouvrir sa fiche', `go client:${r.id}`, 'user'] }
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
  const w = f.closest('.wa'); w.querySelector('.qui small').innerHTML = n.querySelector('.qui small').innerHTML
  const b = n.querySelector('.a-saisie .bande'); if (b && !w.querySelector('.a-saisie .bande')) w.querySelector('.a-saisie').prepend(b)
}
function demander(t) {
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
  S.pile = k ? [{ s }] : [{ s: 'tino' }, { s }]; el.classList.toggle('sur-fil', !k); teinte()
  if (k && document.activeElement) document.activeElement.blur()
}
/** Déjà chez lui ? On glisse. */
function versTino(s) { if (!['tino', 'ask'].includes(s) || !el.querySelector('.duo-a') || cur().s === s) return false; if (S.sheet) { S.sheet = null; peindre() } glisserVers(s === 'ask' ? 0 : 1); return true }
let tTino
function tinoApres(e) {
  const t = el.querySelector('.duo-a'), n = el.querySelector(':scope>.nav'); if (n && !t) { n.style.transform = ''; n.inert = false } if (!t) return
  const suit = () => { if (n) n.style.transform = `translate3d(${t.clientWidth - t.scrollLeft}px,0,0)`; suitReperes(t) }
  const repos = () => { if (!t.isConnected) return; const k = cur().s === 'tino';[...t.children].forEach((c, i) => { c.inert = i !== +k }); if (n) n.inert = !k }
  t.scrollLeft = e.s === 'tino' ? t.clientWidth : 0; suit(); repos()
  t.onscroll = () => { if (!t.isConnected || !t.clientWidth) return; suit(); passeTino(borne(Math.round(t.scrollLeft / t.clientWidth), 0, 1)); clearTimeout(tTino); tTino = setTimeout(repos, 140) }
}

/* ── Sa ligne, toujours la première ── */
const derAsk = () => { const m = S.ask[S.ask.length - 1]; return S.pense ? '<em class="tp">écrit…</em>' : (m.me ? vu2(1) + ' ' : '') + esc(m.t) }
const ligneTino = () => {
  if (!['act', 'agent', 'all'].includes(S.filtre)) return ''
  const neuf = !S.ob.fini && !S.ob.tard
  return `<button class="wa-ligne" data-a="${neuf ? 'reprendre' : 'go ask'}"><span class="t-ava">${tino(56)}</span><span class="wa-c"><span class="l1"><b>Tino</b><time class="${neuf ? 'nv' : ''}">9:42</time></span><span class="l2"><span class="ap">${neuf ? 'Je commence aujourd’hui. On fait connaissance ?' : derAsk()}</span>${neuf ? '<i>1</i>' : ic('pin', 17)}</span></span></button>`
}

/* ── La conversation ── */
const suiteAsk = (m) => (m.lien ? `<div class="r-choix"><button data-a="${m.lien[1]}">${ic(m.lien[2], 19, 2.1)}${esc(m.lien[0])}</button></div>` : '')
  + (!m.card ? '' : m.card === 'carla' ? `<div class="r-choix deux"><button data-a="carla">${ic('check', 19, 2.4)}Oui, fais-le</button><button data-a="ask Non, laisse comme ça">${ic('x', 19, 2.1)}Non</button></div>`
    : `<div class="wa-carte">${carte({ arr: () => arr(m.j).map(liResa), dep: () => dep(m.j).map(liResa), du: () => dus().map(liResa), act: () => act().map(liConv) }[m.card]())}</div>`)
const filTino = () => `<div class="wa"><div class="wa-fond"></div><div class="wa-fil a-fil" data-sc="ask" data-bas><div class="r-carte">${tino(96)}<b>Tino</b><small>${S.actif ? 'Votre employé, jour et nuit' : 'En pause. Il vous répond quand même.'}</small></div><span class="wa-jour">Aujourd’hui</span>${S.ask.map((m, i) => {
  const a = S.ask[i - 1], b = S.ask[i + 1]
  return `<div class="bulle ${m.me ? 'moi' : 'eux'} ${!a || !a.me !== !m.me ? 'tete' : ''} ${!b || !b.me !== !m.me ? 'queue' : ''} ${m.neuf ? 'neuf' : ''}">${esc(m.t)}<span class="cale ${m.me ? 'l' : ''}"></span><time>9:42${m.me ? vu2(1) : ''}</time></div>${b ? '' : suiteAsk(m)}`
}).join('')}${S.pense ? '<div class="bulle eux tete queue tape neuf"><i></i><i></i><i></i></div>' : ''}${S.ask.length < 2 ? `<div class="r-choix">${SUGG.map((s) => `<button data-a="ask ${esc(s)}">${s}</button>`).join('')}</div>` : ''}</div>
  <header class="wa-tete"><button class="verre retour" data-a="back" aria-label="Retour">${ico(P.chevL, 26, 2.3)}</button><button class="qui" data-a="go tino">${tino(38)}<span><b>Tino</b><small>${S.pense ? '<em>écrit…</em>' : 'en ligne'}</small></span></button></header>
  <footer class="wa-saisie saisie a-saisie">${S.ask.length < 2 ? '' : `<div class="bande">${SUGG.map((s) => `<button class="puce verre" data-a="ask ${esc(s)}">${s}</button>`).join('')}</div>`}<label class="verre champ"><textarea id="q" rows="1" enterkeyhint="send" autocomplete="off" placeholder="Écrivez à Tino" aria-label="Message à Tino"></textarea></label><button class="rd vert vide" data-a="sheet vocal" aria-label="Vocal">${pleinMic(20)}</button><button class="rd vert partir" data-a="dicter" aria-label="Envoyer">${pleinAvion(20)}</button></footer></div>`
COMMUN.ask = () => tinoLa() ? APP.ecrans.tino() : filTino()
