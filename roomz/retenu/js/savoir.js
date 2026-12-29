/* Les deux cercles à gauche de Tino (Adrien, 29/12) : « Formation » monte à chaque chose apprise, « Conseils » se remplit à chaque conseil réglé.
   « Formation » s'ouvre sur ses secteurs ; dans chacun, on répond d'un geste, avec ses mots ou en dictant, une question après l'autre. */
const CONSEILS = () => [
  { i: 'trendUp', t: 'Montez le prix de la suite', s: `Samedi, vos ${T.sui.n} suites sont prises. Essayez ${fmt(T.sui.prix + 10000)} la nuit.`, b: 'Changer le prix', f: () => { T.sui.prix += 10000 } },
  { i: 'smile', t: 'Demandez un avis à Esteban', s: 'Il part aujourd’hui.', m: ['¡Gracias por venir, Esteban! ¿Nos dejás una reseña? Nos ayuda mucho 🙌', 'Merci d’être venu, Esteban ! Vous nous laissez un avis ? Ça nous aide beaucoup.'], b: 'Envoyer', f: (m) => ecrireA('esteban', m) },
  { i: 'soleil', t: 'Proposez les Salinas aux Torres', s: `Ils sont 4 et restent jusqu’au 21. L’excursion est à ${fmt(65000)} par personne.`, m: ['¿Quieren conocer las Salinas este fin de semana? Les organizo la excursión 😊', 'Vous voulez voir les Salinas ce week-end ? Je vous organise l’excursion.'], b: 'Envoyer', f: (m) => ecrireA('torres', m) },
]
const ecrireA = (id, [t, fr]) => { const c = convDe(resa(id)); adopte(c); c.msgs.push({ me: 1, by: 'Inés', t, fr, h: '9:42' }); c.h = '9:42' }

/* ── Ce qu'il sait, secteur par secteur (Adrien, 29/12 : les vrais sujets, durs et généraux ; le petit-déjeuner en dernier).
   `sait` : ce que l'app connaît déjà, sans rien demander. Le grand cercle est la moyenne des secteurs. ── */
const JOUR = ['Arrivée et départ', 'Vie sur place'], nbRegles = (f) => somme(S.regles.filter((g) => f(JOUR.includes(g[0]))), (g) => g[1].length)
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
const aVoir = () => S.conseils.filter((c) => !c.vu)

