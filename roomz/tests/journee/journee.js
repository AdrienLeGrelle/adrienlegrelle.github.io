/* « Aujourd'hui », la journée de Tino, en trois présentations (Adrien, 29/12 : « l'idée est bonne mais faut que ce soit beaucoup mieux présenté »).
   app.html?n=a le fil, b d'un coup d'œil, c en stories. Même contenu que l'écran actuel : S.log, complété par la conversation de chacun. */
{
const FORME = Q.get('n') || 'a'
const enMin = (h) => +h.split(':')[0] * 60 + +h.split(':')[1]
const maj1 = (t) => t ? t[0].toUpperCase() + t.slice(1) : ''
const GENRES = { reponse: ['chat', 'Réponse'], lien: ['link', 'Lien envoyé'], paye: ['check', 'Payé'], autre: ['sparkles', ''] }
/** Une ligne du journal et ce que la conversation en dit : la question, la réponse de Tino, l'acompte et s'il est arrivé. */
const faits = () => S.log.map(([h, titre, detail, id], i) => {
  const c = id && conv(id), genre = /^Lien envoyé/.test(titre) ? 'lien' : /a payé/.test(titre) ? 'paye' : /^A répondu/.test(titre) ? 'reponse' : 'autre'
  const k = c ? c.msgs.findIndex((m) => m.me && m.h === h) : -1, bulles = k < 0 ? [] : c.msgs.slice(0, k + 1).filter((m) => m.t)
  const r = c && c.resa && resa(c.resa), [avant, apres] = detail.split(' · ')
  return { i, h, titre, id, c, genre, q: bulles.filter((m) => !m.me).pop(), rep: bulles[bulles.length - 1],
    montant: genre === 'lien' ? c.msgs[k].pay : 0, attend: genre === 'lien' && (!r || r.st === 'att'), detail: genre === 'lien' ? maj1(apres) : detail }
})
const compte = (l) => ({ rep: l.filter((f) => f.genre === 'reponse').length, lien: l.filter((f) => f.genre === 'lien').length, attend: somme(l.filter((f) => f.attend), (f) => f.montant) })
const tete = (f, s) => `<span class="j-ava">${f.c ? ava(f.c, s, false) : tino(s)}<i class="j-g jg-${f.genre}">${ic(GENRES[f.genre][0], s > 60 ? 20 : 12, 2.6)}</i></span>`
const etatLien = (f) => f.attend ? '<span class="j-etat ambre">En attente</span>' : '<span class="j-etat vert">Payé</span>'
const argent = (f) => `<span class="j-arg"><span><small>Acompte demandé</small><b>${fmt(f.montant)}</b></span>${etatLien(f)}</span>`
const dit = (m) => esc(m.fr || m.t)

/* A. Le fil : une ligne de temps, chaque client dessus, le montant en grand. Les deux compteurs trient. */
const formeA = () => {
  const l = faits(), n = compte(l), v = S.jTri ? l.filter((f) => f.genre === S.jTri) : l
  const tuile = (k, i, x, t, s) => `<button class="j-tuile ${S.jTri === k ? 'on' : ''}" data-a="jtri ${k}" aria-pressed="${S.jTri === k}"><span class="j-g jg-${k}">${ic(i, 18, 2.2)}</span><b>${x}</b><span>${t}</span><small>${s}</small></button>`
  let heure = ''
  return page('Aujourd’hui', `<div class="j-tuiles">${tuile('reponse', 'chat', n.rep, n.rep > 1 ? 'réponses' : 'réponse', 'envoyées sans vous')}${tuile('lien', 'link', n.lien, n.lien > 1 ? 'liens envoyés' : 'lien envoyé', n.attend ? `${fmt(n.attend)} en attente` : 'tout est payé')}</div>
    <div class="j-fil">${v.map((f) => { const g = f.h.split(':')[0], tick = g === heure ? '' : `<p class="j-h">${heure = g} h</p>`
      return `${tick}<${f.c ? 'button' : 'div'} class="j-pas" ${f.c ? `data-a="go chat:${f.id}"` : ''}>${tete(f, 48)}<span class="c"><span class="j-l"><b>${f.titre}</b><small>${f.h}</small></span><small>${f.detail}</small>${f.montant ? argent(f) : f.rep ? `<span class="j-dit">${dit(f.rep)}</span>` : ''}</span></${f.c ? 'button' : 'div'}>` }).join('')}</div>`)
}

/* B. D'un coup d'œil : la matinée dessinée à sa vraie heure. On touche un visage, ou on glisse le doigt dessus ; sa carte est dessous. */
const HAUT_B = 248
const placeB = (l) => {
  const m = l.map((f) => enMin(f.h)), a = Math.floor(Math.min(...m) / 60), b = Math.max(a + 1, Math.floor(Math.max(...m) / 60) + 1), voies = []
  const pts = [...l].reverse().map((f) => { const x = (enMin(f.h) - a * 60) / ((b - a) * 60) * 100; let v = 0; while (voies[v] !== undefined && x - voies[v] < 17) v++; voies[v] = x; return { f, x, v } })
  return { a, b, pts }
}
const carteB = (f) => `<div class="carte pad j-det"><div class="j-qui">${tete(f, 48)}<span class="c"><b>${f.titre}</b><small>${f.detail}</small></span><small>${f.h}</small></div>
  ${f.montant ? argent(f) : ''}${f.q || f.rep ? `<div class="j-ech">${f.q && !f.montant ? `<p class="eux">${dit(f.q)}</p>` : ''}${f.rep ? `<p class="moi">${dit(f.rep)}</p>` : ''}</div>` : ''}${f.c ? btn('Ouvrir la conversation', `go chat:${f.id}`, 'large') : ''}</div>`
const formeB = () => {
  const l = faits(), n = compte(l), { a, b, pts } = placeB(l), i = l[S.jSel] ? S.jSel : 0
  return page('Aujourd’hui', `<div class="j-gros"><div><b class="f1">${l.length}</b><small>${l.length > 1 ? 'actions' : 'action'} sans vous</small></div>${n.attend ? `<div><b class="f1">${fmt(n.attend)}</b><small class="ambre">d’acomptes en attente</small></div>` : ''}</div>
    <div class="j-carte" style="height:${HAUT_B}px">${Array.from({ length: b - a + 1 }, (_, k) => `<span class="j-t" style="left:${k / (b - a) * 100}%"><i></i>${a + k} h</span>`).join('')}
    ${pts.map(({ f, x, v }) => `<button class="j-pt jg-${f.genre} ${f.i === i ? 'on' : ''}" data-a="jsel ${f.i}" data-i="${f.i}" style="left:${x}%;--v:${v}" aria-label="${f.titre}, ${f.h}">${tete(f, 44)}<i class="tige"></i></button>`).join('')}</div>
    <div id="j-det">${carteB(l[i])}</div>`)
}
const choisitB = (i) => { if (i === (S.jSel || 0)) return; S.jSel = i; el.querySelectorAll('.j-pt').forEach((n) => n.classList.toggle('on', +n.dataset.i === i)); document.getElementById('j-det').innerHTML = typo(carteB(faits()[i])) }

/* C. En stories : la matinée se rejoue, de la première réponse à la dernière. */
const formeC = () => {
  const l = [...faits()].reverse(), n = compte(l), k = Math.min(S.jPas || 0, l.length), f = l[k - 1]
  const tetiere = `${obBarres(l.length + 1, k, true)}<div class="story-h j-sh">${tino(32)}<b>${f ? f.titre : 'Tino'}</b><small class="doux">${f ? f.h : ''}</small>${ib('x', 'back', 'Fermer')}</div>`
  const corps = !f ? `<div class="j-c">${tino(128)}<h1 class="f1">Ce matin, sans vous.</h1><div class="j-sous">${[['reponse', n.rep, n.rep > 1 ? 'réponses' : 'réponse'], ['lien', n.lien, n.lien > 1 ? 'liens envoyés' : 'lien envoyé']].filter((x) => x[1]).map((x) => `<p><span class="j-g jg-${x[0]}">${ic(GENRES[x[0]][0], 18, 2.2)}</span><b>${x[1]}</b> ${x[2]}</p>`).join('')}</div>${n.attend ? `<p class="doux">${fmt(n.attend)} d’acomptes en attente</p>` : ''}</div>`
    : `<div class="j-c">${tete(f, 128)}${f.montant ? `<p class="doux">Acompte demandé</p><p class="j-m">${fmt(f.montant)}</p>${etatLien(f)}<p class="f3">${f.detail}</p>` : `<h1 class="f2">${f.detail}</h1>`}${f.montant ? '' : `<div class="j-ech">${f.q ? `<p class="eux">${dit(f.q)}</p>` : ''}${f.rep ? `<p class="moi">${dit(f.rep)}</p>` : ''}</div>`}</div>`
  return `<div class="story etape j-story" data-n="${l.length}">${f && f.c && f.c.photo ? `<img class="j-fond" src="${portrait(f.c.photo)}" alt="" onerror="this.remove()">` : ''}${tetiere}${corps}<button class="zone g" data-a="jpas -1" aria-label="Précédent"></button><button class="zone d" data-a="jpas 1" aria-label="Suivant"></button><div class="story-b">${f && f.c ? btn('Ouvrir la conversation', `go chat:${f.id}`, 'large') : btn('Voir', 'jpas 1', 'pri large')}</div></div>`
}

COMMUN.journal = () => ({ a: formeA, b: formeB, c: formeC }[FORME] || formeA)()
Object.assign(ACT, {
  jtri: (k) => { S.jTri = S.jTri === k ? '' : k; peindre() },
  jsel: (i) => choisitB(+i),
  jpas: (d) => { const n = +el.querySelector('.j-story').dataset.n, k = (S.jPas || 0) + +d; if (k > n) { S.jPas = 0; back(); return } S.jPas = Math.max(0, k); peindre() },
})
document.addEventListener('animationend', (e) => { if (e.animationName === 'remplir' && el.querySelector('.j-story')) ACT.jpas(1) })
/* B : le doigt glisse sur la matinée, la carte suit le visage le plus proche */
const suisB = (e) => { const z = e.target.closest && e.target.closest('.j-carte'); if (!z || e.type === 'pointermove' && !e.buttons) return
  const p = [...z.querySelectorAll('.j-pt')].map((n) => { const r = n.querySelector('.j-ava').getBoundingClientRect(); return [Math.hypot(r.x + r.width / 2 - e.clientX, (r.y + r.height / 2 - e.clientY) * .6), +n.dataset.i] }).sort((x, y) => x[0] - y[0])[0]; if (p) choisitB(p[1]) }
el.addEventListener('pointerdown', suisB); el.addEventListener('pointermove', suisB)
/* l'app s'ouvre sur la journée ; la flèche mène à l'onglet Tino */
S.pile = [{ s: 'tino' }, { s: 'journal' }]; peindre()
}
