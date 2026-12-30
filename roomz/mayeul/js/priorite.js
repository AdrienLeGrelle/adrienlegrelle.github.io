/* Discussions, une seule liste triée par importance (Adrien et Mayeul, 29/12), quelle que soit l'appli : son logo est sur la photo.
   D'abord ceux que Tino ne peut pas aider seul, puis l'arrivée la plus proche ; à égalité, le message le plus récent. Aucun groupe, aucun titre.
   « À vous » est la file à vider : à zéro, la puce disparaît et on passe à « Agent ». */
const LOIN = 14.5 // sans date : après ceux qui viennent dans les deux semaines, avant ceux de dans trois mois
const joursAvant = (c) => { const r = principale(c), j = r && r.st !== 'ann' && r.b >= AUJ ? Math.max(r.a, AUJ) : c.pour; return j === undefined ? LOIN : j - AUJ }
const minutes = (h) => { const m = /^(\d+):(\d+)$/.exec(h); return m ? m[1] * 60 + +m[2] : 0 }
/** Plus c'est petit, plus c'est important. Le même ordre partout : la liste, l'accueil, la personne suivante. */
const rang = (c) => joursAvant(c) * 1e4 + 1440 - minutes(c.h)
/** Il attend l'hôtelier : Tino est bloqué, ou l'hôtelier a la main et un message n'est pas lu. */
const bloque = (c) => c.cat === 'act' || !!(c.main && c.nb && c.cat !== 'perso')
const parImportance = (l) => [...l].sort((a, b) => bloque(b) - bloque(a) || rang(a) - rang(b))
const aVous = () => filtrer('act')
const filtreVu = () => S.filtre === 'act' && !aVous().length ? 'agent' : S.filtre
/* Pourquoi il est là, avant le début de son message : ce qui bloque Tino, puis quand il vient */
const raison = (c) => {
  const r = principale(c), q = r && r.st !== 'ann' && r.b >= AUJ ? ou(r) : '', p = !bloque(c) ? '' : c.cat === 'act' ? c.why : 'Vous avez la main'
  const d = q && !p.toLowerCase().includes(q.toLowerCase()) ? q : ''
  return (p ? `<span class="ambre">${p}</span> · ` : '') + (d ? d + ' · ' : '')
}
/* La liste de la maquette 1 (Mayeul, 29/12 : « pas une copie conforme de WhatsApp ») : les mêmes lignes que sur l'accueil, dans une carte */
const ecranDiscussions = () => {
  const f = filtreVu(), l = parImportance(filtrer(f))
  return `<main class="ecran avecnav" data-sc="d"><div class="grand"><h1>Discussions</h1><span class="gd">${ib('plus', 'sheet creer', 'Nouvelle réservation', 'plein')}</span></div><button class="input large" data-a="go cherche" style="height:44px">${ic('search', 18)}<span>Rechercher</span></button><div class="mt12">${puces3()}</div>${f === 'perso' ? '<p class="doux mt12">Tino ne répond pas à ces personnes.</p>' : ''}<div class="mt12">${l.length ? carte(l.map(liConv)) : vide('Rien ici', 'Changez de filtre pour voir le reste.')}</div></main>`
}

/* ── Le compteur : à chaque réponse, on voit le chiffre baisser ── */
function compteApres(c) {
  const nav = el.querySelector(':scope>.nav'); if (!nav || entree()) return
  const n = aVous().length, avant = S.compte; S.compte = n
  if (avant === undefined || n >= avant) return
  if (n) el.querySelectorAll('.nav [data-a="go discussions"] em,.puce[data-a="filtre act"] i').forEach((b) => {
    if (calme || Q.has('fixe')) return
    b.textContent = avant; setTimeout(() => { b.textContent = aVous().length || '' }, 260)
    b.animate([{ transform: 'none' }, { transform: 'scale(.5)', offset: .4 }, { transform: 'scale(1.5)', offset: .65 }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.3,.8,.3,1)' })
  })
  else if (c.s === 'discussions') { // la file est vide : le check, puis la liste
    el.insertAdjacentHTML('beforeend', `<div class="serie-ok zero" role="status"><span>${ic('check', 44, 3)}</span><b>Plus personne ne vous attend</b></div>`)
    const z = el.lastElementChild; setTimeout(() => z.remove(), 2300)
  }
}
