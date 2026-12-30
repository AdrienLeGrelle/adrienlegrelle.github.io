/* Les conversations telles qu'elles sont dans WhatsApp, Instagram et Messenger.
   Mesures : images officielles de l'App Store et captures de WhatsApp 26.35 (barre de verre, bulles rondes). Voir REFERENCES.md.
   Une seule chose est à nous : la proposition de Tino, en pointillés, dans la forme du canal. */
const PI = {
  wVideo: 'M3.500 7.500A2 2 0 0 1 5.500 5.500h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zM15.500 10.500l4.300-2.800a.6.6 0 0 1 .9.500v7.600a.6.6 0 0 1-.9.500l-4.300-2.800',
}
const ico = (d, s = 24, w = 1.8, f = 'none') => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${f}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const pleinAvion = (s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.400 4.300c-.3-.9.6-1.700 1.400-1.300l16 7.900c.9.400.9 1.700 0 2.200l-16 7.900c-.8.400-1.700-.4-1.400-1.300L5.700 13.200 13 12 5.700 10.800Z"/></svg>`
const pleinMic = (s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" aria-hidden="true"><path d="M12 3.500a2.700 2.700 0 0 0-2.700 2.700v5a2.700 2.700 0 0 0 5.400 0v-5A2.700 2.700 0 0 0 12 3.500Z"/><path d="M18 11a6 6 0 0 1-12 0M12 17v3.500" fill="none"/></svg>`
const vu2 = (lu = 1) => `<svg class="vu ${lu ? 'lu' : ''}" width="17" height="11" viewBox="0 0 17 11" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-label="Lu"><path d="m1 6 3 3.200L10.500 1.500M7.700 8.500l.8.8L15.500 1.500"/></svg>`

const heureJour = (c) => c.h === 'Hier' ? 'Hier' : 'Aujourd’hui'
/* Qui tient la conversation : dit là où l'application écrit « en ligne » */
const tenue = (c) => c.tape ? '<em>écrit…</em>' : entree() ? 'en ligne' : c.cat === 'perso' ? 'Contact personnel' : c.main ? 'Vous avez la main' : !S.actif ? 'Tino est en pause' : c.cat === 'act' ? 'À vous de répondre' : CHAN[c.chan][0]
const sousNom = (c) => { const t = tenue(c); return t ? `<small>${t}</small>` : '' }
/* La petite tête de Tino en haut de la conversation (Adrien, 27/12) : elle remplace « Tino s’en occupe ». Vive avec un point vert, il répond ; orange, il vous attend ; grise, il se tait. La toucher prend la main, ou la rend. */
const teteTino = (c, r) => {
  if (entree() || !S.ob.fini) return ''
  const [k, i, mot, a] = c.cat === 'perso' ? ['non', 'lock', 'Tino ne lit pas cette conversation', `sheet ranger:${c.id}`] : !S.actif ? ['non', 'pause', 'Tino est en pause', 'go tino'] : c.main ? ['non', 'hand', 'Tino se tait. Lui rendre la conversation', `main ${c.id}`] : c.cat === 'act' ? ['att', 'hand', 'Tino vous attend. Prendre la main', `main ${c.id}`] : ['oui', '', 'Tino répond ici. Prendre la main', `main ${c.id}`]
  return `<button class="tete-t ${k} ${r ? 'bas-e' : ''}" data-a="${a}" aria-label="${mot}">${tino(40)}<em>${i ? ic(i, 12, 2.6) : ''}</em></button>`
}
/* Le contour vert (Adrien, 30/12, test « tino-a-la-main », A) : allumé quand Tino répond, donc quand sa petite tête est verte ; éteint quand il attend, se tait ou est en pause.
   Posé après chaque dessin, dans la page de la conversation : il glisse avec elle. `contourVu` retient l'état d'avant, pour s'allumer et s'éteindre en douceur ; le retard négatif garde le rythme quand l'écran est redessiné. */
let contourVu = {}
function contourApres(e) {
  const q = COTES.includes(e.s) && quiEst(e).c, f = q && el.querySelector('.wa:has(>.saisie)'); if (!f) { contourVu = {}; return }
  const on = !!f.querySelector('.tete-t.oui'), avant = contourVu.id === q.id ? contourVu.on : on; contourVu = { id: q.id, on }
  f.insertAdjacentHTML('beforeend', `<div class="contour ${avant ? 'allume' : ''}" aria-hidden="true"><i style="animation-delay:${-(performance.now() % 5600)}ms"></i></div>`)
  if (avant !== on) { const n = f.lastElementChild; n.offsetWidth; n.classList.toggle('allume', on) }
}
const sousTete = (c) => entree() || !S.ob.fini ? '' : '<div class="sous-tete"></div>'
/* Où en est un lien envoyé : suivi, c'est sa propre note ; sinon, on lit la réservation */
const lienEtat = (m, c) => m.vieux ? ['x', 'Remplacé'] : lienPaye(m, c) ? ['check', 'Payé', 'ok'] : ['clock', 'En attente']
/* Un nouveau lien remplace celui qui attendait encore : on ne paie jamais deux fois */
const remplace = (c) => c.msgs.forEach((m) => { if (m.pay && !lienPaye(m, c)) m.vieux = 1 })
const lienPaye = (m, c) => m.ok || (m.suivi ? false : (r => !!r && r.st === 'ok' && r.paid >= m.pay)(c.resa && resa(c.resa)))
const lienPay = (m, c) => { const [i, mot, k = ''] = c ? lienEtat(m, c) : []; return `<span class="lien"><span class="lien-i">${chan('mercadopago', 34)}</span><span><b>${fmt(m.pay)}</b><small>${m.pour || (m.t.includes('seña') ? 'Acompte de 30 %' : 'Reste à payer')}</small><small class="dom">mercadopago.com.ar</small></span>${c ? `<small class="lien-e ${k}">${ic(i, 14, 2.6)}${mot}</small>` : ''}</span>` }
const jointe = (m, c) => (m.pay ? lienPay(m, c) : '') + (m.img ? vue(m.img) : '')

function groupes(c) { // une bulle sait si elle ouvre ou ferme sa série
  return c.msgs.map((m, i) => { const n = (k) => { const x = c.msgs[k]; return x && !x.sys && !x.note && !!x.me === !!m.me && (!m.me || x.by === m.by) }; return { m, i, tete: !n(i - 1), fin: !n(i + 1) } })
}
const traduit = (c, m, i) => S.trad[c.id + i] && m.fr ? `<span class="fr">${esc(m.fr)}</span>` : ''
const onde = (n = 26) => Array.from({ length: n }, (_, i) => `<i style="height:${4 + Math.abs(Math.sin(i * 1.9) * Math.cos(i * .7)) * 17}px"></i>`).join('')

function propositions(c) {
  if (entree() || !c.drafts || !S.actif || S.choisi[c.id] !== undefined || c.main) return ''
  const i = S.idee % c.drafts.length, d = c.drafts[i]
  return `<div class="idees"><p>Tino propose${c.drafts.length > 1 ? ' <button data-a="autreidee">Autre réponse</button>' : ''}</p><div class="idee"><button class="bulle fantome" data-a="corrige ${c.id}:${i}" aria-label="Modifier cette réponse">${d.pay ? lienPay(d) : ''}${esc(d.t)}<span class="fr">${esc(d.fr)}</span></button><button class="part" data-a="idee ${c.id}:${i}" aria-label="Envoyer cette réponse">${pleinAvion(19)}</button></div></div>`
}
/* Tino a écrit ce message lui-même : sa bulle est orange, dans toutes les applis (css/priorite.css) */
const deTino = (m) => m.me && m.by === 'Tino' && S.ob.fini ? 'de-tino' : ''
/* Qui a écrit : comme les noms dans un groupe */
const par = (m, tete) => m.me && tete && m.by ? `<b class="par ${m.by === 'Tino' && S.ob.fini ? 't' : ''}">${m.by === 'Tino' && S.ob.fini ? 'Tino' : m.by === 'Inés' || m.by === 'Tino' ? esc(S.equipe[0].name) : m.by}</b>` : ''
const prendre = (c) => S.ob.fini && S.actif && !c.main && (c.cat === 'tino' || c.cat === 'pay') && !c.tape ? `Tino répond ici. <button data-a="main ${c.id}">Prendre la main</button>` : ''
const epingle = (c) => { if (entree()) return null; const r = c.resa && resa(c.resa); return r ? r : null }

/* ── La conversation : un seul style, quelle que soit l'appli (décidé par Adrien le 30/12, comme le voulait Mayeul), celui du chat de la maquette 1.
   Fond uni, bulles sans queue, une seule barre. D'où vient le message : le logo sur la photo et le nom de l'appli dessous. ── */
function filWA(c) {
  const r = epingle(c), sr = serieIci(), n = sr ? sr.l.filter((x) => !x.ok && x.id !== c.id).length : S.convs.filter((x) => x.nb && x.id !== c.id).length
  return `<div class="wa">
  <div class="wa-fil" data-sc="fil" data-bas>${r ? '<div class="sous-epingle"></div>' : ''}${sousTete(c)}<span class="wa-jour">${heureJour(c)}</span><span class="wa-sys">Touchez un message pour le lire en français</span>${groupes(c).map(({ m, i, tete, fin }) => m.sys ? `<span class="wa-sys ${m.neuf ? 'neuf' : ''}">${esc(m.sys)}${m.rendre && c.main ? ` <button data-a="main ${c.id}">Rendre à Tino</button>` : ''}</span>`
    : m.note ? entree() ? '' : `<span class="wa-note ${m.neuf ? 'neuf' : ''}">${ic('lock', 12, 2.2)} ${esc(m.note)}</span>`
      : `<div class="bulle ${m.me ? 'moi' : 'eux'} ${deTino(m)} ${tete ? 'tete' : ''} ${fin ? 'queue' : ''} ${m.neuf ? 'neuf' : ''} ${m.voc ? 'voc' : ''}" data-a="trad ${c.id + i}">${par(m, tete && c.cat !== 'perso')}${jointe(m, c)}${m.voc ? `<span class="vocal">${ava(m.me ? S.equipe[0] : c, 44, false)}${ico('M8 5.200v13.600L19 12Z', 26, 1.500, 'currentColor')}<span class="onde">${onde()}</span></span><small class="duree">${m.voc}</small><span class="fr">${esc(S.trad[c.id + i] ? m.fr : m.t)}</span>` : esc(m.t) + traduit(c, m, i)}<span class="cale ${m.me ? 'l' : ''}"></span><time>${m.h || ''}${m.me ? vu2(m.h !== '9:42') : ''}</time></div>`).join('')}
  ${c.tape ? '<div class="bulle eux queue tape neuf"><i></i><i></i><i></i></div>' : ''}${propositions(c)}${prendre(c) ? `<span class="wa-sys">${prendre(c)}</span>` : ''}</div>
  <header class="wa-tete"><button class="verre retour" data-a="back" aria-label="Retour">${ico(P.chevL, 26, 2.300)}${n ? `<span>${n}</span>` : ''}</button><button class="qui" data-a="${c.cat === 'perso' ? 'rien' : `${entree() ? 'sheet contact' : 'go client'}:${c.id}`}">${ava(c, 38)}<span><b>${esc(c.name)}</b>${sousNom(c)}</span></button><span class="verre duo"><button data-a="rien" aria-label="Appel vidéo">${ico(PI.wVideo, 26, 1.600)}</button><button data-a="rien" aria-label="Appeler">${ico(P.phone, 21, 1.700)}</button></span></header>
  ${r ? `<button class="wa-epingle verre" data-a="go client:${r.id}">${ico(P.calendar, 18, 1.800)}<span><b>${sejour(r)}</b></span>${etat(r)}</button>` : ''}
  ${teteTino(c, r)}
  <footer class="wa-saisie saisie"><button class="verre rd" data-a="sheet joindre:${c.id}" aria-label="Joindre">${ico(P.plus, 24, 2)}</button><label class="verre champ"><textarea rows="1" placeholder="Message" aria-label="Message">${S.choisi[c.id] !== undefined && c.drafts ? esc(c.drafts[S.choisi[c.id]].t) : ''}</textarea></label><button class="rd vert vide" data-a="sheet voix:${c.id}" aria-label="Vocal">${pleinMic(20)}</button><button class="rd vert partir" data-a="envoie ${c.id}" aria-label="Envoyer">${pleinAvion(20)}</button></footer></div>`
}

const FIL = (id) => { const c = conv(id); if (cur().s === 'chat') c.nb = 0; return filWA(c) }

/* ── Les listes, comme dans chaque application ── */
const apercu = (c) => { const m = last(c); if (c.tape) return '<em class="tp">écrit…</em>'; return (m.me ? vu2(1) + ' ' : '') + (m.voc ? ic('mic', 15) + ' ' : m.pay ? ic('link', 14) + ' ' : m.img ? ic(m.img === 'plan' ? 'pin' : 'image', 14) + ' ' : '') + esc(m.t) }
function listeWA(l) {
  return `<div class="wa-liste">${l.map((c) => `<button class="wa-ligne" data-a="go chat:${c.id}" data-long="ranger:${c.id}">${avaF(c, 56)}<span class="wa-c"><span class="l1"><b>${esc(c.name)}</b><time class="${c.nb ? 'nv' : ''}">${c.h}</time></span><span class="l2"><span class="txt"><span class="ap">${apercu(c)}</span></span>${c.nb ? `<i>${c.nb}</i>` : ''}</span></span></button>`).join('')}</div>`
}
/* Appui long : ranger une conversation (Tino ou Perso) */
let lg
document.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-long]'); if (!b) return; const x = e.clientX, y = e.clientY; lg = setTimeout(() => { lg = null; ouvrir(...b.dataset.long.split(':')); addEventListener('click', (v) => { v.stopPropagation(); v.preventDefault() }, { capture: true, once: true }) }, 480); const stop = (v) => { if (v.type !== 'pointermove' || Math.hypot(v.clientX - x, v.clientY - y) > 8) { clearTimeout(lg); ['pointerup', 'pointermove', 'pointercancel'].forEach((n) => removeEventListener(n, stop)) } };['pointerup', 'pointermove', 'pointercancel'].forEach((n) => addEventListener(n, stop)) })
