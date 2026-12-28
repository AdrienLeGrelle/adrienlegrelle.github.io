/* Les applis connectées, sur l'accueil : trois icônes comme sur un téléphone, avec leur pastille. Un appui déroule ce qu'il y a à faire. */
const APPLIS = ['whatsapp', 'instagram', 'booking']
/* Ce qui attend l'hôtelier sur cette appli. La pastille compte ces lignes : elle baisse quand il les traite. */
const aFaire = (k) => k === 'booking'
  ? S.resas.filter((r) => r.chan === k && r.st === 'bloc' && r.a >= AUJ && r.a <= 31 && !S.vues.includes(r.id)).map((r) => li({ i: r.a === AUJ ? 'arrivee' : 'calendar', t: r.a === AUJ ? 'Arrive aujourd’hui' : 'Nouvelle réservation', s: sejour(r), d: '<span class="voir">Voir</span>', a: `voirresa ${r.id}` }))
  : [...act().filter((c) => c.chan === k).map((c) => li({ av: avaF(c, 48, false), t: esc(c.name), s: c.why, d: '<span class="voir">Répondre</span>', a: `go chat:${c.id}` })),
    ...dus().filter((r) => r.chan === k && !r.conv).map((r) => li({ av: avaF(r, 48, false), t: esc(r.name), s: `Doit ${fmt(reste(r))}`, d: '<span class="voir">Encaisser</span>', a: `sheet encaisser:${r.id}` }))]
/* Pas de titre (Adrien, 29/12) : au-delà de trois, la liste s'estompe vers le bas et « Voir tout » la déroule sur place. */
const PLI = 3
const deroule = (k) => {
  const f = aFaire(k), long = f.length > PLI, plie = long && !S.toutes
  const bas = long ? `<button class="file-b" data-a="derouler" aria-expanded="${!plie}">${plie ? 'Voir tout' : 'Réduire'}</button>` : k === 'booking' ? '<button class="file-b" data-a="go calendrier">Calendrier</button>' : `<button class="file-b" data-a="toutvoir ${k}">Discussions</button>`
  return `<div class="file ${plie ? 'plie' : ''}">${f.length ? '' : '<p class="file-0">Tout est à jour</p>'}<div>${f.slice(0, PLI).join('')}</div>${long ? `<div class="file-s" ${plie ? 'inert' : ''}>${f.slice(PLI).join('')}</div>` : ''}${bas}</div>`
}
const applis = () => `<div class="carte applis ${S.appli ? 'ouverte' : ''}"><div class="applis-r">${APPLIS.map((k) => {
  const n = aFaire(k).length
  return `<button class="${S.appli === k ? 'on' : ''}" data-a="appli ${k}" data-appli="${k}" aria-expanded="${S.appli === k}" aria-controls="applis-d" aria-label="${CHAN[k][0]}, ${n ? `${n} à faire` : 'rien à faire'}"><span class="appli">${chan(k, 60)}${n ? `<em>${n}</em>` : ''}</span>${CHAN[k][0]}</button>`
}).join('')}</div><div class="applis-d" id="applis-d">${S.appli ? `<div>${deroule(S.appli)}</div>` : ''}</div></div>`
/* On ne repeint pas l'écran : seul le tiroir bouge. D'une appli à l'autre, il glisse du côté touché. */
ACT.appli = (k) => {
  const z = el.querySelector('.applis'), d = z.querySelector('.applis-d'), h0 = d.offsetHeight, avant = S.appli, doux = { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1)' }
  d.getAnimations().forEach((a) => a.cancel())
  S.appli = avant === k ? null : k; S.toutes = false
  z.classList.toggle('ouverte', !!S.appli)
  z.querySelectorAll('[data-appli]').forEach((b) => { const on = b.dataset.appli === S.appli; b.classList.toggle('on', on); b.setAttribute('aria-expanded', on) })
  if (S.appli) d.innerHTML = typo(`<div>${deroule(k)}</div>`)
  const h1 = S.appli ? d.firstElementChild.offsetHeight : 0, fin = () => { if (!S.appli) d.innerHTML = '' }
  if (calme || Q.has('fixe')) { fin(); return }
  const a = d.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], doux); a.onfinish = fin
  if (!S.appli) { d.style.height = 0; a.onfinish = () => { fin(); d.style.height = '' }; return }
  d.style.height = ''
  const cote = avant ? Math.sign(APPLIS.indexOf(k) - APPLIS.indexOf(avant)) * 40 : 0
  d.firstElementChild.animate([{ opacity: 0, transform: cote ? `translateX(${cote}px)` : 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], doux)
  // le tiroir ne se cache pas sous la barre du bas : l'écran remonte juste ce qu'il faut
  const e = z.closest('.ecran'), nav = el.querySelector(':scope>.nav'), bas = d.getBoundingClientRect().top + h1 + 12 - nav.getBoundingClientRect().top, place = z.getBoundingClientRect().top - e.getBoundingClientRect().top - 12
  if (bas > 0) setTimeout(() => { if (S.appli === k && cur().s === 'accueil') e.scrollBy({ top: Math.min(bas, place), behavior: 'smooth' }) }, 200)
}
ACT.derouler = () => {
  const z = el.querySelector('.file'), b = z.querySelector('.file-b'), h0 = z.offsetHeight, e = z.closest('.ecran')
  z.getAnimations().forEach((a) => a.cancel())
  S.toutes = !S.toutes; z.classList.toggle('plie', !S.toutes); z.querySelector('.file-s').inert = !S.toutes
  b.textContent = S.toutes ? 'Réduire' : 'Voir tout'; b.setAttribute('aria-expanded', S.toutes)
  const h1 = z.offsetHeight, haut = z.closest('.applis').getBoundingClientRect().top - e.getBoundingClientRect().top - 12
  if (!calme && !Q.has('fixe')) z.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1)' })
  if (!S.toutes && haut < 0) e.scrollBy({ top: haut, behavior: calme ? 'auto' : 'smooth' }) // replié de tout en bas : on revient en haut de la carte
}
ACT.voirresa = (id) => { if (!S.vues.includes(id)) S.vues.push(id); go('client', id) }
ACT.toutvoir = (k) => { S.filtre = k === 'instagram' ? 'ig' : 'all'; go('discussions') }
