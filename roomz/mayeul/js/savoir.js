/* Les deux cercles à gauche de Tino (Adrien, 29/12) : « Formation » est le programme connu d'avance, en % ; « Besoins » est ce que Tino a remarqué
   dans les conversations et qui lui manque, en nombre. « Formation » s'ouvre sur ses secteurs ; dans chacun, on répond d'un geste, avec ses mots ou en dictant, une question après l'autre. */
/** Du plus demandé au moins demandé. `qui` : les clients, avec leurs mots ; une réservation (la demande est ajoutée à sa conversation) ou, sans texte, une conversation où la demande est déjà.
    Une forme par besoin : `photos` (donner), `d` (dire, `d` est ce qu'on dicterait), `r` (autoriser), `choix` (deux réponses déjà données : laquelle garder). `f` range la réponse dans « Votre hôtel ». */
const PATIENTE = ['Lo averiguo y te digo 🙌', 'Je me renseigne et je vous dis.']
const BESOINS = () => [
  { t: 'Je n’ai pas de photos de la cabane.', s: 'On me demande toujours l’intérieur.', photos: 'cab',
    qui: [['agustin', '¿Tenés fotos de la cabaña por dentro?', 'Vous avez des photos de l’intérieur de la cabane ?'], ['mendez', '¿Me mandás fotos de la cabaña?', 'Vous m’envoyez des photos de la cabane ?'], ['soto', '¿Cómo es la cabaña? ¿Hay fotos?', 'Elle est comment, la cabane ? Il y a des photos ?'], ['j2', 'Mi hija quiere ver la cabaña 😊', 'Ma fille veut voir la cabane.'], ['j7', '¿Tienen fotos de las camas?', 'Vous avez des photos des lits ?']], f: () => {} },
  { t: 'Je peux envoyer le code de la porte ?', s: 'Pour ceux qui arrivent tard, le jour même.', r: ['Oui, s’ils ont payé', 'Non, j’accueille tout le monde'],
    qui: [['emily'], ['paula', 'Llegamos a las 23 h, ¿cómo entramos?', 'On arrive à 23 h, on entre comment ?'], ['carla', '¿Hay alguien en recepción a medianoche?', 'Il y a quelqu’un à la réception à minuit ?'], ['j1', 'Nuestro bus llega a la 1. ¿Podemos entrar?', 'Notre bus arrive à 1 h. On pourra entrer ?']],
    f: (v, j) => retenir('Code de la porte', j === 0 ? 'envoyé le jour même, si c’est payé' : j === 1 ? 'jamais envoyé, vous accueillez' : v, 'Arrivée et départ') },
  { t: 'Comment vient-on de la gare routière ?', s: 'Je ne sais jamais quoi répondre.', d: 'Dix minutes à pied. Avec des valises, on vient vous chercher.',
    qui: [['nico', '¿Cómo llego desde la terminal?', 'Comment je viens de la gare routière ?'], ['lautaro', '¿Se puede ir caminando desde la terminal?', 'On peut venir à pied de la gare routière ?'], ['j6', '¿Hay taxi en la terminal?', 'Il y a des taxis à la gare routière ?']], f: (v) => retenir('Depuis la gare routière', v, 'Arrivée et départ') },
  { t: 'Le lit en plus, il est offert ou pas ?', s: 'J’ai lu deux réponses. Je garde laquelle ?',
    choix: [['Offert', 'Vous, à Ana', 'ines', () => S.options.push(['Lit en plus', 0, 'offert'])], [`${fmt(15000)} par séjour`, 'Mateo, à Hugo', 'mateo', () => S.options.push(['Lit en plus', 15000, 'par séjour'])]],
    qui: [['ana', '¿Se puede agregar una cama?', 'On peut ajouter un lit ?', 'Inés', '¡Sí, claro! Va de regalo.', 'Oui, bien sûr ! C’est offert.'], ['hugo', '¿Hay lugar para una cama más?', 'Il y a de la place pour un lit de plus ?', 'Mateo', 'Sí, son $ 15.000 por la estadía.', 'Oui, c’est 15 000 $ pour le séjour.']], f: (v, j) => S.besoins.find((b) => b.choix).choix[j][3]() },
]
/** La demande de ce client, dans sa conversation, avec la réponse qu'il a eue. */
const demandes = (id, h = '18:31') => BESOINS().flatMap((b) => b.qui.filter((q) => q[0] === id && q[1]).flatMap((q) => [{ t: q[1], fr: q[2], h }, { me: 1, by: q[3] || 'Tino', t: q[4] || PATIENTE[0], fr: q[5] || PATIENTE[1], h }]))
const filB = (q) => resa(q[0]) ? convDe(resa(q[0])) : conv(q[0])

