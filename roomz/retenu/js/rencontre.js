/* L'entrée : le numéro avec son pays, puis WhatsApp, puis Tino qui installe tout dans une conversation. Tout est simulé. */
/* pays : drapeau, nom, indicatif, découpage du numéro, exemple */
const PAYS = {
  AR: ['🇦🇷', 'Argentine', '54 9', [3, 3, 4], '3885550142'], BO: ['🇧🇴', 'Bolivie', '591', [1, 3, 4], '71234567'], BR: ['🇧🇷', 'Brésil', '55', [2, 5, 4], '11961234567'], CL: ['🇨🇱', 'Chili', '56', [1, 4, 4], '961234567'],
  CO: ['🇨🇴', 'Colombie', '57', [3, 3, 4], '3211234567'], EC: ['🇪🇨', 'Équateur', '593', [2, 3, 4], '991234567'], ES: ['🇪🇸', 'Espagne', '34', [3, 3, 3], '612345678'], US: ['🇺🇸', 'États-Unis', '1', [3, 3, 4], '2015550123'],
  FR: ['🇫🇷', 'France', '33', [1, 2, 2, 2, 2], '612345678'], MX: ['🇲🇽', 'Mexique', '52', [2, 4, 4], '5512345678'], PY: ['🇵🇾', 'Paraguay', '595', [3, 3, 3], '961456789'], PE: ['🇵🇪', 'Pérou', '51', [3, 3, 3], '912345678'], UY: ['🇺🇾', 'Uruguay', '598', [2, 3, 3], '94231234'],
}
/* le pays est deviné avec l'heure du téléphone */
const PAYS_ICI = (() => { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch (e) {} return (Object.entries({ Paris: 'FR', Madrid: 'ES', Santiago: 'CL', La_Paz: 'BO', Lima: 'PE', Montevideo: 'UY', Asuncion: 'PY', Bogota: 'CO', Guayaquil: 'EC', Mexico_City: 'MX', Sao_Paulo: 'BR', New_York: 'US' }).find(([k]) => z.endsWith('/' + k)) || [0, 'AR'])[1] })()
const lePays = () => PAYS[S.pays || PAYS_ICI]
const tailleNum = () => lePays()[3].reduce((a, b) => a + b, 0)
const enGroupes = (n, p = lePays()) => { let i = 0; return p[3].map((k) => n.slice(i, i += k)).filter(Boolean).join(' ') }
const sansAccent = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const listePays = (q) => { const l = Object.entries(PAYS).filter(([, p]) => sansAccent(p[1] + ' +' + p[2]).includes(sansAccent(q.trim()))); return l.length ? carte(l.map(([k, p]) => li({ av: `<span class="drap">${p[0]}</span>`, t: p[1], ds: '+' + p[2], a: `pays ${k}` }))) : '<p class="doux centre">Aucun pays trouvé.</p>' }
const feuillePays = (t = 'Votre pays') => `<h2>${t}</h2><label class="input mt12">${ic('search', 20)}<input id="qpays" placeholder="Chercher" autocomplete="off"></label><div id="lpays" class="mt12">${listePays('')}</div>`
document.addEventListener('input', (e) => { if (e.target.id === 'qpays') el.querySelector('#lpays').innerHTML = listePays(e.target.value) })