/* ── Les cercles. `S.jv` : la valeur déjà montrée ; le cercle part de là et monte. ── */
const cercle = (dedans, arcs) => `<span class="jauge"><svg viewBox="0 0 84 84" aria-hidden="true">${arcs}</svg>${dedans}</span>`
const vuJ = (id) => S.jv[id] || 0
const jaugeP = (id, dedans) => cercle(dedans, `<circle cx="42" cy="42" r="38"/><circle class="${vuJ(id) ? 'on' : ''}" data-arc="${id}" cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="${100 - vuJ(id)}"/>`)
const pctJ = (id) => `<span data-pct="${id}">${vuJ(id)}</span>`, jaugeF = (id = 'tout') => jaugeP(id, `<b>${pctJ(id)}<small>%</small></b>`)
const jaugeC = () => { const l = S.conseils, n = aVoir().length, p = 100 / l.length; return cercle(`<b>${n || ic('check', 28, 3)}</b>`, l.map((_, k) => `<circle class="${k < l.length - n ? 'on' : ''}" cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="${p - 11} ${111 - p}" stroke-dashoffset="${-(k * p + 5.5)}"/>`).join('')) }
const jauges = () => { const n = aFormer().length, c = aVoir().length; return `<div class="jauges"><button data-a="${S.ob.fini ? 'former' : 'reprendre'}" aria-label="Formation de Tino, ${savoir()} %">${jaugeF()}<b>Formation</b><small>${!S.ob.fini ? 'À finir' : n ? pluriel(n, 'sujet') : 'Complète'}</small></button><button data-a="conseiller" aria-label="Conseils de Tino, ${c} à voir">${jaugeC()}<b>Conseils</b><small>${c ? 'À voir' : 'À jour'}</small></button></div>` }
let jaugeR = 0
/** Chaque cercle à l'écran monte jusqu'à ce que Tino sait, sans redessiner. */
function jaugeMonte() {
  if (!['tino', 'regles'].includes(cur().s)) return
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
/** D'abord les secteurs, chacun son cercle ; on entre dans l'un, ses questions s'enchaînent. */
function feuilleFormation() {
  const e = S.fq, x = e.v && secteur(e.v)
  if (!x) { const n = aFormer().length; return teteJ(jaugeF(), 'Formation', n ? 'Plus j’en sais, moins je vous dérange.' : 'Je connais l’essentiel.') + `<div class="sect">${SECTEURS.map((y) => { const k = manque(y.id).length; return `<button data-a="secteur ${y.id}">${jaugeP(y.id, ic(k ? y.i : 'check', 19, k ? 2 : 3))}<span class="c"><b>${y.t}</b><small>${k ? y.s : 'Tout est su'}</small></span><span class="d">${pctJ(y.id)} %</span></button>` }).join('')}</div>${btn('Lui dire autre chose', 'sheet regle', 'nu large')}` }
  const l = manque(x.id), q = e.q && (!e.q.ok || e.dit) ? e.q : e.q = l[0], tete = teteJ(jaugeF(x.id), x.t, l.length ? `Encore ${pluriel(l.length, 'question')}` : 'Tout est su', ib('chevL', 'secteur', 'Tous les sujets', 'plein'))
  if (!q) { const s = aFormer()[0]; return tete + finJ('C’est retenu.', s ? 'On continue ?' : 'J’ai de quoi travailler seul.', s ? btn(s.t, `secteur ${s.id}`, 'pri') + btn('Plus tard', 'fermer', 'nu') : btn('Fermer', 'fermer', 'pri')) }
  const libre = e.dit && !q.r.includes(e.dit)
  return `${tete}<div class="q-j ${e.neuf ? 'neuf' : ''}"><b class="f3">${q.q}</b><p class="doux">${q.de}</p><div class="pile-b mt12">${q.r.map((r, j) => btn(r, e.dit ? '' : `apprendre ${j}`, e.dit === r ? 'pri' : e.dit ? 'pale' : '', e.dit === r ? 'check' : '')).join('')}${libre ? `<p class="mot-j">${ic('check', 18, 3)}${esc(e.dit)}</p>` : `<label class="input mots ${e.dit ? 'pale' : ''}"><input id="autre" placeholder="Ou avec vos mots" data-entree="autre" autocomplete="off" enterkeyhint="send"><button class="i44 mic" data-a="dicteq" aria-label="Dicter">${ic('mic', 22)}</button><button class="i44 ok" data-a="autre" aria-label="Valider">${ic('check', 20, 3)}</button></label>`}</div></div>
    ${l.length > 1 && !e.dit ? btn('Passer', 'passerq', 'nu large') : '<div class="q-v"></div>'}`
}
function feuilleConseils() {
  const l = aVoir(), c = l[0], tete = teteJ(jaugeC(), 'Conseils', l.length ? `Encore ${l.length} pour aujourd’hui` : 'Tout est vu')
  if (!c) return tete + finJ('C’est tout pour aujourd’hui.', 'Je continue de regarder.', btn('Fermer', 'fermer', 'pri'))
  return `${tete}<div class="q-j ${S.cneuf ? 'neuf' : ''}"><b class="f3">${c.t}</b><p class="doux">${c.s}</p>${c.m ? `<p class="mot-j">${c.m[0]}<small>${c.m[1]}</small></p>` : ''}</div><div class="pile-b mt16">${btn(c.b, 'conseil 1', 'pri')}${btn('Non merci', 'conseil 0', 'nu')}</div>`
}
/** Une réponse : elle se coche, le cercle monte, Tino est content, la question suivante arrive. */
function noter(q, r) {
  if (S.fq.dit) return
  q.ok = r; if (q.g) retenir(q.k, r, q.g); if (q.m && q.r.includes(r)) S.modes[q.m][2] = r === q.r[q.r.length - 1] ? 0 : 1
  const e = S.fq = { ...S.fq, q, dit: r, neuf: 0 }
  if (window.TINO) TINO.jouer('content', 1500); if (navigator.vibrate) navigator.vibrate(30); peindre()
  setTimeout(() => { if (S.fq !== e) return; S.fq = { v: e.v, neuf: 1 }; const la = S.sheet && S.sheet.k === 'formation'; if (la && e.seul) fermer(); else if (la) { peindre(); S.fq.neuf = 0 } }, 1000)
}
let dicteT
Object.assign(ACT, {
  // sans rien : les secteurs ; avec un secteur : ses questions ; avec un numéro : cette question seulement
  former: (i) => { const q = S.questions[+i]; S.fq = !i ? {} : q ? { v: q.s, q, seul: 1 } : { v: i }; ouvrir('formation') },
  secteur: (id) => { S.fq = { v: id, neuf: 1 }; peindre(); S.fq.neuf = 0; const f = el.querySelector('.feuille'); if (f) f.scrollTop = 0 },
  conseiller: () => { S.cneuf = 0; ouvrir('conseils') },
  apprendre: (j) => noter(S.fq.q, S.fq.q.r[+j]),
  autre: () => { const v = texteDe('#autre'); if (v) noter(S.fq.q, v) },
  // la dictée est simulée : les mots arrivent dans le champ, on relit avant de valider
  dicteq: () => {
    const z = el.querySelector('#autre'), q = S.fq.q; if (!z || z.closest('.ecoute')) return
    const l = z.closest('.mots'), m = q.d.split(' '); let k = 0; l.classList.add('ecoute'); z.placeholder = 'J’écoute…'; clearInterval(dicteT)
    setTimeout(() => { dicteT = setInterval(() => { if (!z.isConnected) { clearInterval(dicteT); return } z.value = m.slice(0, ++k).join(' '); z.scrollLeft = 1e4; if (k >= m.length) { clearInterval(dicteT); l.classList.remove('ecoute') } }, 110) }, 900)
  },
  passerq: () => { if (S.fq.dit) return; const l = manque(S.fq.v); S.fq = { v: S.fq.v, q: l[(l.indexOf(S.fq.q) + 1) % l.length], neuf: 1 }; peindre(); S.fq.neuf = 0 },
  conseil: (oui) => { const c = aVoir()[0]; if (!c) return; c.vu = 1; if (+oui) { c.f(c.m); if (window.TINO) TINO.jouer('content', 1500) } S.cneuf = 1; peindre(); S.cneuf = 0 },
})

/* ── « Votre hôtel » (Adrien, 29/12) : le document en bas de l'onglet Tino, tout ce qu'on sait de l'hôtel, factuel, par sujets.
   Rien n'y est écrit en double : les prix viennent de TYPES, les suppléments de S.options, le reste de S.regles et HOTEL. Une question sans réponse y est « À compléter ». ── */
const regle = (k) => { for (const g of S.regles) for (const r of g[1]) if (r[0] === k) return r[1]; return '' }
const maj1 = (t) => t && t[0].toUpperCase() + t.slice(1)
const ligneD = (k, v, a, vide) => `<${a ? 'button' : 'div'} class="ld ${vide ? 'vide' : ''} ${v ? '' : 'seule'}" ${a ? `data-a="${a}"` : ''}><span>${k}</span>${v ? `<b>${v}</b>` : ''}</${a ? 'button' : 'div'}>`
const lignesPrixH = () => TYPES.map((t) => ligneD(`${t.nom}<small>${pluriel(t.n, 'chambre')} · ${pers(t.pers)}</small>`, `${fmt(t.prix)}<small>la nuit</small>`, 'go chambres'))
const partieD = (t, l) => `<section><h2>${t}</h2>${l.join('')}</section>`
const docHotel = () => { const n = manque().length; return `${haut('Votre hôtel')}<main class="ecran doc" data-sc="p">
  <div class="doc-t"><div><h1 class="f2">${esc(HOTEL.nom)}</h1><p class="doux">${HOTEL.lieu}</p></div>${S.ob.fini ? `<button data-a="former" aria-label="Formation de Tino, ${savoir()} %">${jaugeF()}</button>` : ''}</div>
  ${partieD('Chambres et prix', lignesPrixH())}
  ${S.regles.map(([g, l]) => partieD(g, [...l.map((r) => ligneD(esc(r[0]), esc(maj1(r[1])))), ...(g === 'Réservation et paiement' ? [ligneD('Paiement en ligne', 'Mercado Pago'), ligneD('Monnaie', HOTEL.monnaie)] : []), ...S.questions.map((q, i) => q.g === g && !q.ok ? ligneD(q.k, 'À compléter', `former ${i}`, 1) : '')])).join('')}
  ${SECTEURS.map((x) => { const l = S.questions.filter((q) => q.s === x.id && !q.g), n = l.filter((q) => !q.ok).length; return l.length ? partieD(x.t, [...l.filter((q) => q.ok).map((q) => ligneD(q.k, esc(maj1(q.ok)))), n ? ligneD(`${n > 1 ? `${n} réponses` : '1 réponse'} à donner`, 'À compléter', `former ${x.id}`, 1) : '']) : '' }).join('')}
  ${partieD('Suppléments', S.options.map((o) => ligneD(o[1] ? `${o[0]}<small>${o[2]}</small>` : o[0], o[1] ? fmt(o[1]) : 'Offert')))}
  ${partieD('Contact', [ligneD('WhatsApp', HOTEL.tel), ligneD('Instagram', HOTEL.insta), ligneD('Page', HOTEL.page)])}
  <div class="pile-b mt24">${n ? btn('Compléter', 'former', 'pri') : ''}${btn('Ajouter une règle', 'sheet regle', n ? '' : 'pri')}</div></main>` }
/** Le document vu de l'onglet : sa première page, qui dépasse. */
const carteDoc = () => { const n = manque().length; return `<button class="doc-c mt16" data-a="go regles" aria-label="Votre hôtel, tout ce que Tino sait"><span class="doc-h"><span class="c"><b class="f3">Votre hôtel</b><small>${n ? `Tout ce qu’on sait · complet à ${savoir()} %` : 'Tout ce qu’on sait'}</small></span>${ic('chevR', 18)}</span><span class="doc-a" aria-hidden="true">${TYPES.map((t) => `<span class="ld"><span>${t.nom}</span><b>${fmt(t.prix)}</b></span>`).join('')}</span></button>` }
