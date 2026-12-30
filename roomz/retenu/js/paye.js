/* Encaisser : espèces, lien, ou sans contact (le téléphone de l'hôtel sert de terminal). Tout est simulé. */
const ondes = (s = 24) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9.500a5 5 0 0 1 0 5M10 7a10 10 0 0 1 0 10M14 4.500a15 15 0 0 1 0 15M18 2.500a20 20 0 0 1 0 19"/></svg>`
/* Deux choix côte à côte (Adrien, 29/12, à la place du lien « Modifier », pas ergonomique) : le montant dû, déjà choisi, ou un champ qui invite à taper le sien (« Pas ce montant ? », curseur qui clignote). Moins que prévu, le reste demeure à payer ; plus, la différence devient un supplément. */
/* Les feuilles qui laissent voir la fiche derrière elles */
const PAIENT = ['encaisser', 'especes', 'montant', 'libre', 'qr', 'lienpay', 'formation', 'besoins', 'capa']
const aEncaisser = (r) => S.mont && S.mont.id === r.id ? S.mont.n : reste(r)
const payer = (r, m) => { const n = m || aEncaisser(r), plus = n - reste(r); if (plus > 0) { r.total += plus; r.sup = [...(r.sup || []), ['Ajustement', plus]] } r.paid += n; r.st = 'ok'; r.opt = 0; if (!m) S.mont = null; S.fait++ }
const feuilleMontant = (r) => { const { n } = S.mont, d = reste(r) - n; return `<h2>Encaisser combien ?</h2><p class="f1 centre montant ${n ? '' : 'nul'}" role="status">${fmt(n)}</p><p class="centre doux">${!d ? 'Le compte juste' : d > 0 ? `Il restera ${fmt(d)} à payer` : `${fmt(-d)} en plus, notés en supplément`}</p>${pave('ajuste', '000')}<button class="btn pri large mt12" data-a="ajusteok" ${n ? '' : 'disabled'}>${n ? `Valider ${fmt(n)}` : 'Tapez le montant'}</button>` }
/* Nouvelle réservation (Adrien, 29/12) : à gauche les chambres, à droite les options. n.ch et n.opt (rangs dans S.options) ; les options par personne comptent tout le monde. */
const chN = (n) => n.ch || [n.t], optN = (n) => n.opt || [], persNeuve = (n) => somme(chN(n), (t) => T[t].pers)
const foisOpt = (o, n) => !o[1] ? 1 : /personne/.test(o[2]) ? persNeuve(n) : /chambre/.test(o[2]) ? chN(n).length : 1
const supNeuve = (n) => optN(n).map((i) => S.options[i]).map((o) => [o[0], o[1] * foisOpt(o, n), foisOpt(o, n)])
/** Toutes ces chambres sont-elles libres ensemble ? */
const tient = (l, a, b) => parType(l).every(([t, k]) => libre(a, b, t.id) >= k)
const encoreLibre = (n, t, sauf = -1) => libre(n.a, n.b, t) - chN(n).filter((x, i) => x === t && i !== sauf).length
const gardeNeuve = () => { const n = S.neuve; if (el.querySelector('#nom')) n.nom = texteDe('#nom'); if (el.querySelector('#tel')) n.tel = texteDe('#tel'); if (el.querySelector('#quic')) { n.q = texteDe('#quic'); if (n.q) reconnait(n) } }
/* Le client (Adrien et Mayeul, 29/12) : un seul champ, on cherche par nom ou numéro parmi tous ceux qu'on connaît ; inconnu, il est créé tout seul avec ce qu'on a tapé. */
const chiffres = (t) => t.replace(/\D/g, ''), estNum = (q) => /^[+\d][\d\s().-]*$/.test(q)
const contacts = () => [...new Set([...S.convs, ...S.resas.filter((r) => r.st !== 'bloc').map(convDe)])].filter((c) => c && c.cat !== 'perso')
const cherche = (q) => { const m = sansAccent(q), k = chiffres(q).replace(/^0/, ''); return contacts().filter((c) => estNum(q) ? k && chiffres(joindre(c)).includes(k) : sansAccent(c.name).split(' ').some((x, i, l) => l.slice(i).join(' ').startsWith(m))) }
const nouveau = (n) => { const num = estNum(n.q || ''); Object.assign(n, { neuf: 1, conv: null, nom: num ? '' : n.q || '', tel: num ? n.q : '', q: '' }) }
/** Rien de choisi dans la liste : le même nom ou le numéro entier, c'est lui ; sinon, un nouveau client. */
const reconnait = (n) => { const l = cherche(n.q).filter((c) => estNum(n.q) ? chiffres(n.q).length > 7 : sansAccent(c.name) === sansAccent(n.q)); if (l.length === 1) Object.assign(n, { conv: l[0].id, nom: l[0].name, q: '' }); else nouveau(n) }
const listeQui = (q) => carte(cherche(q).slice(0, 3).map((c) => li({ av: ava(c, 40), t: esc(c.name), s: esc(joindre(c)), a: `quichoix ${c.id}` })), li({ i: 'plus', t: q ? `Nouveau : ${esc(q)}` : 'Nouveau client', a: 'quineuf' }))
const quiN = (n) => {
  const x = `<button class="i44" data-a="quichange" aria-label="Changer de client">${ic('x', 18, 2.2)}</button>`
  if (n.conv) { const c = conv(n.conv); return `<div class="qui-n">${ava(c, 40)}<span><b>${esc(c.name)}</b><small>${esc(joindre(c))}</small></span>${x}</div>` }
  if (n.neuf) return `<label class="input">${ic('user', 20)}<input id="nom" placeholder="Nom du voyageur" value="${esc(n.nom || '')}" autocomplete="off">${x}</label><label class="input mt8">${ic('phone', 20)}<input id="tel" type="tel" placeholder="Son numéro WhatsApp" value="${esc(n.tel || '')}" autocomplete="off"></label>`
  return `<label class="input">${ic('search', 20)}<input id="quic" placeholder="Nom ou numéro du client" value="" autocomplete="off"></label><div id="lquic" class="mt8" hidden></div>`
}
const majQui = (e) => { if (e.target.id !== 'quic') return; const z = el.querySelector('#lquic'); z.hidden = false; z.innerHTML = typo(listeQui(e.target.value.trim())) }
document.addEventListener('focusin', majQui); document.addEventListener('input', majQui)
const caseN = (k, i, t, s, x, rouge) => `<div class="case-n ${rouge ? 'non' : ''}"><button data-a="choisir ${k}:${i}" aria-label="Changer : ${t}"><b>${t}</b><small>${s}</small></button>${x ? `<button class="ret" data-a="retire ${k}:${i}" aria-label="Retirer : ${t}">${ic('x', 16, 2.4)}</button>` : ''}</div>`
const plusN = (k, i, l) => `<button class="plus-n" data-a="choisir ${k}:${i}" aria-label="${l}">${ic('plus', 20, 2.4)}</button>`
const casesCh = (n) => { const c = chN(n); return c.map((t, i) => { const non = encoreLibre(n, t, i) < 1; return caseN('ch', i, T[t].nom, non ? 'Complet' : n.ferme ? 'À fermer' : fmt(T[t].prix), c.length > 1, non) }).join('') }
const plusCh = (n) => TYPES.some((t) => encoreLibre(n, t.id) > 0) ? plusN('ch', chN(n).length, 'Ajouter une chambre') : ''
const colonnes = (n) => {
  const o = optN(n)
  return `<div class="cols-n mt12"><div><div class="tete-n"><small>${chN(n).length > 1 ? 'Chambres' : 'Chambre'}</small>${plusCh(n)}</div>${casesCh(n)}</div>
    <div><div class="tete-n"><small>Suppléments</small>${o.length && o.length < S.options.length ? plusN('opt', o.length, 'Ajouter un supplément') : ''}</div>${o.length ? o.map((j, i) => { const [t, p, q] = supNeuve(n)[i]; return caseN('opt', i, t, p ? (q > 1 ? `${q} × ` : '') + fmt(p / q) : 'Offert', 1) }).join('') : '<button class="case-n vide" data-a="choisir opt:0">Choisir</button>'}</div></div>`
}
const leJour = (d) => d <= AUJ + 1 ? quand(d) : `${jour(d).slice(0, 3)}. ${dd(d)}`
const casesD = (n, k) => [['a', 'Arrivée'], ['b', 'Départ']].map(([x, l]) => `<button class="${k === x ? 'on' : ''}" data-a="${k ? 'datec' : 'datesn'} ${x}"><small>${l}</small><b>${leJour(n[x])}</b></button>`).join('')
const datesN = (n) => `<div class="dates-n mt12">${casesD(n)}</div>`
/* Les dates sur un calendrier : on touche l'arrivée, puis le départ. Barré : la chambre choisie est prise cette nuit-là. */
const feuilleDates = () => {
  const n = S.datesn, ch = chN(S.neuve), ok = tient(ch, n.a, n.b)
  const mois = MOIS.slice(0, NBM).map(([nom, , a, k], m) => { const deb = m ? a : Math.max(a, AUJ - (dow(AUJ) + 6) % 7); return `<h3>${nom}</h3><div class="grille-d">${'<span></span>'.repeat((dow(deb) + 6) % 7)}${Array.from({ length: a + k - deb }, (_, i) => deb + i).map((d) => `<button class="${d === n.a ? 'a' : d === n.b ? 'b' : d > n.a && d < n.b ? 'entre' : ''} ${tient(ch, d, d + 1) ? '' : 'pris'}" data-a="dated ${d}" ${d < AUJ ? 'disabled' : ''} aria-label="${dd(d)}"><b>${numero(d)}</b></button>`).join('')}</div>` }).join('')
  return `<div class="tete-f">${ib('chevL', `sheet ${feuilleN()}`, 'Retour', 'plein')}<div><h2>Quelles dates ?</h2></div></div><div class="dates-n">${casesD(n, n.k)}</div><div class="grille-d sem">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => `<span>${j}</span>`).join('')}</div><div class="mois-d" data-sc="dates" data-voir=".a">${mois}</div>${ok ? '' : `<p class="centre ambre-d">Plus de ${nomTypes(ch).toLowerCase()} à ces dates</p>`}<button class="btn pri large mt12" data-a="dateok">Valider · ${nuits(n.b - n.a)}</button>`
}
/* Fermer une chambre sans client (travaux, famille) : depuis le jour choisi au calendrier */
const neuveDu = (d) => ({ t: (TYPES.find((x) => libre(d, d + 1, x.id) > 0) || T.dbl).id, a: d, b: d + 1 })
/** Aujourd'hui et demain par défaut ; depuis le calendrier, le jour qu'on y a choisi. */
const neuveIci = () => S.neuve || (S.neuve = neuveDu(cur().s === 'calendrier' ? Math.max(S.jour, AUJ) : AUJ)), feuilleN = () => S.neuve.ferme ? 'fermerch' : 'creer'
const feuilleFermer = () => { const n = neuveIci(), ok = (n.ferme = 1, tient(chN(n), n.a, n.b)); return `<h2>Fermer une chambre</h2><p>Personne ne pourra la réserver.</p><div class="cols-n une"><div><div class="tete-n"><small>${chN(n).length > 1 ? 'Chambres' : 'Chambre'}</small>${plusCh(n)}</div>${casesCh(n)}</div></div>${datesN(n)}<button class="btn pri large mt16" data-a="bloquer" ${ok ? '' : 'disabled'}>${ok ? `Fermer ${chN(n).length > 1 ? 'les chambres' : 'la chambre'}` : 'Complet à ces dates'}</button>` }
/* Poser une option (Adrien, 29/12) : la chambre est gardée sans paiement, 6 jours par défaut. Une fois les dates choisies (n.dates), jamais au-delà de l'arrivée. r.opt = le dernier jour. */
const maxOpt = (n) => n.dates ? n.a - AUJ : 30
const finOpt = (n, j = n.j || 6) => AUJ + Math.min(j, maxOpt(n))
const motOpt = (n) => { const j = n.j || 6, f = finOpt(n); return f === AUJ + j ? pluriel(j, 'jour') : f === AUJ ? 'ce soir' : `au ${dd(f)}` }
const feuilleOption = () => {
  const n = S.neuve, m = maxOpt(n), j = Math.min(S.optj, m), f = AUJ + j
  return `<div class="tete-f">${ib('chevL', 'sheet creer', 'Retour', 'plein')}<div><h2>Garder combien de temps ?</h2><p class="doux">Sans paiement, puis la chambre se libère.</p></div></div>${m < 1 ? `<p class="f1 centre montant">Ce soir</p><p class="centre doux">L’arrivée est aujourd’hui. Pour garder plus longtemps, changez l’arrivée.</p>` : `<div class="duree"><button class="i44 plein" data-a="optj ${j - 1}" aria-label="Un jour de moins" ${j < 2 ? 'disabled' : ''}>${ic('minus', 22, 2.2)}</button><p class="f1" role="status">${pluriel(j, 'jour')}</p><button class="i44 plein" data-a="optj ${j + 1}" aria-label="Un jour de plus" ${j >= m ? 'disabled' : ''}>${ic('plus', 22, 2.2)}</button></div><p class="centre doux">Jusqu’au ${dd(f)}${n.dates && j === m ? ', jour de l’arrivée' : ''}</p>`}<button class="btn pri large mt24" data-a="${m < 1 ? 'sheet creer' : `optok ${j}`}">${m < 1 ? 'D’accord' : 'Valider'}</button>`
}
const feuilleChoisir = (x) => {
  const [k, i] = x.split(':'), n = S.neuve, l = k === 'ch'
    ? TYPES.map((t) => [t, encoreLibre(n, t.id, +i)]).filter((y) => y[1] > 0).map(([t, r]) => li({ i: 'bed', t: t.nom, s: `${r} libre${r > 1 ? 's' : ''} · ${pers(t.pers)}`, d: fmt(t.prix), ds: 'la nuit', a: `choisi ch:${i}:${t.id}` }))
    : S.options.map((o, j) => optN(n).some((y, z) => y === j && z !== +i) ? '' : li({ t: o[0], s: o[2], d: o[1] ? fmt(o[1]) : 'Offert', a: `choisi opt:${i}:${j}` }))
  return `<div class="tete-f">${ib('chevL', `sheet ${feuilleN()}`, 'Retour', 'plein')}<div><h2>${k === 'ch' ? 'Quelle chambre ?' : 'Quel supplément ?'}</h2><p class="doux">${dd(n.a)} → ${dd(n.b)} · ${nuits(n.b - n.a)}</p></div></div>${l.length ? carte(...l) : vide('Complet à ces dates', 'Changez l’arrivée ou le départ.')}`
}
/* Nouvelle réservation : le crayon au bout de la barre verte (Adrien, 29/12) change le montant du lien, sans l'envoyer. Même pavé que « Encaisser combien ? ». */
const prixNeuve = (n) => somme(chN(n), (t) => T[t].prix) * (n.b - n.a) + somme(supNeuve(n), (x) => x[1]), lienNeuve = (n) => n.ac || acompte({ total: prixNeuve(n) })
const feuilleLienPrix = () => { const { n } = S.lienp, d = prixNeuve(S.neuve) - n; return `<div class="tete-f">${ib('chevL', 'sheet creer', 'Retour', 'plein')}<div><h2>Quel montant ?</h2><p class="doux">${nuits(S.neuve.b - S.neuve.a)} · ${fmt(prixNeuve(S.neuve))}</p></div></div><p class="f1 centre montant ${n ? '' : 'nul'}" role="status">${fmt(n)}</p><p class="centre doux">${!d ? 'Tout est payé d’avance' : d > 0 ? `Il restera ${fmt(d)} à payer` : `${fmt(-d)} en plus, notés en supplément`}</p>${pave('lienp', '000')}<button class="btn pri large mt12" data-a="lienpok" ${n ? '' : 'disabled'}>${n ? `Valider ${fmt(n)}` : 'Tapez le montant'}</button>` }
/* Ce qui fait le prix (Adrien, 27/12) : les nuits, les options. La même liste sur la feuille et sur la fiche. */
const lignesPrix = (r) => {
  const n = r.b - r.a, base = r.total - somme(r.sup || [], (x) => x[1]), g = parType(chs(r))
  // la première ligne prend ce qui reste une fois les autres comptées : la somme fait toujours le total
  return [...g.map(([t, k], i) => { const v = i ? t.prix * k * n : base - somme(g.slice(1), ([u, m]) => u.prix * m * n), nuit = v / n / k; return [`${nomTypes(Array(k).fill(t.id))} · ${nuits(n)}`, nuit % 100 ? '' : `× ${fmt(nuit)}`, v] }), ...(r.sup || []).map(([t, v, q]) => [t, q > 1 ? `× ${q}` : '', v])]
}
/** Le détail au-dessus du total : il tombe toujours juste avec ce qu'on encaisse, montant changé à la main compris. */
const addition = (r) => {
  const du = aEncaisser(r), ecart = du - reste(r), l = lignesPrix(r).map(([t, s, v]) => [t, s, v ? fmt(v) : 'Offert'])
  if (r.paid) l.push(['Déjà payé', '', `− ${fmt(r.paid)}`])
  if (ecart) l.push(ecart < 0 ? ['Restera à payer', '', `− ${fmt(-ecart)}`] : ['Ajustement', '', fmt(ecart)])
  return `<dl class="add-p">${l.map(([t, s, v]) => `<div><dt>${t}${s ? ` <small>${s}</small>` : ''}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="combien" role="group" aria-label="Montant à encaisser"><button class="${ecart ? '' : 'on'}" data-a="letout ${r.id}" aria-pressed="${!ecart}"><small>Le tout</small><b>${fmt(reste(r))}</b></button><button class="${ecart ? 'on' : 'vide'}" data-a="ajuster ${r.id}" aria-pressed="${!!ecart}"><small>${ecart && r.st === 'att' && du === acompte(r) ? 'Acompte' : ecart ? 'Votre montant' : 'Pas ce montant ?'}</small><b>${ecart ? fmt(du) : '<i class="car" aria-hidden="true"></i>Tapez-le ici'}</b></button></div>`
}
/* Le client est nommé sur sa fiche, juste derrière : ici, l'addition et trois boutons, pour que la fiche reste visible */
const choixPaye = (r) => `${addition(r)}<div class="moyens"><button data-a="tap ${r.id}"><span class="tu-i bleu-i">${ondes(26)}</span>Sans contact</button><button data-a="sheet especes:${r.id}"><span class="tu-i vert-i">${ic('billet', 26)}</span>Espèces</button><button data-a="encaisse ${r.id}:lien">${chan('mercadopago', 44)}Mercado Pago</button></div>`
/** Derrière une feuille d'encaissement, il y a toujours la fiche de celui qui paie, même en venant d'une liste (Adrien, 27/12). */
const ficheDerriere = (id) => {
  const ici = deuxCotes(cur()), la = deuxCotes({ s: 'client', a: id }); if (!la) return
  if (!ici || ici.c !== la.c) S.pile.push({ s: 'client', a: id }); else if (la.r) cur().r = la.r.id
}

/* Espèces : ce qu'il donne, ce qu'on rend */
const billets = (du) => { const l = [du]; for (const p of [10000, 20000, 50000, 100000]) { const n = Math.ceil(du / p) * p; if (!l.includes(n)) l.push(n) } return l.slice(0, 4) }
const feuilleEspeces = (r) => { const du = aEncaisser(r), l = billets(du), recu = l.includes(S.recu) ? S.recu : du; return `<div class="tete-f"><div><h2>Il vous donne combien ?</h2><p class="doux">À encaisser : ${fmt(du)}</p></div></div><div class="billets">${l.map((n) => `<button class="${n === recu ? 'on' : ''}" data-a="recu ${n}" aria-pressed="${n === recu}">${n === du ? 'Le compte juste' : fmt(n)}</button>`).join('')}</div><div class="rendre"><span class="doux">À rendre</span><b class="f2">${fmt(recu - du)}</b></div>${btn(`J’ai reçu ${fmt(recu)}`, `encaisse ${r.id}:esp`, 'pri large')}` }

/* Hors réservation (Adrien, 27/12) : deux boutons en haut d'Encaisser. On choisit le moyen, on tape le montant, le client paie. */
const MOYENS = [['tap', 'Sans contact'], ['mp', 'Mercado Pago']]
const extra = (id) => S.extras.find((x) => x.id === id)
const extras = (st) => S.extras.filter((x) => x.st === st)
const aPayer = (id) => extra(id) || resa(id)
const filPaye = (id) => { const x = extra(id); return x ? x.conv && conv(x.conv) : convDe(resa(id)) }
const rapide = () => `<div class="rap">${sec('Hors réservation', `<div class="duo-b">${MOYENS.map(([k, l]) => `<button class="rap-b" data-a="libre ${k}">${k === 'tap' ? `<span class="bleu-i">${ondes(18)}</span>` : chan('mercadopago', 32)}${l}</button>`).join('')}</div>`)}</div>`
const taper = (n, k) => { const t = String(n || ''); return +(k === 'x' ? t.slice(0, -1) : (t + k).slice(0, 8)) }
const liExtra = (x) => li({ av: x.how === 'tap' ? `<span class="pic bleu-i rap-p">${ondes(22)}</span>` : chan('mercadopago', 44), t: esc(x.name), s: x.st === 'att' ? x.a ? `Lien envoyé à ${esc(x.a)}` : 'Lien copié' : MOYENS.find((m) => m[0] === x.how)[1], d: fmt(x.total), ds: x.st === 'att' ? 'hors résa' : '<span class="vert">Payé</span>', a: x.st === 'att' ? `sheet qr:${x.id}` : '' })
/* La page : le hors réservation, la recherche, puis ceux qui ont le plus de chances de payer (ils sont là et ils doivent). */
const listePaie = () => {
  const q = sansAccent(S.cherchePaie.trim())
  if (!q) return `${dus().length ? carte(dus().map((r) => li({ av: avaF(r, 44), t: esc(r.name), s: nomCh(r), d: fmt(reste(r)), ds: 'à payer', a: `sheet encaisser:${r.id}` }))) : vide('Tout est payé', 'Personne ne vous doit rien ce soir.')}${sec('En attente du paiement', carte(S.resas.filter((r) => r.st === 'att').map((r) => li({ av: avaF(r, 44), t: esc(r.name), s: r.opt ? `Option, ${r.opt === AUJ ? 'jusqu’à ce soir' : `jusqu’au ${dd(r.opt)}`}` : 'Lien envoyé, chambre gardée', d: fmt(r.opt ? r.total : acompte(r)), ds: !r.opt && acompte(r) < r.total ? 'acompte' : 'à payer', a: `go client:${r.id}` })), extras('att').map(liExtra)))}${extras('ok').length ? sec('Encaissé aujourd’hui', carte(extras('ok').map(liExtra))) : ''}`
  // tous les clients : ceux qui doivent d'abord ; à qui ne doit rien, on fait payer un montant libre
  const r = S.resas.filter((x) => !['bloc', 'ann'].includes(x.st) && (sansAccent(x.name).includes(q) || sansAccent(nomCh(x)).includes(q))).sort((a, b) => !!reste(b) - !!reste(a) || Math.abs(a.a - AUJ) - Math.abs(b.a - AUJ))
  const c = S.convs.filter((x) => x.cat !== 'perso' && !S.resas.some((y) => y.conv === x.id && !['bloc', 'ann'].includes(y.st)) && sansAccent(x.name).includes(q))
  return r.length + c.length ? carte(r.map((x) => li({ av: avaF(x, 44), t: esc(x.name), s: sejour(x), ...(reste(x) ? { d: fmt(reste(x)), ds: 'à payer', a: `sheet encaisser:${x.id}` } : { ds: '<span class="vert">Payé</span>', a: `libre tap:${x.id}` }) })), c.map((x) => li({ av: avaF(x, 44), t: esc(x.name), s: 'Sans réservation', a: `libre tap:${x.id}` }))) : vide('Personne à ce nom', 'Essayez un prénom ou une chambre.')
}
const pageEncaisser = () => page('Encaisser', `<div class="paie ${S.cherchePaie.trim() ? 'cherche' : ''}">${rapide()}<div class="ch-p"><label class="input">${ic('search', 20)}<input id="qui" placeholder="Chercher un client" value="${esc(S.cherchePaie)}" autocomplete="off" enterkeyhint="search"></label><button class="i44" data-a="quivide" aria-label="Effacer">${ic('x', 20)}</button></div><div id="paie-l">${listePaie()}</div></div>`)
/* Pendant qu'on tape, seule la liste change : le champ garde le clavier */
const majPaie = () => { const p = el.querySelector('.paie'); if (!p) return; p.classList.toggle('cherche', !!S.cherchePaie.trim()); p.querySelector('#paie-l').innerHTML = typo(listePaie()) }
const pucesMotif = (m) => S.options.filter((o) => o[1]).map((o, i) => `<button class="puce ${m === o[0] ? 'on' : ''}" data-a="motif ${o[0]}" aria-pressed="${m === o[0]}">${o[0]}</button>`).join('')
const feuilleLibre = (how) => { const { n, m } = S.libre; return `<div class="seg mt8">${MOYENS.map(([k, l]) => `<button class="${k === how ? 'on' : ''}" data-a="moyen ${k}" aria-pressed="${k === how}">${l}</button>`).join('')}</div><p class="f1 centre montant ${n ? '' : 'nul'}" role="status">${fmt(n)}</p><div class="bande">${pucesMotif(m)}</div>${pave('montant', '000')}<button class="btn pri large mt12" data-a="libreok ${how}" ${n ? '' : 'disabled'}>${n ? `Faire payer ${fmt(n)}` : 'Tapez le montant'}</button>` }
/* Le client sur place scanne ; sinon on lui envoie le lien. Le dessin du QR mène à la page de la maquette. */
const QR = '<svg viewBox="0 0 29 29" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h7v1h-7zM9 0h5v1h-5zM16 0h4v1h-4zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM10 1h1v1h-1zM12 1h1v1h-1zM14 1h4v1h-4zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h2v1h-2zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM13 3h2v1h-2zM17 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM11 4h1v1h-1zM13 4h2v1h-2zM16 4h1v1h-1zM18 4h3v1h-3zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM12 5h2v1h-2zM15 5h3v1h-3zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM16 7h1v1h-1zM20 7h1v1h-1zM0 8h1v1h-1zM2 8h5v1h-5zM13 8h1v1h-1zM17 8h1v1h-1zM19 8h1v1h-1zM22 8h5v1h-5zM0 9h1v1h-1zM2 9h2v1h-2zM7 9h2v1h-2zM11 9h1v1h-1zM13 9h1v1h-1zM16 9h9v1h-9zM28 9h1v1h-1zM1 10h1v1h-1zM3 10h2v1h-2zM6 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM13 10h3v1h-3zM18 10h1v1h-1zM23 10h2v1h-2zM1 11h1v1h-1zM4 11h1v1h-1zM9 11h2v1h-2zM12 11h1v1h-1zM14 11h1v1h-1zM20 11h1v1h-1zM25 11h1v1h-1zM27 11h1v1h-1zM1 12h6v1h-6zM8 12h1v1h-1zM10 12h3v1h-3zM15 12h3v1h-3zM19 12h1v1h-1zM25 12h2v1h-2zM0 13h1v1h-1zM3 13h1v1h-1zM5 13h1v1h-1zM8 13h1v1h-1zM13 13h1v1h-1zM16 13h1v1h-1zM19 13h6v1h-6zM28 13h1v1h-1zM4 14h1v1h-1zM6 14h1v1h-1zM8 14h2v1h-2zM12 14h5v1h-5zM20 14h1v1h-1zM22 14h1v1h-1zM25 14h2v1h-2zM0 15h2v1h-2zM3 15h1v1h-1zM5 15h1v1h-1zM9 15h1v1h-1zM13 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1zM20 15h3v1h-3zM24 15h1v1h-1zM27 15h1v1h-1zM2 16h3v1h-3zM6 16h1v1h-1zM11 16h1v1h-1zM14 16h1v1h-1zM17 16h1v1h-1zM23 16h1v1h-1zM25 16h2v1h-2zM0 17h1v1h-1zM2 17h1v1h-1zM4 17h1v1h-1zM7 17h4v1h-4zM12 17h1v1h-1zM17 17h8v1h-8zM26 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM2 18h3v1h-3zM6 18h2v1h-2zM10 18h3v1h-3zM15 18h2v1h-2zM18 18h1v1h-1zM22 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM0 19h1v1h-1zM2 19h4v1h-4zM9 19h2v1h-2zM14 19h1v1h-1zM16 19h1v1h-1zM18 19h2v1h-2zM21 19h1v1h-1zM23 19h2v1h-2zM27 19h1v1h-1zM0 20h1v1h-1zM6 20h3v1h-3zM12 20h1v1h-1zM17 20h1v1h-1zM20 20h5v1h-5zM26 20h3v1h-3zM8 21h1v1h-1zM10 21h1v1h-1zM13 21h2v1h-2zM16 21h1v1h-1zM19 21h2v1h-2zM24 21h5v1h-5zM0 22h7v1h-7zM9 22h2v1h-2zM13 22h4v1h-4zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h1v1h-1zM12 23h2v1h-2zM15 23h1v1h-1zM19 23h2v1h-2zM24 23h1v1h-1zM28 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h2v1h-2zM14 24h1v1h-1zM17 24h1v1h-1zM20 24h5v1h-5zM26 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM16 25h1v1h-1zM18 25h3v1h-3zM25 25h4v1h-4zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h2v1h-2zM12 26h1v1h-1zM14 26h2v1h-2zM17 26h3v1h-3zM21 26h7v1h-7zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h2v1h-2zM14 27h1v1h-1zM16 27h1v1h-1zM18 27h1v1h-1zM20 27h1v1h-1zM23 27h3v1h-3zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h2v1h-2zM11 28h1v1h-1zM14 28h1v1h-1zM17 28h3v1h-3zM24 28h1v1h-1zM26 28h1v1h-1z"/></svg>'
const feuilleQR = (x) => x.st === 'ok' ? `<div class="centre qr-ok"><span>${ic('check', 48, 3)}</span><p class="f1">${fmt(x.total)}</p><h2 role="status">Payé</h2><p class="doux">${esc(x.name)} · Mercado Pago</p></div>${btn('Terminé', 'fermer', 'pri large')}` : `<div class="centre"><p class="doux">${esc(x.name)}</p><p class="f1">${fmt(x.total)}</p><button class="qr" data-a="qrpaye ${x.id}" aria-label="Simuler le paiement">${QR}${chan('mercadopago', 44)}</button><p class="doux">Le client scanne et paie.</p></div><div class="duo-b mt16">${btn('Copier le lien', `qrcopie ${x.id}`, '', 'copy')}${btn('Envoyer', x.conv ? `qrenvoie ${x.id}:${x.conv}` : `sheet qrenvoi:${x.id}`, 'pri', 'send')}</div>`
/* Quelqu'un qu'on ne connaît pas encore : le « + » en haut à droite, et on tape son numéro (Adrien, 27/12) */
const paysDest = () => PAYS[S.dest.pays || PAYS_ICI], tailleDest = () => somme(paysDest()[3], (n) => n)
const feuilleQRnum = (x) => { const p = paysDest(), n = S.dest.num; return `<div class="tete-f">${ib('chevL', `sheet qrenvoi:${x.id}`, 'Retour', 'plein')}<div><h2>Nouveau numéro</h2><p class="doux">${esc(x.name)} · ${fmt(x.total)}</p></div></div><div class="num-f"><button class="entre-p" data-a="sheet qrpays:${x.id}" aria-label="Pays : ${p[1]}, changer"><span class="drap">${p[0]}</span>+${p[2]}${ic('chevD', 16, 2.2)}</button><div class="entre-n" role="status" aria-label="${n ? enGroupes(n, p) : 'Numéro vide'}">${rondsNum(n, p)}</div></div>${pave('destnum')}<button class="btn pri large mt12" data-a="destok ${x.id}" ${n.length < tailleDest() ? 'disabled' : ''}>${ic('send', 20, 2.2)}Envoyer sur WhatsApp</button>` }
/** Un encaissement hors réservation, à partir de ce qu'on vient de taper */
const neufExtra = (how) => { const { n, m, qui } = S.libre, id = 'x' + Date.now(); S.extras = S.extras.filter((x) => x.st !== 'neuf'); S.extras.unshift({ id, name: [qui && qui.name, m].filter(Boolean).join(' · ') || 'Montant libre', m, conv: qui && qui.conv, total: n, paid: 0, how, st: 'neuf' }); return id }
const listeDest = (id, q) => { const m = sansAccent(q.trim()), l = [...new Set([...S.convs, ...(m ? S.resas.filter((r) => r.st !== 'ann').map(convDe) : [])])].filter((c) => c && c.cat !== 'perso' && sansAccent(c.name).includes(m)); return carte(l.length ? l.map((c) => li({ av: ava(c, 44), t: esc(c.name), s: CHAN[c.chan][0], a: `qrenvoie ${id}:${c.id}` })) : li({ i: 'plus', t: 'Nouveau numéro', s: 'Personne à ce nom', a: `destneuf ${id}` })) }
const feuilleQRenvoi = (x) => `<div class="tete-f"><div><h2>Envoyer le lien à qui ?</h2><p class="doux">${esc(x.name)} · ${fmt(x.total)}</p></div><button class="i44 vert-p" data-a="destneuf ${x.id}" aria-label="Nouveau numéro">${ic('plus', 24, 2.4)}</button></div><label class="input">${ic('search', 20)}<input id="qdest" data-x="${x.id}" placeholder="Chercher" autocomplete="off" enterkeyhint="search"></label><div id="ldest" class="mt12">${listeDest(x.id, '')}</div>`
document.addEventListener('input', (e) => { if (e.target.id === 'qdest') el.querySelector('#ldest').innerHTML = typo(listeDest(e.target.dataset.x, e.target.value)) })

/* Sans contact. Le client regarde cet écran : il est en espagnol, avec le français en petit. */
let tapT
const ecranTap = (id) => {
  const r = aPayer(id), t = S.tap || { e: 'attend', du: reste(r) }, ok = t.e === 'ok'
  const [es, fr] = { attend: ['Acercá tu tarjeta o tu celular', 'Approchez la carte ou le téléphone, ici en haut'], lit: ['No lo retires', 'Ne bougez plus'], ok: ['¡Pago aprobado!', 'Paiement accepté'] }[t.e]
  return `<main class="tap ${t.e}"><button class="zone-t" data-a="taplire" aria-label="Simuler le paiement" ${t.e === 'attend' ? '' : 'disabled'}>
    <span class="halo-t"><i></i><i></i><i></i></span><span class="coeur-t">${ok ? ic('check', 60, 3) : ondes(56)}</span>
    ${ok ? '' : `<span class="tel-c"><em></em><span class="carte-c mini-c"><u></u>${ondes(12)}</span><small>${ic('check', 12, 3)}</small></span><span class="carte-c vraie"><u></u>${ondes(20)}<b>•••• 4821</b></span>`}</button>
    <div class="leds" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="centre"><p class="f5 fort doux">${HOTEL.nom}</p><p class="f0">${fmt(t.du)}</p><h1 class="f2 mt12" role="status">${es}</h1><p class="doux mt8">${fr}</p></div>
    <div class="tap-b">${ok ? `<p class="centre f5 doux">${esc(r.name)} · Carte •••• 4821 · 9:42</p>${filPaye(id) ? btn(`Envoyer le reçu sur ${CHAN[filPaye(id).chan][0]}`, `tapfin ${id}:recu`, 'tin large', 'send') : ''}${btn('Terminé', `tapfin ${id}`, 'large')}` : t.e === 'attend' ? `<p class="centre f5 doux">Débit, crédit, téléphone ou montre</p>${btn('Annuler', 'tapstop', 'large')}` : ''}</div></main>`
}
const bip = () => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1320; g.gain.setValueAtTime(.18, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .28); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .3); o.onended = () => a.close() } catch (e) {} if (navigator.vibrate) navigator.vibrate(80) }
Object.assign(ACT, {
  recu: (n) => { S.recu = +n; peindre() },
  tap: (id) => { S.sheet = null; S.tap = { id, e: 'attend', du: aEncaisser(aPayer(id)) }; clearTimeout(tapT); go('tap', id); if (!Q.has('fixe')) tapT = setTimeout(ACT.taplire, 6500) },
  taplire: () => { if (!S.tap || S.tap.e !== 'attend' || cur().s !== 'tap') return; clearTimeout(tapT); S.tap.e = 'lit'; peindre(); tapT = setTimeout(() => { if (cur().s !== 'tap') return; const r = aPayer(S.tap.id); payer(r); S.tap.e = 'ok'; bip(); peindre() }, 1900) },
  tapstop: () => { clearTimeout(tapT); S.extras = S.extras.filter((x) => x.st !== 'neuf'); S.tap = null; back() },
  tapfin: (x) => { const [id, recu] = x.split(':'), hors = !!extra(id), c = filPaye(id), du = S.tap.du; S.tap = null; if (recu && c) adopte(c); if (recu && c) c.msgs.push({ me: 1, by: 'Tino', t: `¡Gracias! Recibimos tu pago de ${fmt(du)}. Acá va tu recibo.`, fr: `Merci ! Nous avons bien reçu votre paiement de ${fmt(du)}. Voici votre reçu.`, h: '9:42' }); bouge('arriere', () => { const f = S.pile.filter((p) => p.s !== 'tap'); S.pile = COTES.includes(f[f.length - 1].s) ? f : [{ s: 'accueil' }, ...(hors ? [{ s: 'encaisser' }] : [])] }); setTimeout(() => dire(recu ? 'Payé. Le reçu est parti.' : 'Payé.'), 350) },
  // le montant changé à la main : le premier chiffre remplace celui proposé
  letout: () => { S.mont = null; peindre() },
  ajuster: (id) => { S.mont = { id, n: aEncaisser(resa(id)), neuf: 1, de: S.sheet || { k: 'encaisser', a: id } }; ouvrir('montant', id) },
  ajuste: (k) => { S.mont.n = taper(S.mont.neuf && k !== 'x' ? 0 : S.mont.n, k); S.mont.neuf = 0; peindre() },
  ajusteok: () => { if (S.mont.n) ouvrir(S.mont.de.k, S.mont.de.a) },
  // le montant du lien d'une nouvelle réservation ; le nom et le numéro déjà tapés sont gardés
  lienprix: () => { gardeNeuve(); S.lienp = { n: lienNeuve(S.neuve), neuf: 1 }; ouvrir('lienprix') },
  lienp: (k) => { S.lienp.n = taper(S.lienp.neuf && k !== 'x' ? 0 : S.lienp.n, k); S.lienp.neuf = 0; peindre() },
  lienpok: () => { if (S.lienp.n) { S.neuve.ac = S.lienp.n; ouvrir('creer') } },
  // le client : chercher, choisir, créer
  quichoix: (id) => { const n = S.neuve; Object.assign(n, { conv: id, nom: conv(id).name, neuf: 0, q: '' }); peindre() },
  quineuf: () => { S.neuve.q = texteDe('#quic'); nouveau(S.neuve); peindre(); const z = el.querySelector(S.neuve.nom ? '#tel' : '#nom'); if (z) z.focus() },
  quichange: () => { Object.assign(S.neuve, { conv: null, neuf: 0, nom: '', tel: '', q: '' }); peindre(); const z = el.querySelector('#quic'); if (z) z.focus() },
  // les dates : rien ne change avant « Valider »
  datesn: (k) => { gardeNeuve(); S.datesn = { a: S.neuve.a, b: S.neuve.b, k }; ouvrir('datesn') },
  datec: (k) => { S.datesn.k = k; peindre() },
  dated: (x) => { const n = S.datesn, d = +x; if (n.k === 'b' && d > n.a) { n.b = d; n.k = 'a' } else { n.a = d; if (n.b <= d) n.b = d + 1; n.k = 'b' } peindre() },
  dateok: () => { const { a, b } = S.datesn, n = S.neuve; if (a !== n.a || b !== n.b) Object.assign(n, { a, b, ac: 0, dates: 1 }); ouvrir(feuilleN()) },
  optduree: () => { gardeNeuve(); S.optj = S.neuve.j || 6; ouvrir('optduree') },
  optj: (j) => { S.optj = Math.max(1, +j); peindre() },
  optok: (j) => { S.neuve.j = +j; ouvrir('creer') },
  // hors réservation
  libre: (how) => { const [k, id] = how.split(':'), r = id && resa(id); S.libre = { n: 0, m: '', qui: id ? { name: (r || conv(id)).name, conv: r ? (convDe(r) || {}).id : id } : null }; if (id) ficheDerriere(id); ouvrir('libre', k) },
  quivide: () => { S.cherchePaie = ''; peindre() },
  moyen: (how) => { S.sheet.a = how; peindre() },
  montant: (k) => { S.libre.n = taper(S.libre.n, k); peindre() },
  motif: (m) => { const o = S.options.find((x) => x[0] === m); Object.assign(S.libre, S.libre.m === m ? { n: 0, m: '' } : { n: o[1], m }); peindre() },
  libreok: (how) => {
    if (!S.libre.n) return; const id = neufExtra(how)
    if (how === 'tap') ACT.tap(id); else ouvrir('qr', id)
  },
  qrpaye: (id) => { const x = extra(id); if (!x || x.st === 'ok') return; x.paid = x.total; x.st = 'ok'; S.fait++; bip(); peindre() },
  qrcopie: (id) => { extra(id).st = 'att'; fermer(() => dire('Lien copié.')) },
  destneuf: (id) => { S.dest = { num: '', pays: null }; ouvrir('qrnum', id) },
  destnum: (k) => { const n = S.dest.num; S.dest.num = k === 'x' ? n.slice(0, -1) : (n + k).replace(/^0/, '').slice(0, tailleDest()); peindre() },
  destok: (id) => {
    const p = paysDest(), n = S.dest.num; if (n.length < tailleDest()) return
    const name = `+${p[2]} ${enGroupes(n, p)}`; let c = S.convs.find((x) => x.name === name)
    if (!c) S.convs.unshift(c = { id: 'w' + Date.now(), name, chan: 'whatsapp', cat: 'pay', photo: '', nb: 0, h: '9:42', msgs: [] })
    ACT.qrenvoie(`${id}:${c.id}`)
  },
  qrenvoie: (y) => { const [id, cid] = y.split(':'), x = extra(id), c = conv(cid); adopte(c); x.conv = cid; x.st = 'att'; x.a = c.name; remplace(c); const m = { me: 1, by: 'Inés', t: 'Te dejo el link de pago 🙌', fr: 'Voici le lien de paiement.', h: '9:42', pay: x.total, pour: x.m || 'Paiement', suivi: 1, neuf: 1 }; c.msgs.push(m); c.h = '9:42'; paieBientot(c, m, () => x.st === 'att', () => { x.paid = x.total; x.st = 'ok' }); fermer(() => dire(`Lien envoyé à ${esc(c.name)}.`)) },
})
/* Le pays du destinataire se choisit dans la même liste que celui de l'entrée, puis on revient au numéro */
const paysEntree = ACT.pays
ACT.pays = (k) => { if (S.sheet && S.sheet.k === 'qrpays') { S.dest = { num: '', pays: k }; ouvrir('qrnum', S.sheet.a) } else paysEntree(k) }
