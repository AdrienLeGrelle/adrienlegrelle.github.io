/* « À vous de répondre », sur l'accueil (vu avec Mayeul, 29/12) : toutes les applis ensemble, le plus important d'abord, dans l'ordre de priorite.js ; le logo de l'appli reste sur la photo.
   Au-delà de trois, la liste s'estompe vers le bas et « Voir tout » la déroule sur place. */
const PLI = 3
const carteUrgences = () => {
  const l = parImportance(aVous()), long = l.length > PLI, plie = long && !S.toutes
  if (!l.length) return carte(li({ i: 'check', t: 'Personne ne vous attend' }))
  const f = l.map((c) => li({ av: avaF(c, 48), t: esc(c.name), s: `<span class="ambre">${c.cat === 'act' ? c.why : 'Vous avez la main'}</span>`, d: '<span class="voir">Répondre</span>', a: `go chat:${c.id}` }))
  return `<div class="carte avous"><div class="tete-c"><h2>À vous de répondre</h2><span class="nb">${l.length}</span></div><div class="file ${plie ? 'plie' : ''}"><div>${f.slice(0, PLI).join('')}</div>${long ? `<div class="file-s" ${plie ? 'inert' : ''}>${f.slice(PLI).join('')}</div><button class="file-b" data-a="derouler" aria-expanded="${!plie}">${plie ? 'Voir tout' : 'Réduire'}</button>` : ''}</div></div>`
}
/* Dessous, comme dans la 1, la ligne de Tino (Adrien, 30/12) : l'installation à finir, puis sa formation. Elle sert au début : tout appris, elle disparaît. */
const ligneTinoAccueil = () => {
  const n = manque().length; if (S.ob.fini && !n) return ''
  return `<div class="mt12">${carte(li({ av: tino(44), ...(S.ob.fini ? { t: 'Continuer à former Tino', s: `Encore ${pluriel(n, 'question')}`, ds: `<span class="vert">${savoir()} %</span>`, a: 'former' } : { t: 'Tino arrive aujourd’hui', s: 'Faites connaissance, 2 minutes', a: 'reprendre' }) }))}</div>`
}
/* On ne repeint pas l'écran : seule la liste bouge. */
ACT.derouler = () => {
  const z = el.querySelector('.file'), b = z.querySelector('.file-b'), h0 = z.offsetHeight, e = z.closest('.ecran')
  z.getAnimations().forEach((a) => a.cancel())
  S.toutes = !S.toutes; z.classList.toggle('plie', !S.toutes); z.querySelector('.file-s').inert = !S.toutes
  b.textContent = S.toutes ? 'Réduire' : 'Voir tout'; b.setAttribute('aria-expanded', S.toutes)
  const h1 = z.offsetHeight, haut = z.closest('.avous').getBoundingClientRect().top - e.getBoundingClientRect().top - 12
  if (!calme && !Q.has('fixe')) z.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1)' })
  if (!S.toutes && haut < 0) e.scrollBy({ top: haut, behavior: calme ? 'auto' : 'smooth' }) // replié de tout en bas : on revient en haut de la carte
}