/* Le numéro se remplit rond par rond, découpé comme dans le pays choisi */
const rondsNum = (num = S.num, p = lePays()) => { let i = 0; return p[3].map((k) => `<span>${Array.from({ length: k }, () => { const c = num[i]; return `<i class="${c ? 'mis' : i === num.length ? 'ici' : ''}">${(i++, c || '')}</i>` }).join('')}</span>`).join('') }
/* Le numéro et le code : la même page, centrée, le pavé en bas */
const pageEntree = (corps, bas = '') => `<button class="entre-x" data-a="passer">Passer</button><main class="ecran entre-e"><div class="entre-c"><span class="entre-l">${ic('bulle', 26, 2)}</span>${corps}</div>${bas}${pave()}</main>`
COMMUN.num = () => pageEntree(`<h1 class="f2">Votre numéro<br>WhatsApp</h1><button class="entre-p" data-a="sheet pays" aria-label="Pays : ${lePays()[1]}, changer"><span class="drap">${lePays()[0]}</span>+${lePays()[2]}${ic('chevD', 16, 2.2)}</button><div class="entre-n" role="status" aria-label="${S.num ? enGroupes(S.num) : 'Numéro vide'}">${rondsNum()}</div><p class="aide">Vous recevez un code sur WhatsApp.</p>`, `<button class="btn pri large" data-a="go code" ${S.num.length < tailleNum() ? 'disabled' : ''}>Recevoir le code</button>`)
COMMUN.code = () => `${haut('')}${pageEntree(`<h1 class="f2">Votre code</h1><div class="cases">${Array.from({ length: 6 }, (_, i) => `<i class="${i === S.code.length ? 'ici' : ''}">${S.code[i] || ''}</i>`).join('')}</div><p class="aide">Envoyé sur WhatsApp au<br>+${lePays()[2]} ${enGroupes(S.num || lePays()[4])}</p>`)}`

/* ── On arrive dans WhatsApp ── */
const entree = () => !!S.entree && !S.ob.fini
const rNeuf = () => ({ msgs: [], q: null, pas: 0, tape: false, fini: false, chambres: 8 })
const derTino = () => { const m = [...S.r.msgs].reverse().find((x) => x.t); return m ? (m.me ? vu2(1) + ' ' : '') + esc(m.t) : 'Bonjour ! On fait connaissance ?' }
const teteWA = (nom = 'Discussions') => `<div class="grand"><h1>${nom}</h1><span class="gd">${ib('camera', 'rien', 'Photo', 'plein')}<button class="i44 vert-p" data-a="sheet creer" aria-label="Nouvelle réservation">${ic('plus', 24, 2.4)}</button></span></div><button class="input large" data-a="go cherche" style="height:44px">${ic('search', 18)}<span>Rechercher</span></button>`
const listeEntree = () => {
  const l = S.convs.filter((c) => c.chan === 'whatsapp' && (S.filtreWA !== 'nl' || c.nb)), nl = S.convs.filter((c) => c.chan === 'whatsapp' && c.nb).length + (S.r.msgs.length ? 0 : 1)
  return `<main class="ecran avecnav wa-l" data-sc="wa">${teteWA()}<div class="bande mt8"><button class="puce ${S.filtreWA === 'nl' ? '' : 'on'}" data-a="filtrewa">Toutes</button><button class="puce ${S.filtreWA === 'nl' ? 'on' : ''}" data-a="filtrewa nl">Non lues ${nl ? `<i>${nl}</i>` : ''}</button></div>
  <div class="pleine"><button class="wa-ligne" data-a="rencontre"><span class="t-ava">${tino(56)}</span><span class="wa-c"><span class="l1"><b>Tino</b><time class="${S.r.msgs.length ? '' : 'nv'}">9:42</time></span><span class="l2"><span class="ap">${derTino()}</span>${S.r.msgs.length ? ic('pin', 17) : '<i>1</i>'}</span></span></button>${listeWA(l)}</div></main>${bulleTino()}`
}
/* La petite bulle qui pousse vers Tino */
const bulleTino = () => { const n = S.bulleVue; S.bulleVue = true; return `<button class="bulle-t ${n ? '' : 'arrive'}" data-a="rencontre"><b>${S.g.hotel ? 'Finir avec Tino' : 'Rencontrez Tino'}</b><small>${S.g.hotel ? 'Il vous attend' : 'Il installe tout avec vous'}</small></button>` }