/* ── Ce qu'il sait, secteur par secteur (Adrien, 29/12 : les vrais sujets, durs et généraux ; le petit-déjeuner en dernier).
   `sait` : ce que l'app connaît déjà, sans rien demander. Le grand cercle est la moyenne des secteurs. ── */
const JOUR = ['Arrivée et départ', 'Vie sur place'] /* ce qui décrit l'hôtel ; les autres groupes sont des consignes */, nbRegles = (f) => somme(S.regles.filter((g) => f(JOUR.includes(g[0]))), (g) => g[1].length)
const SECTEURS = [
  { id: 'regles', i: 'rules', t: 'Vos règles', s: 'Annulation, casse, bruit', sait: () => nbRegles((j) => !j) },
  { id: 'prix', i: 'billet', t: 'Vos prix', s: 'Remises, dernière minute', sait: () => TYPES.length + S.options.length },
  { id: 'tino', i: 'tino', t: 'Ce que je fais pour vous', s: 'Réserver, relancer', sait: () => S.modes.filter((m) => m[2] >= 0).length },
  { id: 'cas', i: 'alert', t: 'Les cas difficiles', s: 'Client furieux, urgence', sait: () => 0 },
  { id: 'place', i: 'maison', t: 'L’hôtel au quotidien', s: 'Petit-déjeuner, bagages, wifi', sait: () => nbRegles((j) => j) },
]
const manque = (s) => S.questions.filter((q) => !q.ok && (!s || q.s === s)), secteur = (id) => SECTEURS.find((x) => x.id === id), aFormer = () => SECTEURS.filter((x) => manque(x.id).length)
/** En %, un secteur ou (sans rien) la moyenne. */
const savoir = (id) => {
  if (!id || id === 'tout') return S.ob.fini ? Math.round(somme(SECTEURS, (x) => savoir(x.id)) / SECTEURS.length) : S.ob.n * 10
  const n = secteur(id).sait() + S.questions.filter((q) => q.s === id && q.ok && !q.g).length; return Math.round(n / (n + manque(id).length) * 100)
}
/** Un mode changé dans « Ce qu'il fait » corrige la réponse qui en parlait : jamais deux versions. */
const accorde = (i) => { const q = S.questions.find((x) => x.m === i), on = S.modes[i][2]; if (q && q.ok) { const non = q.ok === q.r[q.r.length - 1]; if (on && non) q.ok = q.r[0]; else if (!on && !non) q.ok = q.r[q.r.length - 1] } }
/** Il remarque avec le temps : rien le premier jour. */
const besoins = () => vecu() ? S.besoins.filter((c) => !c.ok) : []

