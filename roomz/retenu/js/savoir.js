/* Les deux cercles à gauche de Tino (Adrien, 29/12) : « Formation » monte à chaque chose apprise, « Conseils » se remplit à chaque conseil réglé.
   Un appui ouvre une feuille où l'on répond d'un geste, une question après l'autre. */
const CONSEILS = () => [
  { i: 'trendUp', t: 'Montez le prix de la suite', s: `Samedi, vos ${T.sui.n} suites sont prises. Essayez ${fmt(T.sui.prix + 10000)} la nuit.`, b: 'Changer le prix', f: () => { T.sui.prix += 10000 } },
  { i: 'smile', t: 'Demandez un avis à Esteban', s: 'Il part aujourd’hui.', m: ['¡Gracias por venir, Esteban! ¿Nos dejás una reseña? Nos ayuda mucho 🙌', 'Merci d’être venu, Esteban ! Vous nous laissez un avis ? Ça nous aide beaucoup.'], b: 'Envoyer', f: (m) => ecrireA('esteban', m) },
  { i: 'soleil', t: 'Proposez les Salinas aux Torres', s: `Ils sont 4 et restent jusqu’au 21. L’excursion est à ${fmt(65000)} par personne.`, m: ['¿Quieren conocer las Salinas este fin de semana? Les organizo la excursión 😊', 'Vous voulez voir les Salinas ce week-end ? Je vous organise l’excursion.'], b: 'Envoyer', f: (m) => ecrireA('torres', m) },
]
const ecrireA = (id, [t, fr]) => { const c = convDe(resa(id)); adopte(c); c.msgs.push({ me: 1, by: 'Inés', t, fr, h: '9:42' }); c.h = '9:42' }

/* ── Ce qu'il sait : ses règles, sur ses règles et les questions encore sans réponse ── */
const manque = () => S.questions.filter((q) => !q.ok)
const savoir = () => { if (!S.ob.fini) return S.ob.n * 10; const n = somme(S.regles, (g) => g[1].length); return Math.round(n / (n + manque().length) * 100) }
const aVoir = () => S.conseils.filter((c) => !c.vu)

/* ── Les cercles. `S.jv` : la valeur déjà montrée ; le cercle part de là et monte. ── */
const cercle = (dedans, arcs) => `<span class="jauge"><svg viewBox="0 0 84 84" aria-hidden="true">${arcs}</svg>${dedans}</span>`
const jaugeF = () => cercle(`<b><span data-pct>${S.jv}</span><small>%</small></b>`, `<circle cx="42" cy="42" r="38"/><circle class="on" data-arc cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="${100 - S.jv}"/>`)
const jaugeC = () => { const l = S.conseils, n = aVoir().length, p = 100 / l.length; return cercle(`<b>${n || ic('check', 28, 3)}</b>`, l.map((_, k) => `<circle class="${k < l.length - n ? 'on' : ''}" cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="${p - 11} ${111 - p}" stroke-dashoffset="${-(k * p + 5.5)}"/>`).join('')) }
const jauges = () => { const n = manque().length, c = aVoir().length; return `<div class="jauges"><button data-a="${S.ob.fini ? 'former' : 'reprendre'}" aria-label="Formation de Tino, ${savoir()} %">${jaugeF()}<b>Formation</b><small>${!S.ob.fini ? 'À finir' : n ? pluriel(n, 'question') : 'Complète'}</small></button><button data-a="conseiller" aria-label="Conseils de Tino, ${c} à voir">${jaugeC()}<b>Conseils</b><small>${c ? 'À voir' : 'À jour'}</small></button></div>` }
let jaugeR = 0
/** Le cercle monte jusqu'à ce que Tino sait, sans redessiner l'écran. */
function jaugeMonte() {
  const de = S.jv, a = savoir(); if (!['tino', 'regles'].includes(cur().s) || de === a || !el.querySelector('[data-arc]')) return
  const pose = (v) => { el.querySelectorAll('[data-arc]').forEach((n) => n.setAttribute('stroke-dashoffset', 100 - v)); el.querySelectorAll('[data-pct]').forEach((n) => { n.textContent = Math.round(v) }) }
  cancelAnimationFrame(jaugeR); if (calme || Q.has('fixe')) { S.jv = a; pose(a); return }
  const s = S, d = 400 + Math.min(700, Math.abs(a - de) * 12); let t0 = 0
  const pas = (t) => { if (S !== s) return; t0 = t0 || t; const u = Math.min(1, (t - t0) / d), v = de + (a - de) * (1 - Math.pow(1 - u, 3)); S.jv = u < 1 ? Math.round(v) : a; pose(u < 1 ? v : a); if (u < 1) jaugeR = requestAnimationFrame(pas) }
  jaugeR = requestAnimationFrame(pas)
}