/* ── La conversation avec Tino ── */
const HOTEL_DEFAUT = HOTEL.nom, SITE = 'posadalaquebrada.com'
/* Chaque question : ce qu'on peut toucher, et ce que dit la barre de saisie */
const RQ = {
  nom: { c: () => [['Inés', 'user']], p: 'Votre prénom' },
  type: { c: () => [['Un hôtel', 'building'], ['Une auberge', 'users'], ['Des cabanes', 'maison'], ['Des chambres d’hôtes', 'bed']], p: 'Autre chose ?', deux: 1 },
  hotel: { c: () => [[HOTEL_DEFAUT, 'pin']], p: 'Le nom de votre hôtel' },
  site: { c: () => [[SITE, 'globe'], ['Je n’en ai pas', 'x']], p: 'Collez un lien' },
  ok: { c: () => [['C’est juste', 'check'], ['Corriger', 'edit']], p: 'Message' },
  chambres: { p: 'Message' },
  fin: { c: () => [['On continue', 'chevR'], ['Plus tard', 'clock']], p: 'Message' },
}
const TROUVE = () => [['bed', 'Chambres', `${TOT} chambres, ${TYPES.length} types`], ['billet', 'Prix', `dès ${fmt(Math.min(...TYPES.map((t) => t.prix)))}`], ['clock', 'Horaires', 'Arrivée 14 h, départ 11 h'], ['soleil', 'Sur place', 'Petit-déjeuner, parking']]
const RT = 2 * Math.PI * 18, R_MS = 5600
const carteSite = (m) => `<div class="r-site ${m.ok ? 'ok' : ''}"><header><span class="r-rond"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="r-plein" cx="22" cy="22" r="18" stroke-dasharray="${RT}" stroke-dashoffset="${m.ok ? 0 : RT}"/></svg>${ic(m.ok ? 'check' : 'globe', 18, m.ok ? 3.4 : 2)}</span><span class="r-dom"><b>${esc(m.site)}</b><small role="status">${m.ok ? 'Site analysé' : 'J’ouvre votre site'}</small></span></header>${TROUVE().map((x) => `<p class="${m.ok ? 'vu-l' : ''}">${ic(x[0], 19)}<span>${x[1]}</span><b>${x[2]}</b></p>`).join('')}</div>`
const choixR = () => {
  const q = S.r.q && RQ[S.r.q]; if (!q || S.r.tape) return ''
  if (S.r.q === 'chambres') return `<div class="r-choix neuf"><div class="r-pas"><button data-a="rch -1" aria-label="Une de moins">${ic('minus', 22, 2.4)}</button><b>${S.r.chambres}</b><button data-a="rch 1" aria-label="Une de plus">${ic('plus', 22, 2.4)}</button></div><button data-a="rdit chambres">${ic('check', 19, 2.4)}Valider</button></div>`
  return `<div class="r-choix ${q.deux ? 'deux' : ''} neuf">${q.c().map(([t, i]) => `<button data-a="rdit ${esc(t)}">${ic(i, 19, 2.1)}${esc(t)}</button>`).join('')}</div>`
}
COMMUN.rencontre = () => `<div class="wa"><div class="wa-fond"></div><div class="wa-fil r-fil" data-sc="fil" data-bas><div class="r-carte"><div class="scene" data-tino="${S.r.pose || 'salut'}" data-cadre="buste" data-cle="renc"></div><b>Tino</b><small>Votre nouvel employé</small></div>${S.r.msgs.map((m, i) => {
  const a = S.r.msgs[i - 1], b = S.r.msgs[i + 1], tete = !a || !!a.me !== !!m.me, fin = !b || !!b.me !== !!m.me
  return `<div class="bulle ${m.me ? 'moi' : 'eux'} ${tete ? 'tete' : ''} ${fin && !(b === undefined && !m.me && S.r.tape) ? 'queue' : ''} ${m.neuf ? 'neuf' : ''} ${m.site ? 'large-b' : ''}">${m.site ? carteSite(m) : `${esc(m.t)}<span class="cale ${m.me ? 'l' : ''}"></span><time>9:42${m.me ? vu2(1) : ''}</time>`}</div>`
}).join('')}${S.r.tape ? '<div class="bulle eux tete queue tape neuf"><i></i><i></i><i></i></div>' : ''}${choixR()}</div>
  <header class="wa-tete"><button class="verre retour" data-a="back" aria-label="Retour">${ico(P.chevL, 26, 2.3)}</button><span class="qui">${tino(38)}<span><b>Tino</b><small>${S.r.tape ? '<em>écrit…</em>' : 'en ligne'}</small></span></span><span class="r-barres" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${S.r.pas}">${[0, 1, 2, 3].map((k) => `<i class="${k < S.r.pas ? 'on' : ''}"></i>`).join('')}</span></header>
  <footer class="wa-saisie saisie"><label class="verre champ"><textarea id="rep" rows="1" enterkeyhint="send" placeholder="${S.r.q ? RQ[S.r.q].p : 'Message'}" aria-label="Message"></textarea></label><button class="rd vert" data-a="renvoie" aria-label="Envoyer">${pleinAvion(20)}</button></footer></div>`