/* ── Les cercles. `S.jv` : la valeur déjà montrée ; le cercle part de là et monte. ── */
const cercle = (dedans, arcs) => `<span class="jauge"><svg viewBox="0 0 84 84" aria-hidden="true">${arcs}</svg>${dedans}</span>`
const vuJ = (id) => S.jv[id] || 0
const jaugeP = (id, dedans) => cercle(dedans, `<circle cx="42" cy="42" r="38"/><circle class="${vuJ(id) ? 'on' : ''}" data-arc="${id}" cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="${100 - vuJ(id)}"/>`)
const pctJ = (id) => `<span data-pct="${id}">${vuJ(id)}</span>`, jaugeF = (id = 'tout') => jaugeP(id, `<b>${pctJ(id)}<small>%</small></b>`)
const jaugeC = () => { const l = S.besoins, n = besoins().length, p = 100 / l.length; return cercle(`<b>${n || ic('check', 28, 3)}</b>`, l.map((_, k) => `<circle class="${vecu() && k < l.length - n ? 'on' : ''}" cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="${p - 11} ${111 - p}" stroke-dashoffset="${-(k * p + 5.5)}"/>`).join('')) }
let jaugeR = 0
/** Chaque cercle à l'écran monte jusqu'à ce que Tino sait, sans redessiner. */
function jaugeMonte() {
  if (!(S.sheet && S.sheet.k === 'formation')) return
  const l = [...new Set([...el.querySelectorAll('[data-arc]')].map((n) => n.dataset.arc))].map((id) => [id, vuJ(id), savoir(id)]).filter((x) => x[1] !== x[2]); if (!l.length) return
  const pose = (id, v) => { S.jv[id] = Math.round(v); el.querySelectorAll(`[data-arc="${id}"]`).forEach((n) => { n.setAttribute('stroke-dashoffset', 100 - v); n.classList.toggle('on', v > 0) }); el.querySelectorAll(`[data-pct="${id}"]`).forEach((n) => { n.textContent = Math.round(v) }) }
  cancelAnimationFrame(jaugeR); if (calme || Q.has('fixe')) { l.forEach(([id, , a]) => pose(id, a)); return }
  const s = S, d = 400 + Math.min(700, Math.max(...l.map((x) => Math.abs(x[2] - x[1]))) * 12); let t0 = 0
  const pas = (t) => { if (S !== s) return; t0 = t0 || t; const u = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - u, 3); l.forEach(([id, de, a]) => pose(id, de + (a - de) * e)); if (u < 1) jaugeR = requestAnimationFrame(pas) }
  jaugeR = requestAnimationFrame(pas)
}

