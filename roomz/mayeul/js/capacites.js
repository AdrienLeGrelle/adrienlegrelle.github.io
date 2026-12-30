/* « Ce qu'il fait seul » : l'écran de la maquette 1, préféré par Mayeul (29/12) aux banderoles de « Capacités ». Un interrupteur par sujet, puis ce qui reste toujours à l'hôtelier, sous cadenas.
   Une seule source, S.modes : [nom, détail, 1 il s'en charge · 0 il prépare, vous envoyez · -1 toujours vous, 1 si l'hôtelier l'a ajouté]. Formation lit la même (`m` d'une question, `accorde`). */
const oter = (i, t) => `<span class="i44" role="button" data-a="capaoter ${i}" aria-label="Retirer « ${esc(t)} »">${ic('x', 20)}</span>`
const PLUS = { cap: ['Ajouter une capacité', 'Ce que Tino peut faire en plus.', ['Réserver un taxi', 'Envoyer la facture', 'Garder les bagages'], 'Réserver une table au restaurant du village'], cas: ['Ajouter un cas délicat', 'Dès qu’il le voit, il vous le remonte.', ['Un groupe', 'Un mariage', 'Un journaliste'], 'Quelqu’un qui veut rester plus d’un mois'] }
COMMUN.autonomie = () => {
  const l = S.modes.map((m, i) => [m, i]), plus = (k) => li({ i: 'plus', t: PLUS[k][0], a: `sheet capa:${k}` })
  return page('Ce qu’il fait seul', `<p class="doux">Coupé : il prépare la réponse, vous l’envoyez.</p>
  <div class="mt16">${carte(l.filter(([m]) => m[2] >= 0).map(([m, i]) => li({ t: esc(m[0]), s: m[1], a: `mode ${i}`, on: !!m[2] })), plus('cap'))}</div>
  ${sec('Toujours vous', carte(l.filter(([m]) => m[2] < 0).map(([m, i]) => li({ i: 'lock', t: esc(m[0]), s: m[1], ds: m[3] ? oter(i, m[0]) : '' })), plus('cas')))}
  <p class="doux f5 mt12">Ceux-là ne se débloquent pas. C’est ce qui évite de louer deux fois la même chambre.</p>`)
}
const feuilleCapa = (k) => `<h2>${PLUS[k][0]}</h2><p>${PLUS[k][1]}</p><div class="bande plus-r">${PLUS[k][2].filter((t) => !S.modes.some((m) => m[0] === t)).map((t) => `<button class="puce" data-a="capa ${t}">${ic('plus', 16, 2.6)}${t}</button>`).join('')}</div><div class="mt12">${champMots(0, 'Ou avec vos mots')}</div>`
Object.assign(ACT, {
  capa: (t) => { const cap = S.sheet.a === 'cap'; S.modes.push([maj1(t), 'Ajouté par vous', cap ? 1 : -1, 1]); fermer(() => dire(cap ? 'Tino s’en charge.' : 'Ça vous remontera toujours.')) },
  capaoter: (i) => { const [m] = S.modes.splice(+i, 1); peindre(); dire(`« ${esc(m[0])} » retiré.`) },
})
