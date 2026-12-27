/* Le front retenu, parti de « Solde » (1). Ce qu'Adrien choisit dans les autres maquettes vient ici. */
/* Le petit écran de Tino : ce qu'il fait, en vrai, à côté de lui. */
const MINI = {
  conv: ['chat', 'Messages', () => `<p class="mb eux">¡Hola! ¿Tienen lugar el 20? 😊</p><p class="mb moi m1"><i></i><i></i><i></i></p><p class="mb moi m2">¡Hola Martina! Sí, tenemos lugar.</p><small class="m3">${ic('check', 14, 2.6)}Répondu en 4 s</small>`],
  cal: ['calendar', 'Décembre', () => `<div class="mcal">${Array.from({ length: 21 }, (_, i) => i + 14).map((d) => `<span class="${[15, 16, 18, 19, 24, 25, 26, 30].includes(d) ? 'pris' : ''} ${d === 20 || d === 21 ? 'pose' : ''}">${d > 31 ? d - 31 : d}</span>`).join('')}</div><small class="m3">${ic('check', 14, 2.6)}Martina, 20 → 22</small>`],
  pay: ['', 'Mercado Pago', () => `<div class="mpay"><small>Acompte de Martina</small><b>${fmt(57000)}</b></div><small class="m1b">${ic('clock', 14, 2.4)}Lien envoyé</small><small class="m3">${ic('check', 14, 2.6)}Payé</small>`],
  toi: ['hand', 'À vous', () => `<p class="mq">Dernière double, du 20 au 22.</p><p class="mq doux">Je la donne à Martina ?</p><div class="mduo m1b"><span>Oui</span><span>Non</span></div>`],
}
const mini = (k) => { const m = MINI[k]; return `<div class="mini ${k}" aria-hidden="true"><header>${m[0] ? ic(m[0], 16, 2.2) : chan('mercadopago', 18)}${m[1]}</header>${m[2]()}</div>` }
/* La tête bleue des onglets : un titre, une action */
const teteB = (t, d) => `<header class="tete-b grand bleu">${t}${d}</header>`
const enTravail = () => ['conv', 'cal', 'pay'][(S.tour || 0) % 3]
/* Tino a son onglet, au milieu et plus grand */
const navR = (s) => `<nav class="nav">${APP.tabs.map(([k, l, i]) => `<button class="${k === s ? 'on' : ''} ${k === 'tino' ? 'mid' : ''}" data-a="go ${k}" ${k === s ? 'aria-current="page"' : ''}>${k === 'tino' ? tino(36) : ic(i, 24, 1.9)}${l}${k === 'discussions' && act().length ? `<em>${act().length}</em>` : ''}</button>`).join('')}</nav>`
const obBarres = (n, i, auto) => `<div class="barres">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'fait' : k === i ? (auto ? 'en' : 'fait') : ''}"><b></b></i>`).join('')}</div>`
/* Repris de « Fil » (3) : l'anneau de remplissage du calendrier et la rangée de filtres */
const anneau = (p, s = 40, w = 3) => { const r = (s - w) / 2, c = 2 * Math.PI * r; return `<svg class="ann-s" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" fill="none" stroke-width="${w}"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" stroke="var(--carte2)"/>${p ? `<circle cx="${s / 2}" cy="${s / 2}" r="${r}" stroke="var(--tino)" stroke-linecap="round" stroke-dasharray="${p * c} ${c}" transform="rotate(-90 ${s / 2} ${s / 2})"/>` : ''}</svg>` }
const puces3 = () => `<div class="bande">${[['all', 'Toutes', 0], ['act', 'À vous', filtrer('act').length], ['pay', 'Lien envoyé', filtrer('pay').length], ['ig', 'Instagram', 0], ['ms', 'Messenger', 0], ['tino', 'Tino', 0], ['perso', 'Perso', 0], ...S.cats.map((c) => ['c:' + c, esc(c), 0])].map(([k, l, n]) => `<button class="puce ${S.filtre === k ? 'on' : ''}" data-a="filtre ${k}">${l}${n ? ` <i>${n}</i>` : ''}</button>`).join('')}<button class="puce" data-a="sheet categorie" aria-label="Nouvelle catégorie">${ic('plus', 18)}</button></div>`
const APP = {
  nom: 'Roomz', tabs: [['accueil', 'Accueil', 'maison'], ['calendrier', 'Calendrier', 'calendar'], ['tino', 'Tino', 'tino'], ['discussions', 'Discussions', 'chat'], ['hotel', 'Hôtel', 'building']], debut: 0, obPlein: true, filtre: 'all', nav: navR,
  ecrans: {
    /* L'accueil vient de « Compte » (5) : le bleu, le grand chiffre, les quatre boutons ronds */
    accueil: () => {
      const v = [['Ce soir', `${occ(AUJ).length}<small>/${TOT}</small>`, phraseLibre(AUJ), 'go calendrier'], ['Encaissé en décembre', fmt(encaisse()), `${directs()} réservations en direct, 0 commission`, 'go chiffres'], ['Tino, ce matin', `${S.log.length}`, S.ob.fini ? 'réponses sans vous' : 'Il s’installe', 'go tino']]
      const tete = (t, d) => `<div class="tete-c"><h2>${t}</h2>${d}</div>`, a = act()
      const bouge5 = [['emily', conv('emily').busy ? 'Tino répond en ce moment' : 'Tino a répondu', '9:40'], ['sofia', 'Lien de paiement envoyé', `<span class="ambre">${fmt(57000)}</span>`], ['agustin', 'Paie cet après-midi', `<span class="ambre">${fmt(126000)}</span>`], ['torres', 'Tino a répondu', '8:05']]
      return `<header class="tete1 bleu"><button data-a="go membre:ines" aria-label="Votre profil" class="i44">${ava(S.equipe[0], 40, false)}</button><button class="input" data-a="go ask">${tino(28)}<span>Demandez à Tino</span></button>${ib('trendUp', 'go chiffres', 'Chiffres du mois', 'plein')}</header>
      <main class="ecran avecnav" data-sc="a"><div class="bleu"><div class="soldes" data-sc="s" data-garde>${v.map((x) => `<button data-a="${x[3]}"><span class="fort">${x[0]}</span><b class="f0">${x[1]}</b><span class="fort">${x[2]}</span></button>`).join('')}</div><div class="pts">${v.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      <div class="gestes">${[['chat', 'Répondre', a[0] ? `go chat:${a[0].id}` : 'go discussions'], ['plus', 'Réserver', 'sheet creer'], ['card', 'Encaisser', 'go encaisser'], ['mic', 'Parler', 'sheet vocal']].map((g) => `<button data-a="${g[2]}"><span>${ic(g[0], 24)}</span>${g[1]}</button>`).join('')}</div></div>
      ${pausee()}<div class="mt24">${carte(tete(a.length ? 'À vous' : 'Tout est à jour', a.length ? `<b class="nb">${a.length}</b>` : ''), ...(a.length ? a.map((c) => li({ av: ava(c, 48), t: esc(c.name), s: c.why, d: '<span class="voir">Répondre</span>', a: `go chat:${c.id}` })) : [li({ i: 'check', t: 'Personne ne vous attend' })]))}</div>
      ${S.ob.fini ? '' : `<div class="mt12">${carte(li({ av: tino(44), t: 'Tino arrive aujourd’hui', s: 'Faites connaissance, 2 minutes', a: 'reprendre' }))}</div>`}
      <div class="mt12">${carte(tete('Ça bouge', '<button data-a="go discussions">Tout voir</button>'), ...bouge5.map(([id, t, d]) => li({ av: ava(conv(id), 48), t: esc(conv(id).name), s: t, ds: d, a: `go chat:${id}` })))}</div>
      <div class="mt12">${carte(tete('Arrivées du jour', '<button data-a="go calendrier">Calendrier</button>'), ...arr(AUJ).map(liResa))}</div></main>`
    },
    encaisser: () => page('Encaisser', `<div class="centre"><p class="doux">Qui paie ?</p><p class="f1">${fmt(somme(dus(), reste))}</p></div><div class="mt24">${dus().length ? carte(dus().map((r) => li({ av: ava(r, 44), t: esc(r.name), s: T[r.type].nom, d: fmt(reste(r)), ds: 'à payer', a: `sheet encaisser:${r.id}` }))) : vide('Tout est payé', 'Personne ne vous doit rien ce soir.')}</div>${sec('En attente du paiement', carte(S.resas.filter((r) => r.st === 'att').map((r) => li({ av: ava(r, 44), t: esc(r.name), s: 'Lien envoyé, chambre gardée', d: fmt(acompte(r)), ds: 'acompte', a: `go resa:${r.id}` }))))}`),
    calendrier: () => `<main class="ecran avecnav" data-sc="c"><div class="grand">${titreMois()}<button class="i44 vert-p" data-a="sheet creer" aria-label="Nouvelle réservation">${ic('plus', 24, 2.4)}</button></div><div class="seg"><button class="${S.mois ? 'on' : ''}" data-a="mois 1">Mois</button><button class="${S.mois ? '' : 'on'}" data-a="mois 0">Chambres</button></div>
      ${S.mois ? `<div class="mois3 mt16">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => `<span class="f6 doux">${j}</span>`).join('')}${'<span></span>'.repeat(VIDES())}${joursMois().map((d) => `<button class="${d === S.jour ? 'on' : ''} ${d < AUJ ? 'passe' : ''}" data-a="jour ${d}" aria-label="${dd(d)}, ${occ(d).length} chambres prises">${anneau(occ(d).length / TOT)}<b>${d > 31 ? d - 31 : d}</b></button>`).join('')}</div>` : `<div class="mt8">${frise(S.m ? 32 : AUJ - 2, 16)}</div>`}<div class="mt24"><h2>${quand(S.jour)}</h2>${jourDetail(S.jour)}</div></main>`,
    discussions: () => {
      if (entree()) return listeEntree()
      const l = filtrer(S.filtre), ig = S.filtre === 'ig'
      return `<main class="ecran avecnav ${ig ? 'ig-l' : 'wa-l'}" data-sc="d">${teteWA()}<div class="mt8">${puces3()}</div><div class="pleine">${l.length ? (ig ? listeIG(l) : listeWA(l)) : vide('Rien ici', S.filtre === 'act' ? 'Personne ne vous attend.' : 'Changez de filtre pour voir le reste.')}</div></main>`
    },
    tino: () => {
      if (S.ob.fini || S.ob.tard) return `<main class="ecran avecnav" data-sc="t"><div class="bleu"><div class="duo-t onglet ${S.actif ? '' : 'seul'}"><div class="place-m">${S.actif ? mini(enTravail()) : ''}</div><div class="scene ombre-t" data-tino="${S.actif ? 'presente' : 'repos'}" data-cadre="corps" data-cle="p1"></div></div><div class="centre"><h1 class="f2">Tino</h1><p class="doux">${dureeTino()}</p></div><div class="gestes trois">${[['mic', 'Demander', 'go ask'], ['cible', 'Ce qu’il fait', 'go autonomie'], [S.actif ? 'pause' : 'play', S.actif ? 'Pause' : 'Reprendre', 'actif']].map((g) => `<button data-a="${g[2]}"><span>${ic(g[0], 24)}</span>${g[1]}</button>`).join('')}</div></div><div class="panneau">${profilCorps()}</div></main>`
      const { n, p } = S.ob
      if (n === 0) { const q = Math.min(p, PHRASES.length), der = q === PHRASES.length, x = q ? PHRASES[q - 1] : ['Moi, c’est Tino.', 'Votre nouvel employé.', 'salut']; return `<div class="story s${q}">${obBarres(PHRASES.length + 1, q, !der)}<div class="story-h"><span></span>${btn('Plus tard', 'plustard', 'nu mini')}</div><div class="story-t" key="${q}"><h1 class="f1">${x[0]}</h1><p class="f3 doux mt12">${x[1]}</p></div><div class="duo-t ${q ? '' : 'seul'}">${q ? `<div class="place-m">${mini(x[3])}</div>` : ''}<div class="scene ombre-t" data-tino="${x[2]}" data-cadre="corps" data-cle="s${q}" ${q === 0 ? 'data-tour' : ''}></div></div><button class="zone g" data-a="ob -1" aria-label="Précédent"></button><button class="zone d" data-a="ob 1" aria-label="Suivant"></button><div class="story-b">${btn(der ? 'On commence' : 'Suivant', 'ob 1', 'tin large')}</div></div>` }
      if (S.ob.ana) return `<div class="story etape">${obBarres(5, 1)}<header class="haut" style="padding:0">${ib('chevL', 'ob -1', 'Retour')}<h1></h1><span class="i44"></span></header>${ecranAnalyse()}${S.ob.ana.ok ? btn('Continuer', 'ob 1', 'tin large') : ''}</div>`
      const v = VUES()[n]; if (v.plein) return `<div class="story etape">${obBarres(5, n - 1)}<header class="haut" style="padding:0">${ib('chevL', 'ob -1', 'Retour')}<h1></h1>${btn('Plus tard', 'plustard', 'nu mini')}</header><main class="ecran modes-e" data-sc="o${n}" style="padding:0 16px 24px;margin:0 -16px">${n === 5 ? '' : `<h1 class="f1">${v.t}</h1>`}${v.c()}</main>${suite(v)}</div>`
      return `<div class="story etape">${obBarres(5, n - 1)}<header class="haut" style="padding:0">${ib('chevL', 'ob -1', 'Retour')}<h1></h1>${btn('Plus tard', 'plustard', 'nu mini')}</header><main class="ecran" data-sc="o${n}" style="padding:0 16px 40px;margin:0 -16px"><div class="scene ombre-t" style="height:${n === 5 ? 260 : 170}px" data-tino="${v.g}" data-cadre="${n === 5 ? 'corps' : 'buste'}" data-cle="e${n}"></div><h1 class="f2">${v.t}</h1><p class="doux mt4">${v.s}</p><div class="mt16">${v.c()}</div></main>${suite(v)}</div>`
    },
    tap: (id) => ecranTap(id),
    hotel: () => `${teteB(`<h1>${HOTEL.nom}</h1>`, ib('trendUp', 'go chiffres', 'Chiffres du mois', 'plein'))}<main class="ecran avecnav" data-sc="p">${hotelCorps()}</main>`,
  },
  ficheTete: (r) => `<div class="centre">${ava(r, 72)}<p class="fort mt12">${esc(r.name)}</p><p class="f1">${r.st === 'bloc' ? (r.ferme ? 'Fermée' : 'Prise') : fmt(reste(r) || r.total)}</p><p class="doux">${r.st === 'bloc' ? CHAN[r.chan][0] : reste(r) ? 'reste à payer' : 'tout est payé'}</p><p class="mt8">${etat(r)}</p></div>`,
  // la rencontre avec Tino et l'écran sans contact restent de nuit
  nuit: (c) => ['tap', 'num', 'code'].includes(c.s) || c.s === 'tino' && !S.ob.fini && !S.ob.tard,
  apres: (c) => {
    anaAvance(); jouerModes(); if (c.s === 'rencontre') { S.r.msgs.forEach((m) => { delete m.neuf }); rAvance() }
    // le code reçu se remplit tout seul, comme sur iPhone
    clearTimeout(APP.tc); if (c.s === 'code' && S.code.length < 6 && !Q.has('fixe')) APP.tc = setTimeout(() => { if (cur().s === 'code') ACT.touche('482913'[S.code.length]) }, S.code ? 130 : 1500)
    // iOS teinte la barre d'état avec le fond de la page : on lui donne la couleur du haut de l'écran
    if (innerWidth < 600) { const f = getComputedStyle(el).getPropertyValue('--haut-fond').trim() || getComputedStyle(el).getPropertyValue('--fond').trim(); document.documentElement.style.background = document.body.style.background = f; document.querySelector('meta[name=theme-color]').content = f }
     clearInterval(APP.tm); if (c.s === 'tino' && S.pile.length === 1 && (S.ob.fini || S.ob.tard) && S.actif && !Q.has('fixe')) APP.tm = setInterval(() => { const z = el.querySelector('.place-m'); if (z) { S.tour = (S.tour || 0) + 1; z.innerHTML = typo(mini(enTravail())) } }, 5200)
    const s = el.querySelector('.soldes'); if (s) { const f = () => { const i = Math.round(s.scrollLeft / s.clientWidth); el.querySelectorAll('.pts i').forEach((n, k) => n.classList.toggle('on', k === i)) }; s.onscroll = f; f() } },
}
/* Les stories avancent seules ; le doigt posé les arrête */
document.addEventListener('animationend', (e) => { if (e.animationName === 'remplir' && S.ob.n === 0 && S.ob.p < PHRASES.length) ACT.ob(1) })
document.addEventListener('pointerdown', () => el.classList.add('tenu')); addEventListener('pointerup', () => el.classList.remove('tenu')); addEventListener('pointercancel', () => el.classList.remove('tenu'))