/* ── Les feuilles ── */
const teteJ = (j, t, s, g = '') => `<div class="tete-f tete-j">${g}${j}<div><h2>${t}</h2><p class="doux">${s}</p></div></div>`
const finJ = (t, s, b) => `<div class="centre fin-j"><span>${ic('check', 40, 3.2)}</span><h2>${t}</h2><p class="doux">${s}</p></div><div class="pile-b mt16">${b}</div>`
const champMots = (pale, p = 'Ou avec vos mots') => `<label class="input mots ${pale ? 'pale' : ''}"><input id="autre" placeholder="${p}" data-entree="autre" autocomplete="off" enterkeyhint="send"><button class="i44 mic" data-a="dicteq" aria-label="Dicter">${ic('mic', 22)}</button><button class="i44 ok" data-a="autre" aria-label="Valider">${ic('check', 20, 3)}</button></label>`
/** D'abord les secteurs, chacun son cercle ; on entre dans l'un, ses questions s'enchaînent. */
function feuilleFormation() {
  const e = S.fq, x = e.v && secteur(e.v)
  if (!x) { const n = aFormer().length; return teteJ(jaugeF(), 'Formation', n ? 'Plus j’en sais, moins je vous dérange.' : 'Je connais l’essentiel.') + `<div class="sect">${SECTEURS.map((y) => { const k = manque(y.id).length; return `<button data-a="secteur ${y.id}">${jaugeP(y.id, ic(k ? y.i : 'check', 19, k ? 2 : 3))}<span class="c"><b>${y.t}</b><small>${k ? y.s : 'Tout est su'}</small></span><span class="d">${pctJ(y.id)} %</span></button>` }).join('')}</div>${btn('Lui dire autre chose', 'sheet regle', 'nu large')}` }
  const l = manque(x.id), q = e.q && (!e.q.ok || e.dit) ? e.q : e.q = l[0], tete = teteJ(jaugeF(x.id), x.t, l.length ? `Encore ${pluriel(l.length, 'question')}` : 'Tout est su', ib('chevL', 'secteur', 'Tous les sujets', 'plein'))
  if (!q) { const s = aFormer()[0]; return tete + finJ('C’est retenu.', s ? 'On continue ?' : 'J’ai de quoi travailler seul.', s ? btn(s.t, `secteur ${s.id}`, 'pri') + btn('Plus tard', 'fermer', 'nu') : btn('Fermer', 'fermer', 'pri')) }
  const libre = e.dit && !q.r.includes(e.dit)
  return `${tete}<div class="q-j ${e.neuf ? 'neuf' : ''}"><b class="f3">${q.q}</b><p class="doux">${q.de}</p><div class="pile-b mt12">${q.r.map((r, j) => btn(r, e.dit ? '' : `apprendre ${j}`, e.dit === r ? 'pri' : e.dit ? 'pale' : '', e.dit === r ? 'check' : '')).join('')}${libre ? `<p class="mot-j">${ic('check', 18, 3)}${esc(e.dit)}</p>` : champMots(e.dit)}</div></div>
    ${l.length > 1 && !e.dit ? btn('Passer', 'passerq', 'nu large') : '<div class="q-v"></div>'}`
}
/** Un besoin à la fois : ce qui manque, qui l'a demandé (un appui montre leurs mots, puis la conversation), et de quoi le régler ici même. */
function feuilleBesoins() {
  const l = besoins(), e = S.bs, c = e.c && (!e.c.ok || e.dit) ? e.c : e.c = l[0], n = l.length
  if (!c) return teteJ(jaugeC(), 'Besoins', 'Tout est réglé') + finJ('Il ne me manque rien.', 'Je vous redis si ça change.', btn('Fermer', 'fermer', 'pri'))
  const qui = c.qui.map((q) => [filB(q), q])
  if (e.liste) return `<div class="tete-f tete-j">${ib('chevL', 'bqui', 'Retour', 'plein')}<div><h2>${pluriel(qui.length, 'client')}</h2><p class="doux">${c.t}</p></div></div>${carte(qui.map(([x, q]) => li({ av: ava(x, 44), t: esc(x.name), s: `« ${esc(q[2] || x.msgs[0].fr)} »`, a: `go chat:${x.id}` })))}`
  const dit = (k, a, on) => btn(k, e.dit ? '' : a, on ? 'pri' : e.dit ? 'pale' : '', on ? 'check' : ''), libre = e.dit && !e.ph && e.j === undefined ? `<p class="mot-j">${ic('check', 18, 3)}${esc(e.dit)}</p>` : ''
  const rep = c.photos ? e.ph ? `<div class="vign">${e.ph.slice(0, 3).map((u) => `<img src="${u}" alt="">`).join('')}</div><p class="mot-j">${ic('check', 18, 3)}${esc(e.dit)}</p>` : `<label class="btn pri">${ic('image', 20, 2.2)}Ajouter des photos<input id="b-photos" class="hors" type="file" accept="image/*" multiple></label>`
    : c.choix ? `<div class="sect">${c.choix.map(([v, d, k], j) => `<button class="${e.dit ? e.j === j ? 'pris' : 'pale' : ''}" data-a="${e.dit ? '' : `besoin ${j}`}">${ava(S.equipe.find((x) => x.id === k), 44)}<span class="c"><b>${v}</b><small>${d}</small></span>${e.j === j ? ic('check', 22, 3) : ''}</button>`).join('')}</div>`
    : c.r ? c.r.map((v, j) => dit(v, `besoin ${j}`, e.j === j)).join('') + (libre || champMots(e.dit)) : libre || champMots(0, 'Dites-le ou écrivez-le')
  return `${teteJ(jaugeC(), 'Besoins', 'Ce qui me manque')}<div class="q-j ${e.neuf ? 'neuf' : ''}"><b class="f3">${c.t}</b><p class="doux">${c.s}</p>
    <button class="b-qui" data-a="bqui"><span>${qui.slice(0, 4).map(([x]) => ava(x, 28, false)).join('')}</span>Demandé par ${qui.length} clients${ic('chevR', 16)}</button><div class="pile-b">${rep}</div></div>
    ${n > 1 && !e.dit ? btn('Passer', 'bpasser', 'nu large') : '<div class="q-v"></div>'}`
}
/** Réglé : il se coche, le cercle se remplit, la réponse va dans « Votre hôtel », le besoin suivant arrive. */
function regler(v, j, ph) {
  const c = S.bs.c; if (!c || S.bs.dit) return
  c.ok = v; c.f(v, j); const e = S.bs = { c, dit: v, j, ph }
  if (window.TINO) TINO.jouer('content', 1500); if (navigator.vibrate) navigator.vibrate(30); peindre()
  setTimeout(() => { if (S.bs !== e) return; S.bs = { neuf: 1 }; if (S.sheet && S.sheet.k === 'besoins') { peindre(); S.bs.neuf = 0 } }, ph ? 1800 : 1200)
}
document.addEventListener('change', (e) => { if (e.target.id !== 'b-photos' || !e.target.files.length) return; const l = [...e.target.files].map((f) => URL.createObjectURL(f)), c = S.bs.c; S.photos[c.photos] = [...(S.photos[c.photos] || []), ...l]; regler(`${pluriel(l.length, 'photo')} de la cabane`, undefined, l) })
/** Une réponse : elle se coche, le cercle monte, Tino est content, la question suivante arrive. */
function noter(q, r) {
  if (S.fq.dit) return
  q.ok = r; if (q.g) retenir(q.k, r, q.g); if (q.m && q.r.includes(r)) S.modes[q.m][2] = r === q.r[q.r.length - 1] ? 0 : 1
  S.autreq = 0; const e = S.fq = { ...S.fq, q, dit: r, neuf: 0 }
  if (window.TINO) TINO.jouer('content', 1500); if (navigator.vibrate) navigator.vibrate(30); peindre()
  setTimeout(() => { if (S.fq !== e) return; S.fq = { v: e.v, neuf: 1 }; const la = S.sheet && S.sheet.k === 'formation'; if (la && e.seul) fermer(); else if (la || cur().s === 'tino' && !S.sheet) { peindre(); S.fq.neuf = 0 } }, 1000)
}
let dicteT
Object.assign(ACT, {
  // sans rien : les secteurs ; avec un secteur : ses questions ; avec un numéro : cette question seulement
  former: (i) => { const q = S.questions[+i]; S.fq = !i ? {} : q ? { v: q.s, q, seul: 1 } : { v: i }; ouvrir('formation') },
  secteur: (id) => { S.fq = { v: id, neuf: 1 }; peindre(); S.fq.neuf = 0; const f = el.querySelector('.feuille'); if (f) f.scrollTop = 0 },
  besoins: () => { S.bs = {}; ouvrir('besoins') },
  besoin: (j) => { const c = S.bs.c; regler(c.r ? c.r[+j] : c.choix[+j][0], +j) },
  bqui: () => { S.bs.liste = !S.bs.liste; peindre() },
  bpasser: () => { if (S.bs.dit) return; const l = besoins(); S.bs = { c: l[(l.indexOf(S.bs.c) + 1) % l.length], neuf: 1 }; peindre(); S.bs.neuf = 0 },
  apprendre: (j) => noter(S.fq.q, S.fq.q.r[+j]),
  autre: () => { const v = texteDe('#autre'); if (!v) return; if (S.sheet && S.sheet.k === 'capa') ACT.capa(v); else if (S.sheet && S.sheet.k === 'besoins') regler(v); else noter(S.fq.q, v) },
  // la dictée est simulée : les mots arrivent dans le champ, on relit avant de valider
  dicteq: () => {
    const z = el.querySelector('#autre'), d = S.sheet && S.sheet.k === 'capa' ? PLUS[S.sheet.a][3] : S.sheet && S.sheet.k === 'besoins' ? S.bs.c.d || 'Oui, mais seulement s’ils me préviennent avant 20 h.' : S.fq.q.d; if (!z || z.closest('.ecoute')) return
    const l = z.closest('.mots'), m = d.split(' '); let k = 0; l.classList.add('ecoute'); z.placeholder = 'J’écoute…'; clearInterval(dicteT)
    setTimeout(() => { dicteT = setInterval(() => { if (!z.isConnected) { clearInterval(dicteT); return } z.value = m.slice(0, ++k).join(' '); z.scrollLeft = 1e4; if (k >= m.length) { clearInterval(dicteT); l.classList.remove('ecoute') } }, 110) }, 900)
  },
  passerq: () => { if (S.fq.dit) return; const l = manque(S.fq.v); S.fq = { v: S.fq.v, q: l[(l.indexOf(S.fq.q) + 1) % l.length], neuf: 1 }; peindre(); S.fq.neuf = 0 },
})