/* ── Les feuilles ── */
const teteJ = (j, t, s) => `<div class="tete-f tete-j">${j}<div><h2>${t}</h2><p class="doux">${s}</p></div></div>`
const finJ = (t, s, b) => `<div class="centre fin-j"><span>${ic('check', 40, 3.2)}</span><h2>${t}</h2><p class="doux">${s}</p></div><div class="pile-b mt16">${b}</div>`
function feuilleFormation() {
  const l = manque(), e = S.fq, q = e.q && (!e.q.ok || e.dit) ? e.q : e.q = l[0], tete = teteJ(jaugeF(), 'Formation', l.length ? `Encore ${pluriel(l.length, 'question')}` : 'Il connaît l’essentiel')
  if (!q) return tete + finJ('J’ai tout retenu.', 'Plus j’en sais, moins je vous dérange.', btn('Lui en dire plus', 'sheet regle', 'pri') + btn('Fermer', 'fermer', 'nu'))
  return `${tete}<div class="q-j ${e.neuf ? 'neuf' : ''}"><b class="f3">${q.q}</b><p class="doux">${q.de}</p>${e.autre ? `<label class="input mt12"><input id="autre" placeholder="Votre réponse" data-entree="autre" autocomplete="off"></label><div class="mt8">${btn('Valider', 'autre', 'pri large')}</div>`
    : `<div class="pile-b mt12">${q.r.map((r, j) => btn(r, e.dit ? '' : /^Autre/.test(r) ? 'autrerep' : `apprendre ${j}`, e.dit === r ? 'pri' : e.dit ? 'pale' : '', e.dit === r ? 'check' : '')).join('')}</div>`}</div>
    <div class="duo-b mt8">${l.length > 1 && !e.seul || e.autre ? btn(e.autre ? 'Retour' : 'Passer', e.autre ? 'autrerep' : 'passerq', 'nu') : ''}${btn('Autre chose', 'sheet regle', 'nu')}</div>`
}
function feuilleConseils() {
  const l = aVoir(), c = l[0], tete = teteJ(jaugeC(), 'Conseils', l.length ? `Encore ${l.length} pour aujourd’hui` : 'Tout est vu')
  if (!c) return tete + finJ('C’est tout pour aujourd’hui.', 'Je continue de regarder.', btn('Fermer', 'fermer', 'pri'))
  return `${tete}<div class="q-j ${S.cneuf ? 'neuf' : ''}"><b class="f3">${c.t}</b><p class="doux">${c.s}</p>${c.m ? `<p class="mot-j">${c.m[0]}<small>${c.m[1]}</small></p>` : ''}</div><div class="pile-b mt16">${btn(c.b, 'conseil 1', 'pri')}${btn('Non merci', 'conseil 0', 'nu')}</div>`
}
/** Une réponse : elle se coche, le cercle monte, Tino est content, la question suivante arrive. */
function noter(q, r) {
  if (S.fq.dit) return
  q.ok = r; const seul = S.fq.seul; retenir(q.k, r, q.g); S.fq = { q, dit: q.r.includes(r) ? r : 1 }
  if (window.TINO) TINO.jouer('content', 1500); if (navigator.vibrate) navigator.vibrate(30); peindre()
  const e = S.fq; setTimeout(() => { if (S.fq !== e) return; S.fq = { neuf: 1 }; if (seul) { if (S.sheet && S.sheet.k === 'formation') fermer(); return } if (S.sheet && S.sheet.k === 'formation') { peindre(); S.fq.neuf = 0 } }, 1000)
}
Object.assign(ACT, {
  former: (i) => { S.fq = i ? { q: S.questions[+i], seul: 1 } : {}; ouvrir('formation') },
  conseiller: () => { S.cneuf = 0; ouvrir('conseils') },
  apprendre: (j) => noter(S.fq.q, S.fq.q.r[+j]),
  autrerep: () => { S.fq = { ...S.fq, autre: !S.fq.autre, neuf: 0 }; peindre(); const z = el.querySelector('#autre'); if (z) z.focus() },
  autre: () => { const v = texteDe('#autre'); if (v) noter(S.fq.q, v) },
  passerq: () => { if (S.fq.dit) return; const l = manque(); S.fq = { q: l[(l.indexOf(S.fq.q) + 1) % l.length], neuf: 1 }; peindre(); S.fq.neuf = 0 },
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
  ${partieD('Suppléments', S.options.map((o) => ligneD(o[1] ? `${o[0]}<small>${o[2]}</small>` : o[0], o[1] ? fmt(o[1]) : 'Offert')))}
  ${partieD('Contact', [ligneD('WhatsApp', HOTEL.tel), ligneD('Instagram', HOTEL.insta), ligneD('Page', HOTEL.page)])}
  <div class="pile-b mt24">${n ? btn(`Compléter, ${pluriel(n, 'question')}`, 'former', 'pri') : ''}${btn('Ajouter une règle', 'sheet regle', n ? '' : 'pri')}</div></main>` }
/** Le document vu de l'onglet : sa première page, qui dépasse. */
const carteDoc = () => { const n = manque().length; return `<button class="doc-c mt16" data-a="go regles" aria-label="Votre hôtel, tout ce que Tino sait"><span class="doc-h"><span class="c"><b class="f3">Votre hôtel</b><small>${n ? `Tout ce qu’on sait · ${n} à compléter` : 'Tout ce qu’on sait'}</small></span>${ic('chevR', 18)}</span><span class="doc-a" aria-hidden="true">${TYPES.map((t) => `<span class="ld"><span>${t.nom}</span><b>${fmt(t.prix)}</b></span>`).join('')}</span></button>` }
