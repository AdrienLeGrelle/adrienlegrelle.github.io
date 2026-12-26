/* Quatre idées d'app. Chacune a son accueil, sa façon de valider une réponse et son calendrier. */
const jours = (n = 16, f = (d) => '') => `<div class="jours" data-sc="jours">${Array.from({ length: n }, (_, i) => AUJ + i).map((d) => `<button class="${d === S.jour ? 'on' : ''}" data-a="jour ${d}" aria-label="${jour(d)} ${d > 31 ? d - 31 : d}, ${occ(d).length} chambres prises sur ${TOT}"><small>${d === AUJ ? 'auj.' : jour(d).slice(0, 3)}</small><b>${d > 31 ? d - 31 : d}</b>${f(d)}</button>`).join('')}</div>`
const sesjours = (d) => { const l = [['Arrivent', occ(d).filter((r) => r.a === d)], ['Partent', dep(d)], ['Restent', occ(d).filter((r) => r.a < d)]]; return l.filter((x) => x[1].length).map(([t, x]) => `<h3>${t} · ${x.length}</h3><div class="bloc">${x.map((r) => resaRow(r, d)).join('')}</div>`).join('') || '<p class="vide">Rien ce jour-là.</p>' }

const APPS = {
  /* ═══ 1. COMPTE : l'hôtel se lit comme un compte en banque ═══ */
  1: {
    tabs: [['home', 'building', 'Accueil'], ['msgs', 'chat', 'Messages'], ['cal', 'calendar', 'Calendrier'], ['hotel', 'settings', 'Hôtel']], boite: 'msgs',
    home(c) {
      const o = occ(AUJ).length, P3 = [['Ce soir', `${o}<i>/${TOT}</i>`, phraseReste(AUJ), 'go cal'], ['Encaissé en décembre', fmt(enc()), `${S.resas.filter((r) => r.st === 'att').length} paiements attendus`, 'go stats'], ['Tino, ce matin', `${S.log.length}`, 'voyageurs suivis sans vous', 'go agent']]
      const mv = [...S.resas.filter((r) => r.id === 'martina' && r.st === 'ok').map((r) => [r, 'A payé · confirmée', `+ ${fmt(r.total)}`, 'okc', 'go resa:martina']),
        [conv('emily'), conv('emily').busy ? 'Tino répond en ce moment' : 'Tino a répondu', conv('emily').h, '', 'go chat:emily'], [conv('sofia'), 'Lien de paiement envoyé', fmt(190000), 'attc', 'go chat:sofia'], [conv('agustin'), 'Paie cet après-midi', fmt(420000), 'attc', 'go chat:agustin'], [conv('torres'), 'Tino a répondu', '8:05', '', 'go chat:torres'], [conv('vale'), 'A payé hier', `+ ${fmt(320000)}`, 'okc', 'go resa:vale']]
      return page(c, `<header class="top1"><button data-a="go membre:ines" aria-label="Votre compte">${ava(S.equipe[0], 42)}</button><button class="cher" data-a="go ask">${tino(28)}Demandez à Tino</button><button class="rond verre" data-a="go stats" aria-label="Chiffres">${ic('trendUp')}</button></header>`,
        `<div class="pager" data-sc="pager">${P3.map((p) => `<button data-a="${p[3]}"><span>${p[0]}</span><strong>${p[1]}</strong><em>${p[2]}</em></button>`).join('')}</div><div class="pts1"><i class="on"></i><i></i><i></i></div>
        <div class="acts">${[['chat', 'Répondre', act()[0] ? `go chat:${act()[0].id}` : 'go msgs'], ['plus', 'Réserver', `sheet neuf:${AUJ + 2}`], ['card', 'Encaisser', du()[0] ? `sheet pay:${du()[0].id}` : 'go cal'], ['mic', 'Parler', 'sheet vocal']].map(([i, t, a]) => `<button data-a="${a}"><span>${ic(i, 25)}</span>${t}</button>`).join('')}</div>
        <div class="bloc"><div class="bt"><h2>${act().length ? 'À vous' : 'Tout est à jour'}</h2>${act().length ? `<b class="nb">${act().length}</b>` : ic('check', 24, 3)}</div>${act().map((x) => `<button class="rr" data-a="go chat:${x.id}">${ava(x, 48)}<span class="lt"><b>${esc(x.name)}</b><small>${x.why}</small></span><span class="voir">Répondre</span></button>`).join('') || '<p class="vide">Personne ne vous attend. Tino veille.</p>'}</div>
        <div class="bloc"><div class="bt"><h2>Ça bouge</h2><button data-a="go agent">Tout voir</button></div>${mv.map(([x, t, d, k, a]) => `<button class="rr" data-a="${a}">${ava(x, 48)}<span class="lt"><b>${esc(x.name)}</b><small>${t}</small></span><span class="mt ${k}">${d}</span></button>`).join('')}</div>
        <div class="bloc"><div class="bt"><h2>Aujourd’hui</h2><button data-a="go cal">Calendrier</button></div>${arr(AUJ).map((r) => resaRow(r, AUJ)).join('')}${dep(AUJ).map((r) => resaRow(r, AUJ)).join('')}</div>`, { nav: 1, cl: 'c1h' })
    },
    fond: () => '',
    apres() { const p = el.querySelector('.pager'); if (p) p.onscroll = () => el.querySelectorAll('.pts1 i').forEach((x, i) => x.classList.toggle('on', i === Math.round(p.scrollLeft / p.clientWidth))) },
  },

  /* ═══ 2. FIL : WhatsApp, pour de vrai. Le brouillon de Tino est déjà dans la barre. ═══ */
  2: {
    tabs: [['home', 'chat', 'Discussions'], ['cal', 'calendar', 'Séjours'], ['hotel', 'building', 'Hôtel']], boite: 'home',
    home(c) {
      const F = [['tout', 'Toutes'], ['act', `À vous ${act().length || ''}`], ['pay', 'À payer'], ['tino', 'Tino'], ['perso', 'Perso']]
      const row = (x) => { const d = draft(x); return `<button class="conv" data-a="go chat:${x.id}">${ava(x, 56, x.chan !== 'whatsapp')}<span class="ct"><span class="c1"><b>${esc(x.name)}</b><time class="${x.nb ? 'nv' : ''}">${x.h}</time></span><span class="c2"><span class="ap">${d && !x.tape ? `<b class="br">Brouillon :</b> ${esc(d.t)}` : apercu(x)}</span>${x.nb ? `<em>${x.nb}</em>` : ''}</span></span></button>` }
      return page(c, `<header class="wah"><button class="rond g" data-a="rien" aria-label="Plus">${ic('dots', 22, 3.4)}</button><span></span><button class="rond g" data-a="rien" aria-label="Photo">${ic('camera')}</button><button class="rond p" data-a="sheet neuf:${AUJ}" aria-label="Nouvelle réservation">${ic('plus', 24, 2.4)}</button></header>`,
        `<h1 class="wat">Discussions</h1><button class="cherche" data-a="go ask">${ic('search', 19)}Demander à Tino ou rechercher</button><div class="chips" data-sc="chips">${F.map(([k, t]) => `<button class="${S.filtre === k ? 'on' : ''}" data-a="filtre ${k}">${t}</button>`).join('')}</div>
        ${S.filtre === 'tout' ? `<button class="conv epi" data-a="go ask">${tino(56)}<span class="ct"><span class="c1"><b>Tino</b><time>9:42</time></span><span class="c2"><span class="ap">${act().length ? `${act().length} voyageurs vous attendent` : 'Tout le monde a eu sa réponse'}, ${arr(AUJ).length} arrivent aujourd’hui</span>${ic('pin', 17)}</span></span></button>` : ''}${S.convs.filter((x) => S.filtre === 'tout' || x.cat === S.filtre).map(row).join('') || `<div class="rien">${tino(84)}<h2>Personne ne vous attend</h2><p>Tino s’occupe du reste.</p></div>`}`, { nav: 1 })
    },
    propose: (x, d) => `<div class="mot">${tino(26)}<span><b>${x.why}.</b> Tino a écrit la réponse, relisez et envoyez.</span>${x.drafts.length > 1 ? `<button data-a="alt ${x.id}">Une autre</button>` : ''}</div>${d.pay ? `<div class="joint">${carteMP(d.pay)}</div>` : ''}${S.tr ? `<p class="trad">${esc(d.fr)}</p>` : ''}${saisie(x, d.t)}`,
    cal(c) { return page(c, grand('Séjours', `<button class="rond p" data-a="sheet neuf:${S.jour}" aria-label="Nouvelle réservation">${ic('plus', 24, 2.4)}</button>`), `${jours(17, (d) => { const o = occ(d).length; return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><circle cx="20" cy="20" r="18" class="r1 ${o === TOT ? 'plein' : ''}" pathLength="100" stroke-dasharray="${o / TOT * 100} 100"/></svg>` })}<div class="jd"><h2>${quand(S.jour)}</h2><p>${occ(S.jour).length} sur ${TOT} · ${phraseReste(S.jour)}</p></div>${sesjours(S.jour)}`, { nav: 1 }) },
  },

  /* ═══ 3. UNE À LA FOIS : une seule décision à l'écran ═══ */
  3: {
    tabs: [['home', 'sparkles', 'Maintenant'], ['msgs', 'chat', 'Messages'], ['cal', 'calendar', 'Calendrier'], ['hotel', 'building', 'Hôtel']], boite: 'none',
    file() {
      S.tard = S.tard || []; S.vus = S.vus || []
      const l = [...S.plus.map((id) => ({ k: 'gagne:' + id, r: resa(id) })), ...act().map((x) => ({ k: 'msg:' + x.id + (x.etape || ''), x })), ...du().map((r) => ({ k: 'du:' + r.id, r }))].filter((f) => !S.vus.includes(f.k))
      return l.map((f, i) => [f, S.tard.lastIndexOf(f.k) + 1, i])
        // La carte du dessus ne change jamais sous le doigt : une nouveauté attend derrière.
        .sort((a, b) => (b[0].k === S.dessus) - (a[0].k === S.dessus) || a[1] - b[1] || a[2] - b[2]).map((x) => x[0])
    },
    couleur: (f) => f.k.startsWith('gagne') ? '#B9F3C9' : f.k.startsWith('du') ? '#CFE3FF' : { martina: '#FFE066', ramon: '#FFB59E', graciela: '#E2D2FF' }[f.x.id] || '#FFE066',
    face(f) {
      if (f.k.startsWith('gagne')) return `<div class="cg"><img src="img/tino-content.png" alt=""><h2>${esc(f.r.name)} a payé</h2><strong>${fmt(f.r.total)}</strong><p>${sous(f.r)}</p></div><div class="cb3"><button class="prim noir" data-a="passe ok">Super</button></div>`
      if (f.k.startsWith('du')) { const r = f.r; return `<div class="ch">${ava(r, 56)}<span><b>${esc(r.name)}</b><small>${T[r.type].nom} · ${r.pers} pers.</small></span></div><div class="cq"><p class="gq">Arrive aujourd’hui dès 14 h.</p><p class="gq">Il reste <u>${fmt(r.total - r.paid)}</u> à encaisser.</p></div><div class="cb3"><button class="rb" data-a="passe tard" aria-label="Plus tard">${ic('clock', 24)}</button><button class="prim noir" data-a="sheet pay:${r.id}">Encaisser</button></div>` }
      const x = f.x, d = draft(x), m = x.msgs.filter((y) => !y.me).slice(-1)[0], n = m.t.length
      return `<div class="ch">${ava(x, 56)}<span><b>${esc(x.name)}</b><small>${x.why}</small></span><button class="rb" data-a="go chat:${x.id}" aria-label="Voir la conversation">${ic('chat', 22)}</button></div>
        <div class="cq"><p class="gq ${n > 85 ? 'pt' : n > 50 ? 'my' : ''}">${esc(m.t)}</p><p class="fq">${esc(m.fr)}</p></div>
        <div class="cr"><div>${tino(30)}<b>Tino répondrait</b>${x.drafts.length > 1 ? `<button data-a="alt ${x.id}">Autre idée</button>` : ''}</div>${d.pay ? carteMP(d.pay) : ''}<p>${esc(d.t)}</p><small>${esc(d.fr)}</small></div>
        <div class="cb3"><button class="rb" data-a="passe tard" aria-label="Plus tard">${ic('clock', 24)}</button><button class="rb" data-a="edit ${x.id}" aria-label="Modifier">${ic('edit', 22)}</button><button class="prim noir" data-a="passe envoi:${x.id}">Envoyer ${ic('send', 19, 2.4)}</button></div>`
    },
    home(c) {
      const l = this.file(), n = l.length; S.dessus = n ? l[0].k : null; const haut = `<header class="top3"><button data-a="go hotel" aria-label="Mon hôtel">${ava(S.equipe[0], 44)}</button><h1>${n ? `${n} chose${n > 1 ? 's' : ''} pour vous` : 'Bonjour Inés'}</h1><button class="rond" data-a="go msgs" aria-label="Messages">${ic('chat', 25)}</button><button class="rond" data-a="go cal" aria-label="Calendrier">${ic('calendar', 25)}</button></header>`
      const bas = `<footer class="bas3">${demande()}</footer>`
      if (!n) { const at = S.convs.filter((x) => x.cat === 'pay').length; return `${etat()}${haut}<main class="calme"><div class="souffle"><i></i><i></i><img src="img/tino-salut.png" alt=""></div><h2>C’est tout pour l’instant</h2><p>Tino suit ${S.convs.filter((x) => x.cat === 'tino' || x.cat === 'pay').length} conversations, dont ${at} en attente de paiement. ${occ(AUJ).length} chambres sur ${TOT} sont prises ce soir.</p><button class="sec" data-a="go cal">Voir la journée</button></main>${bas}` }
      return `${etat()}${haut}<main class="pile3">${l.slice(0, 3).map((f, i) => `<article class="c3 n${i}" style="--k:${this.couleur(f)}" ${i ? 'aria-hidden="true" inert' : ''}>${this.face(f)}</article>`).reverse().join('')}</main>${bas}`
    },
    msgs(c) { const g = [['À vous', act()], ['En attente de paiement', S.convs.filter((x) => x.cat === 'pay')], ['Tino s’en occupe', S.convs.filter((x) => x.cat === 'tino')], ['Perso', S.convs.filter((x) => x.cat === 'perso')]]; return page(c, tete('Messages'), g.filter((x) => x[1].length).map(([t, l]) => `<h3>${t}</h3>${l.map(rowConv).join('')}`).join('')) },
    cal(c) { return page(c, tete('Calendrier', `<button class="rond" data-a="sheet neuf:${AUJ}" aria-label="Réserver">${ic('plus', 25)}</button>`), `<div class="sem">${Array.from({ length: 14 }, (_, i) => AUJ + i).map((d) => { const o = occ(d).length, r = TOT - o; return `<button data-a="jour3 ${d}" class="${S.jour === d ? 'on' : ''}"><span><b>${quand(d)}</b><small>${phraseReste(d)}</small></span><i class="lits">${Array.from({ length: TOT }, (_, k) => `<u class="${k < o ? 'p' : ''}"></u>`).join('')}</i></button>${S.jour === d ? `<div class="dep">${occ(d).map((x) => resaRow(x, d)).join('')}</div>` : ''}` }).join('')}</div>`) },
    apres(c) {
      if (c.s !== 'home') return
      const n = el.querySelector('.c3.n0'); if (!n) return; let x0, y0, dx = 0, pris = false
      n.onpointerdown = (e) => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; pris = true; S.drag = true; n.setPointerCapture(e.pointerId); n.style.transition = 'none' }
      n.onpointermove = (e) => { if (!pris) return; dx = e.clientX - x0; n.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; n.dataset.sens = dx > 50 ? 'oui' : dx < -50 ? 'non' : '' }
      n.onpointerup = n.onpointercancel = () => { if (!pris) return; pris = false; S.drag = false; n.style.transition = ''; const f = APP.file()[0]; if (dx < -90) A.passe('tard'); else if (dx > 90 && f.x) A.passe('envoi:' + f.x.id); else if (dx > 90 && f.k.startsWith('gagne')) A.passe('ok'); else { n.style.transform = ''; n.dataset.sens = ''; if (dx > 90 && f.r) A.sheet('pay:' + f.r.id) } dx = 0 }
    },
  },

  /* ═══ 4. MAISON : l'hôtel est dessiné, une fenêtre allumée est une chambre prise ═══ */
  4: {
    tabs: [['home', 'building', 'Maison'], ['msgs', 'chat', 'Messages'], ['cal', 'calendar', 'Mois'], ['hotel', 'settings', 'Réglages']], boite: 'msgs',
    fond: () => MONTS(),
    home(c) {
      const d = S.jour, f = (t) => { const l = occ(d, t); return Array.from({ length: T[t].n }, (_, i) => { const r = l[i]; return r ? `<button class="f on ${r.st === 'bloc' ? 'clos' : r.st}" data-a="sheet qui:${r.id}" aria-label="${T[t].nom}, ${esc(r.name)}">${r.st === 'bloc' ? chan(r.chan, 26) : ava(r, 36, false)}</button>` : `<button class="f" data-a="sheet fen:${t}/${d}" aria-label="${T[t].nom} libre">${ic('plus', 18, 2.4)}</button>` }) }
      const cab = f('cab'), dor = f('dor'), o = occ(d).length, n = act().length
      return `${etat()}<main class="corps m4" data-sc="home4"><div class="scene">${MONTS()}
        <div class="titre4"><b>${d === AUJ ? 'Ce soir' : quand(d)}</b><h1>${o === TOT ? 'Tout est complet' : `${o} chambres prises sur ${TOT}`}</h1><p>${o === TOT ? 'Toutes les fenêtres sont allumées.' : phraseReste(d)}</p></div>
        <div class="maison"><i class="toit"></i><div class="etage"><span>Suites</span>${f('sui').join('')}</div><i class="poutres"></i><div class="etage"><span>Doubles</span>${f('dbl').join('')}</div><i class="poutres"></i><div class="etage rdc"><span>Dortoirs</span>${dor[0]}<i class="porte"></i>${dor[1]}</div></div>
        <div class="hutte g"><i></i><div><span>Cabane</span>${cab[0]}</div></div><div class="hutte d"><i></i><div><span>Cabane</span>${cab[1]}</div></div>
        <button class="dit4" data-a="${n ? 'go msgs' : 'go agent'}"><img src="img/tino-${n ? 'coucou' : 'content'}.png" alt=""><span><b>${n ? `${n} voyageur${n > 1 ? 's' : ''} vous attend${n > 1 ? 'ent' : ''}` : 'Personne n’attend'}</b><small>${n ? act().map((x) => x.name.split(' ')[0]).join(', ').replace(/, ([^,]*)$/, ' et $1') : 'Je m’occupe de la suite.'}</small></span></button></div>
        <div class="sol">${jours(16, (x) => `<i class="h9"><u style="height:${occ(x).length / TOT * 100}%"></u></i>`)}${sesjours(d)}</div></main>${nav()}`
    },
    msgs(c) { const t = S.convs.filter((x) => x.cat === 'tino' || x.cat === 'pay'); return page(c, grand('Messages', `<button class="rond" data-a="go ask" aria-label="Demander à Tino">${tino(40)}</button>`), `${act().length ? `<h3 class="h1er">À la porte</h3>${act().map((x) => { const m = last(x); return `<button class="bloc porte4" data-a="go chat:${x.id}"><span class="p1">${ava(x, 46)}<span class="lt"><b>${esc(x.name)}</b><small>${x.why}</small></span><time>${x.h}</time></span><span class="p2">${esc(m.t)}</span></button>` }).join('')}` : `<div class="rien" style="padding:30px 20px"><img src="img/tino-content.png" alt="" style="height:140px"><h2>Personne à la porte</h2></div>`}<h3>Tino s’en occupe</h3><div class="bloc">${t.map(rowConv).join('')}</div><h3>Perso</h3><div class="bloc">${S.convs.filter((x) => x.cat === 'perso').map(rowConv).join('')}</div>`, { nav: 1 }) },
    propose: (x, d) => `<div class="p4"><img src="img/tino-propose.png" alt="Tino"><div class="bu"><small class="wl">${x.whyLong}</small>${d.pay ? carteMP(d.pay) : ''}<p>${esc(d.t)}</p>${S.tr ? `<small class="fr">${esc(d.fr)}</small>` : ''}</div></div><div class="pb"><button class="sec" data-a="edit ${x.id}">Modifier</button>${x.drafts.length > 1 ? `<button class="sec" data-a="alt ${x.id}">Autre</button>` : ''}<button class="prim" data-a="send ${x.id}">Envoyer</button></div>`,
    cal(c) { return page(c, grand('Décembre', `<button class="rond" data-a="sheet neuf:${S.jour}" aria-label="Réserver">${ic('plus', 24)}</button>`), `<div class="m9">${mois((d) => { const o = occ(d).length; return `<i class="n9 ${o === TOT ? 'plein' : ''}">${Array.from({ length: 9 }, (_, k) => `<u class="${8 - k < o ? 'p' : ''}"></u>`).join('')}</i><b>${d}</b>` })}</div>${jourDetail(S.jour)}`, { nav: 1 }) },
  },
}
/* Le ciel du soir et la Quebrada : trois rangées de cerros, une lumière à gauche. */
const MONTS = () => `<svg class="monts" viewBox="0 0 390 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ciel" x2="0" y2="1"><stop offset="0" stop-color="#3b1f4a"/><stop offset=".42" stop-color="#a3461f"/><stop offset=".72" stop-color="#f0a05a"/></linearGradient></defs><rect width="390" height="620" fill="url(#ciel)"/><circle cx="318" cy="196" r="26" fill="#ffdc82"/><g fill="#fff" opacity=".8"><circle cx="40" cy="66" r="1.400"/><circle cx="122" cy="34" r="1.200"/><circle cx="214" cy="62" r="1"/><circle cx="296" cy="28" r="1.500"/><circle cx="356" cy="84" r="1.200"/></g><path fill="#c8693a" d="M0 330C50 268 84 262 126 300s74 8 112-32 92-30 152 26v330H0Z"/><path fill="#b15530" d="M126 300c20 18 40 20 60 10l-40 60-80-10ZM238 268c30 6 50 40 40 90l-60-20Z" opacity=".6"/><path fill="#7a3a40" d="M0 400c60-54 110-40 156-8s120 20 234-52v284H0Z"/><path fill="#6b2b14" d="M0 520c80-26 150-30 220-22s120 4 170-10v136H0Z"/><path fill="#5a2210" d="M0 560c120-22 260-20 390 0v60H0Z"/><g fill="none" stroke="#43351f" stroke-linecap="round" stroke-width="9"><path d="M374 420v-74M374 392h-10q-6 0-6-6v-16M374 380h8q6 0 6-6v-10"/></g></svg>`
A.passe = (q) => {
  const n = el.querySelector('.c3.n0'), f = APP.file()[0]; if (!f) return
  if (n) { n.style.transform = q === 'tard' ? 'translateX(-130%) rotate(-14deg)' : q === 'ok' ? 'translateY(-120%)' : 'translateX(130%) rotate(14deg)'; el.querySelector('.pile3').classList.add('part') }
  setTimeout(() => { S.dessus = null; if (q === 'tard') S.tard.push(f.k); else if (q === 'ok') S.vus.push(f.k); else { const [, id] = q.split(':'); envoyer(id) } peindre() }, calme ? 0 : 290)
}
A.jour3 = (d) => bouge('fondu', () => { S.jour = S.jour === +d ? 0 : +d })
const APP = { propose: D.propose, ...APPS[V] }
document.documentElement.style.setProperty('--doodle', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" fill="none" stroke="#b9a48a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".38">${['bed', 'camera', 'smile', 'calendar', 'phone', 'mic', 'building', 'pin', 'clock', 'chat', 'globe', 'sparkles', 'like', 'lock', 'image', 'link'].map((k, i) => `<path transform="translate(${(i % 4) * 55 + 14 + (i > 7 ? 9 : 0)} ${(i / 4 | 0) * 55 + 12 + (i % 2) * 10}) rotate(${i * 37 % 50 - 25} 12 12)" d="${P[k]}"/>`).join('')}</svg>`)}")`)
const dep0 = Q.get('s'); if (dep0) { const [s, a] = dep0.split(':'); if (s === 'ob') { S.ob = +(a || 0); S.pile.push({ s: 'ob' }) } else S.pile = TABS().includes(s) ? [{ s }] : [{ s: 'home' }, { s, a }] }
peindre()