/* ── Ce que Tino suit (« Ses règles ») et ce qu'est l'hôtel (« Infos pratiques », dans Hôtel) sont séparés, demandé par Mayeul le 29/12.
   Rien n'y est écrit en double : les prix viennent de TYPES, les suppléments de S.options, le reste de S.regles et HOTEL. Une question sans réponse y est « À compléter ». ── */
const regle = (k) => { for (const g of S.regles) for (const r of g[1]) if (r[0] === k) return r[1]; return '' }
const maj1 = (t) => t && t[0].toUpperCase() + t.slice(1)
const ligneD = (k, v, a, vide) => `<${a ? 'button' : 'div'} class="ld ${vide ? 'vide' : ''} ${v ? '' : 'seule'}" ${a ? `data-a="${a}"` : ''}><span>${k}</span>${v ? `<b>${v}</b>` : ''}</${a ? 'button' : 'div'}>`
const lignesPrixH = () => TYPES.map((t) => ligneD(`${t.nom}<small>${pluriel(t.n, 'chambre')} · ${pers(t.pers)}</small>`, `${fmt(t.prix)}<small>la nuit</small>`, 'go chambres'))
const partieD = (t, l) => `<section><h2>${t}</h2>${l.join('')}</section>`
const docHotel = () => page('Infos pratiques', `<div class="doc"><div class="doc-t"><div><h1 class="f2">${esc(HOTEL.nom)}</h1><p class="doux">${HOTEL.lieu}</p></div></div>
  ${partieD('Chambres et prix', lignesPrixH())}
  ${TYPES.map((x) => S.photos[x.id] ? partieD(`Photos de la ${x.nom.toLowerCase()}`, [`<div class="vign">${S.photos[x.id].map((u) => `<img src="${u}" alt="">`).join('')}</div>`]) : '').join('')}
  ${S.regles.filter((g) => JOUR.includes(g[0])).map(([g, l]) => partieD(g, [...l.map((r) => ligneD(esc(r[0]), esc(maj1(r[1])))), ...S.questions.map((q, i) => q.g === g && !q.ok ? ligneD(q.k, 'À compléter', `former ${i}`, 1) : '')])).join('')}
  ${partieD('Suppléments', S.options.map((o) => ligneD(o[1] ? `${o[0]}<small>${o[2]}</small>` : o[0], o[1] ? fmt(o[1]) : 'Offert')))}
  ${partieD('Contact', [ligneD('WhatsApp', HOTEL.tel), ligneD('Instagram', HOTEL.insta), ligneD('Page', HOTEL.page)])}</div>`)