/** Repeint la conversation sans perdre ce qu'on est en train d'écrire. */
const rPeint = () => { if (cur().s !== 'rencontre') return; const z = el.querySelector('#rep'), v = z ? z.value : '', f = z && document.activeElement === z; peindre(); const n = el.querySelector('#rep'); if (v) { n.value = v; hauteur(n); plein(n) } if (f) n.focus() }
const attends = (ms) => new Promise((ok) => setTimeout(ok, Q.has('fixe') ? 0 : ms))
async function tinoDit(l, q, pose) {
  const r = S.r; r.q = null
  for (const t of l) {
    r.tape = true; if (S.r === r) rPeint(); await attends(520 + t.length * 11); if (S.r !== r) return
    r.tape = false; r.msgs.push({ t, neuf: 1 }); if (pose) r.pose = pose; rPeint(); await attends(260); if (S.r !== r) return
  }
  r.q = q; rPeint()
}
const RSUITE = {
  nom: (t) => { const n = t.replace(/^(bonjour|salut|hola)?[ ,!]*(moi )?(je m['’]appelle|je suis|c['’]est|moi c['’]est) /i, '').replace(/[.!]+$/, '').trim() || t, nom = n[0].toUpperCase() + n.slice(1), e = S.equipe[0]; if (nom !== 'Inés') e.photo = ''; e.name = nom; S.ask = [{ t: `Bonjour ${nom}. Dites-moi ce que vous voulez faire.` }]; S.r.pas = 1; tinoDit([`Enchanté, ${nom}.`, 'Vous gérez quoi ?'], 'type', 'content') },
  type: (t) => { S.r.type = t; S.r.pas = 2; tinoDit(['Parfait. Et le nom ?'], 'hotel', 'ecoute') },
  hotel: (t) => { HOTEL.nom = t; S.r.pas = 3; tinoDit(['Joli nom.', 'Un site ? Une page Booking ou Instagram ? Je la lis, vous n’avez rien à remplir.'], 'site', 'propose') },
  site: (t) => {
    const u = t.match(/(?:https?:\/\/)?(?:www\.)?([^\s/]+\.[a-z]{2,}[^\s]*)/i)
    if (u) { lireSite(u[1].replace(/\/$/, '')); return }
    if (/pas|non|aucun|sans/i.test(t)) { tinoDit(['Pas besoin.', 'Combien de chambres ?'], 'chambres', 'content'); return }
    tinoDit(['Il me faut une adresse, comme monhotel.com.'], 'site', 'ecoute')
  },
  chambres: (t) => { const n = parseInt(t.replace(/\D/g, ''), 10); if (!n) { tinoDit(['Un chiffre me suffit.'], 'chambres', 'ecoute'); return } S.r.chambres = Math.min(99, n); S.r.pas = 4; tinoDit(['Noté. Les prix, je les trouve dans vos messages.', 'Il reste à me brancher. 2 minutes.'], 'fin', 'content') },
  ok: (t) => { if (/corrig|non|pas/i.test(t)) { S.r.q = 'ok'; ACT.go('chambres'); return } S.r.pas = 4; tinoDit(['Je connais la maison.', 'Il reste à me brancher. 2 minutes.'], 'fin', 'content') },
  fin: (t) => { S.r.fini = true; if (/tard|non/i.test(t)) { S.r.q = 'fin'; back(); return } versInstallation() },
}
function versInstallation() { S.r.q = 'fin'; S.ob.tard = false; S.ob.n = Math.max(1, S.ob.n); bouge('avant', () => { S.pile = [{ s: 'tino' }] }) }
function rRepond(t) {
  const q = S.r.q; t = t.trim(); if (!q || S.r.tape || !t) return
  // corriger et partir ne sont pas des messages : on ne remplit pas la conversation avec
  if (!(q === 'fin' || q === 'ok' && /^corriger$/i.test(t))) S.r.msgs.push({ me: 1, t, neuf: 1 })
  const z = el.querySelector('#rep'); if (z) z.value = ''
  S.r.q = null; RSUITE[q](t)
}
/* L'analyse du site : dans une bulle, le cercle se remplit et les lignes tombent une à une */
async function lireSite(site) {
  const r = S.r, m = { site, neuf: 1, ok: false }; r.q = null; r.pose = 'lit'
  await tinoDit(['Je regarde.'], null, 'lit'); if (S.r !== r) return
  r.msgs.push(m); m.t0 = performance.now(); rPeint(); rAvance()
}
let rF = 0
function rAvance() {
  cancelAnimationFrame(rF); const r = S.r, m = r.msgs.find((x) => x.site && !x.ok); if (!m) return
  const u = Math.min(1, (performance.now() - m.t0) / (Q.has('fixe') ? 1 : R_MS)), z = el.querySelector('.r-site:not(.ok)'), l = TROUVE()
  if (z) {
    z.querySelector('.r-plein').style.strokeDashoffset = RT * (1 - u); const k = Math.floor(u * (l.length + .6))
    z.querySelectorAll('p').forEach((p, i) => p.classList.toggle('vu-l', i < k))
    const t = k < l.length ? ['Je compte les chambres', 'Je cherche les prix', 'Je note les horaires', 'Je fais le tour'][k] : 'J’ai tout'; const s = z.querySelector('small'); if (s.textContent !== t) s.textContent = t
  }
  if (u < 1) { rF = requestAnimationFrame(rAvance); return }
  m.ok = true; if (navigator.vibrate) navigator.vibrate(60); r.pose = 'content'; rPeint(); tinoDit(['C’est bien ça ?'], 'ok', 'content')
}
const ouvreRencontre = () => {
  if (S.r.fini) { versInstallation(); return }
  const debut = !S.r.msgs.length && !S.r.tape; if (debut) HOTEL.nom = HOTEL_DEFAUT
  bouge('avant', () => { S.sheet = null; if (cur().s !== 'rencontre') S.pile.push({ s: 'rencontre' }) })
  if (debut) { S.r.tape = true; setTimeout(() => tinoDit(['Bonjour, moi c’est Tino 👋', 'Je réponds à vos clients, jour et nuit.', 'Comment vous appelez-vous ?'], 'nom'), Q.has('fixe') ? 0 : 500) }
}
const avant = { go: ACT.go, ob: ACT.ob, plustard: ACT.plustard, reprendre: ACT.reprendre }
Object.assign(ACT, {
  pays: (k) => { S.pays = k; S.num = S.num.slice(0, tailleNum()); fermer() },
  filtrewa: (f) => { S.filtreWA = f; peindre() },
  rencontre: ouvreRencontre, rdit: (t) => rRepond(t === 'chambres' ? pluriel(S.r.chambres, 'chambre') : t), renvoie: () => rRepond(texteDe('#rep')),
  rch: (d) => { S.r.chambres = Math.max(1, Math.min(99, S.r.chambres + +d)); el.querySelector('.r-pas b').textContent = S.r.chambres },
  // tant que Tino n'est pas installé ni remis à plus tard, son onglet mène à sa conversation
  go: (x) => { if (x === 'ask') sansIssue(); if (x === 'tino' && entree() && !tinoLa()) ouvreRencontre(); else avant.go(x) },
  ob: (d) => { if (S.r.fini && S.ob.n === 1 && +d < 0) { S.r.fini = false; bouge('arriere', () => { S.pile = [{ s: 'discussions' }, { s: 'rencontre' }] }); return } avant.ob(d) },
  plustard: () => { if (!entree()) { avant.plustard(); return } S.ob.tard = true; bouge('fondu', () => { S.pile = [{ s: 'discussions' }] }) },
  reprendre: () => { if (entree()) ouvreRencontre(); else avant.reprendre() },
})
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'rep') { e.preventDefault(); ACT.renvoie() } })
