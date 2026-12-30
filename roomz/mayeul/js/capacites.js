/* « Capacités » (Adrien, 29/12), à la place de « Ce qu'il fait » : tout ce que Tino peut faire. Deux états par ligne : il s'en charge, ou une banderole rouge, « Toujours pour vous ».
   Une seule source, S.modes : [nom, détail, 1 il s'en charge · 0 pour vous · -1 cas délicat, 1 si l'hôtelier l'a ajouté]. Formation lit la même (`m` d'une question, `accorde`). Les trois stades de Tino ne sont pas réglés ici. */
const BANDE = '<span class="bande-r"><span>Toujours pour vous</span></span>'
const oter = (i, t) => `<span class="i44" role="button" data-a="capaoter ${i}" aria-label="Retirer « ${esc(t)} »">${ic('x', 20)}</span>`
const ligneCap = ([t, s, on, moi], i) => `<button class="cap ${on ? '' : 'non'}" data-a="mode ${i}" data-cap="${i}" role="switch" aria-checked="${!!on}">${BANDE}<span class="cap-l"><span class="c"><b>${esc(t)}</b><small>${s}</small></span>${moi ? oter(i, t) : ''}<span class="cap-r">${ic('check', 17, 3)}${ic('user', 17, 2.4)}</span></span></button>`
const PLUS = { cap: ['Ajouter une capacité', 'Ce que Tino peut faire en plus.', ['Réserver un taxi', 'Envoyer la facture', 'Garder les bagages'], 'Réserver une table au restaurant du village'], cas: ['Ajouter un cas délicat', 'Dès qu’il le voit, il vous le remonte.', ['Un groupe', 'Un mariage', 'Un journaliste'], 'Quelqu’un qui veut rester plus d’un mois'] }
COMMUN.autonomie = () => {
  const l = S.modes.map((m, i) => [m, i]), plus = (k) => `<button class="cap-plus" data-a="sheet capa:${k}">${ic('plus', 20, 2.4)}${PLUS[k][0]}</button>`
  return page('Capacités', `<p class="doux">Un appui : je m’en charge, ou c’est pour vous.</p>
  <div class="caps mt16">${l.filter(([m]) => m[2] >= 0).map(([m, i]) => ligneCap(m, i)).join('')}${plus('cap')}</div>
  ${sec('Cas délicats', `<div class="caps"><div class="cap non">${BANDE}${l.filter(([m]) => m[2] < 0).map(([m, i]) => `<div class="cap-l"><span class="c"><b>${esc(m[0])}</b><small>${m[1]}</small></span>${m[3] ? oter(i, m[0]) : `<span class="cap-v">${ic('lock', 18)}</span>`}</div>`).join('')}</div>${plus('cas')}</div>`)}`)
}
const feuilleCapa = (k) => `<h2>${PLUS[k][0]}</h2><p>${PLUS[k][1]}</p><div class="bande plus-r">${PLUS[k][2].filter((t) => !S.modes.some((m) => m[0] === t)).map((t) => `<button class="puce" data-a="capa ${t}">${ic('plus', 16, 2.6)}${t}</button>`).join('')}</div><div class="mt12">${champMots(0, 'Ou avec vos mots')}</div>`
Object.assign(ACT, {
  // sur la page, la ligne change de couleur sans que rien d'autre ne soit redessiné
  mode: ((f) => (i) => {
    const n = el.querySelector(`[data-cap="${i}"]`), m = S.modes[+i]; if (!n || m[2] < 0) { f(i); return }
    m[2] = m[2] ? 0 : 1; accorde(+i); n.classList.toggle('non', !m[2]); n.setAttribute('aria-checked', !!m[2]); if (navigator.vibrate) navigator.vibrate(15)
  })(ACT.mode),
  capa: (t) => { const cap = S.sheet.a === 'cap'; S.modes.push([maj1(t), 'Ajouté par vous', cap ? 1 : -1, 1]); fermer(() => dire(cap ? 'Tino s’en charge.' : 'Ça vous remontera toujours.')) },
  capaoter: (i) => { const [m] = S.modes.splice(+i, 1); peindre(); dire(`« ${esc(m[0])} » retiré.`) },
})