/* ── Ses règles. Tino n'en change jamais une seul : il en propose, l'hôtelier valide (Mayeul, 29/12). ── */
const PROPOSE = { t: 'Pour un groupe, je vous préviens avant de donner un prix.', k: 'Groupes', v: 'vous prévenir avant de donner un prix', de: 'Remarqué avec Escuela 24 et Comparsa Los Duendes.' }
const carteProp = () => vecu() && !S.prop ? sec('Tino propose une règle', `<div class="carte pad"><b class="fort">${PROPOSE.t}</b><p class="doux f5 mt4">${PROPOSE.de}</p><div class="duo-b mt12">${btn('Valider', 'propok', 'pri')}${btn('Modifier', 'propmod')}</div>${btn('Non merci', 'propnon', 'nu large')}</div>`) : ''
const consignes = () => S.regles.filter((g) => !JOUR.includes(g[0]) && g[1].length)
const reponses = () => S.questions.filter((q) => q.ok && !q.g)
const nbConsignes = () => somme(consignes(), (g) => g[1].length) + reponses().length
const ecranRegles = () => page('Ses règles', `<p class="doux">Il les suit à la lettre. Il n’en change aucune sans vous.</p>${carteProp()}
  ${consignes().map(([g, l]) => sec(g, carte(l.map((r) => r[1] ? li({ t: esc(r[0]), ds: esc(r[1]) }) : `<p class="li mot-r">${esc(r[0])}</p>`)))).join('')}
  ${SECTEURS.map((x) => { const l = reponses().filter((q) => q.s === x.id); return l.length ? sec(x.t, carte(l.map((q) => li({ t: q.k, s: esc(maj1(q.ok)) })))) : '' }).join('')}
  <div class="mt24">${btn('Lui apprendre une règle', 'sheet regle', 'pri large')}</div>`)

/* ── L'écran de Tino, celui de la maquette 1 : ce qui lui manque, une question à la fois, un clic pour répondre ou « Autre » pour le dire à sa façon ; puis son travail.
   Les deux cercles « Formation » et « Besoins » et la fiche « Votre hôtel » restent dans retenu/. ── */
const carteQ = () => {
  const l = manque(), e = S.fq, q = e.q && e.dit ? e.q : S.qi && !S.qi.ok ? S.qi : l[0]; if (!q) return ''
  S.qi = q; const i = S.questions.indexOf(q), libre = e.dit && !q.r.includes(e.dit)
  return sec(`Il lui manque ${pluriel(l.length + (e.dit ? 1 : 0), 'réponse')}`, `<div class="carte pad q-j q-t ${e.neuf ? 'neuf' : ''}"><b class="fort">${q.q}</b><p class="doux f5">${q.de}</p><div class="pile-b mt12">${q.r.map((r, j) => btn(r, e.dit ? '' : `repq ${i}:${j}`, e.dit === r ? 'pri' : e.dit ? 'pale' : '', e.dit === r ? 'check' : '')).join('')}${libre ? `<p class="mot-j">${ic('check', 18, 3)}${esc(e.dit)}</p>` : S.autreq ? champMots(0, 'Avec vos mots') : btn('Autre', e.dit ? '' : 'autreq', e.dit ? 'pale' : '')}</div></div>`, l.length > 1 && !e.dit ? ['Passer', 'passeq'] : 0)
}
const profilCorps = () => { const n = besoins().length; return `${S.ob.fini ? carteQ() : `<div class="mt16">${carte(li({ i: 'livre', t: 'Finir de lui apprendre la maison', s: '2 minutes', a: 'reprendre' }))}</div>`}
  ${sec('Son travail', carte(li({ i: 'cible', t: 'Ce qu’il fait seul', s: `${S.modes.filter((m) => m[2] === 1).length} sujets sur ${S.modes.filter((m) => m[2] >= 0).length}`, a: 'go autonomie' }), li({ i: 'edit', t: 'Sa façon d’écrire', s: 'La vôtre. À tester', a: 'go style' }), li({ i: 'rules', t: 'Ses règles', s: vecu() && !S.prop ? `${pluriel(nbConsignes(), 'règle')}, 1 proposée` : pluriel(nbConsignes(), 'règle'), a: 'go regles' }), n ? li({ i: 'alert', t: 'Ce que les clients demandent', s: pluriel(n, 'réponse qui manque', 'réponses qui manquent'), a: 'besoins' }) : '', S.ob.fini ? li({ i: 'clock', t: 'Ce qu’il a fait aujourd’hui', s: pluriel(S.log.length, 'action'), a: 'go journal' }) : ''))}
  ${S.ob.fini ? `<div class="mt12">${carte(li({ i: 'play', t: 'Revoir sa présentation', a: 'onboarding' }))}</div>` : ''}` }
const ecranTino = () => `${haut('', '<span class="i44"></span>')}<main class="ecran" data-sc="t"><h1 class="hors">Réglages de Tino, ${dureeTino()}</h1><div class="scene ombre-t" style="height:250px" data-tino="${S.ob.fini && !S.actif ? 'dort' : 'repos'}" ${auTravail() ? '' : 'data-eteint'} ${S.ob.fini ? 'data-tape="journal"' : ''} data-cadre="corps" data-cle="p1"></div><p class="centre doux">${maj1(dureeTino())}${S.ob.fini ? ` · formé à ${savoir()} %` : ''}</p>
  <div class="gestes trois">${[['chat', 'Écrire', 'go ask'], ['cible', 'Ce qu’il fait', 'go autonomie'], [S.actif ? 'pause' : 'play', S.actif ? 'Pause' : 'Reprendre', 'actif']].map((g) => `<button data-a="${g[2]}"><span>${ic(g[0], 24)}</span>${g[1]}</button>`).join('')}</div>${profilCorps()}</main>`
Object.assign(ACT, {
  repq: (a) => { const [i, j] = a.split(':'), q = S.questions[+i]; S.autreq = 0; S.fq = {}; noter(q, q.r[+j]) },
  autreq: () => { S.autreq = 1; S.fq = { q: S.qi }; peindre(); const z = el.querySelector('.q-t #autre'); if (z) z.focus() },
  passeq: () => { const l = manque(); S.autreq = 0; S.qi = l[(l.indexOf(S.qi) + 1) % l.length]; S.fq = { neuf: 1 }; peindre(); S.fq.neuf = 0 },
  propok: () => { S.prop = 1; retenir(PROPOSE.k, PROPOSE.v, 'Vos consignes'); peindre(); dire('Règle ajoutée. Tino l’applique.') },
  propnon: () => { S.prop = 1; peindre(); dire('D’accord, je n’y touche pas.') },
  propmod: () => { S.redit = PROPOSE.t; ouvrir('regle') },
})
