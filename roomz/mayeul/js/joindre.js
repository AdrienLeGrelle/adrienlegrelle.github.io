/* Le « + » d'une conversation (Adrien, 29/12) : des tuiles qui montrent ce qu'on va envoyer, et un lien Mercado Pago prêt à partir.
   Pas de deuxième encaissement : l'addition, le montant et le paiement sont ceux de paye.js. */

/* Les images de l'hôtel, dessinées en attendant les vraies photos */
const MONT = (y) => `<path fill="#8fc3dd" d="M0 0h160v${y + 30}H0z"/><path fill="#b56576" d="M0 ${y}l28-16 24 12 30-22 34 20 20-10 24 14v40H0z"/><path fill="#e8a15f" d="M0 ${y + 10}l34-12 30 12 34-16 30 14 32-8v40H0z"/><path fill="#7fa37a" d="M0 ${y + 20}l40-10 40 8 40-10 40 8v30H0z"/>`
const vitre = (x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">${MONT(44)}</svg><path fill="none" stroke="#6b3f26" stroke-width="3" d="M${x} ${y}h${w}v${h}h${-w}zM${x + w / 2} ${y}v${h}"/>`
const piece = (mur, sol) => `<path fill="${mur}" d="M0 0h160v120H0z"/><path fill="${sol}" d="M0 92h160v28H0z"/>`
const lit = (x, w, c) => `<rect x="${x}" y="50" width="${w}" height="34" rx="4" fill="#7a4a2c"/><rect x="${x + 2}" y="70" width="${w - 4}" height="36" rx="5" fill="#fbf6ec"/><rect x="${x + 7}" y="62" width="${w / 2 - 10}" height="15" rx="6" fill="#fff"/><rect x="${x + w / 2 + 3}" y="62" width="${w / 2 - 10}" height="15" rx="6" fill="#fff"/><path fill="${c}" d="M${x + 2} 86h${w - 4}v18h${4 - w}z"/><path stroke="#f3c14b" stroke-width="2.500" d="M${x + 2} 91h${w - 4}"/><path stroke="#2d8f86" stroke-width="2.500" d="M${x + 2} 98h${w - 4}"/><path fill="#5b3620" d="M${x + 4} 106h5v7h-5zM${x + w - 9} 106h5v7h-5z"/>`
const lampe = (x) => `<circle cx="${x}" cy="60" r="17" fill="#ffd98a" opacity=".35"/><path fill="#ffe6ae" d="M${x - 6} 64l3-11h6l3 11z"/><path stroke="#5b3620" stroke-width="2" d="M${x} 64v12"/><path fill="#7a4a2c" d="M${x - 9} 76h18v26h-18z"/>`
const cactus = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#3f7d58" stroke-width="7" stroke-linecap="round" d="M0 0v-42M0-14h-11v-12M0-20h11v-12"/>`
const etage = (x) => `<path fill="none" stroke="#6b3f26" stroke-width="4" d="M${x} 28v84M${x + 58} 28v84"/>${[46, 86].map((y) => `<rect x="${x + 2}" y="${y}" width="54" height="13" fill="#fbf6ec"/><rect x="${x + 4}" y="${y - 6}" width="16" height="9" rx="4" fill="#fff"/><path fill="${y > 50 ? '#2d8f86' : '#c8553d'}" d="M${x + 26} ${y}h30v13h-30z"/><path fill="#7a4a2c" d="M${x} ${y + 13}h58v4H${x}z"/>`).join('')}`
const IMAGES = {
  sui: ['La suite', piece('#eeceaa', '#a8623c') + vitre(16, 10, 128, 42) + lampe(16) + lampe(144) + lit(34, 92, '#8e3b5e')],
  dbl: ['La double', piece('#e7b48c', '#9a5636') + vitre(106, 14, 40, 36) + `<path fill="#c8553d" d="M24 16h44v24H24z"/><path stroke="#f3c14b" stroke-width="3" d="M24 23h44M24 33h44"/>` + lampe(126) + lit(14, 88, '#c8553d')],
  dor: ['Le dortoir', piece('#dcc7a4', '#8d5a3b') + vitre(66, 18, 28, 34) + etage(5) + etage(97)],
  cab: ['La cabane', `<path fill="#26345f" d="M0 0h160v120H0z"/><path fill="#fff" d="M20 16h1.500v1.500H20zM46 28h1.500v1.500H46zM128 14h2v2h-2zM144 36h1.500v1.500H144zM30 46h1.500v1.500H30z"/><path fill="#4b4a78" d="M0 74l36-22 30 16 40-26 54 30v48H0z"/><path fill="#33513f" d="M0 98h160v22H0z"/><path fill="#8a5432" d="M46 104V68l34-32 34 32v36z"/><path fill="none" stroke="#4d2c19" stroke-width="6" stroke-linejoin="round" d="M38 74l42-40 42 40"/><path fill="#ffd27a" d="M56 72h18v16H56zM86 72h16v32H86z"/><path stroke="#4d2c19" stroke-width="2" d="M65 72v16M56 80h18"/>${cactus(24, 106, .8)}`],
  vue: ['La vue', MONT(56) + '<circle cx="124" cy="22" r="9" fill="#fff3c9"/><path fill="#c98a55" d="M0 90l60-8 100 10v28H0z"/>' + cactus(32, 112, 1.1) + cactus(134, 110, .8)],
  pat: ['Le patio', `${MONT(26)}<path fill="#dc9a68" d="M0 34h160v86H0z"/><path fill="#7c3f28" d="M18 104V72a18 18 0 0 1 36 0v32zM62 104V72a18 18 0 0 1 36 0v32zM106 104V72a18 18 0 0 1 36 0v32z"/><path fill="#b9683f" d="M0 30h160v8H0zM0 104h160v16H0z"/><path fill="none" stroke="#5b3620" d="M0 42q40 14 80 0t80 0"/><g fill="#ffe08a"><circle cx="20" cy="49" r="3"/><circle cx="46" cy="48" r="3"/><circle cx="104" cy="37" r="3"/><circle cx="134" cy="38" r="3"/></g>${cactus(80, 108, .7)}`],
  dej: ['Le petit-déjeuner', '<path fill="#8a5432" d="M0 0h160v120H0z"/><path stroke="#774526" stroke-width="2" d="M0 30h160M0 60h160M0 90h160"/><path fill="#c8553d" d="M22 0h26v120H22z"/><path stroke="#f3c14b" stroke-width="3" d="M29 0v120M41 0v120"/><circle cx="84" cy="62" r="36" fill="#fbf6ec"/><circle cx="84" cy="62" r="27" fill="#efe6d4"/><path fill="none" stroke="#d2913f" stroke-width="11" stroke-linecap="round" d="M70 70q2-20 24-18"/><circle cx="98" cy="70" r="7" fill="#b5304a"/><circle cx="134" cy="32" r="18" fill="#fff"/><circle cx="134" cy="32" r="13" fill="#5a3320"/><circle cx="136" cy="92" r="14" fill="#fff"/><circle cx="136" cy="92" r="10" fill="#f0a63a"/>'],
  plan: ['Où nous trouver', '<path fill="#e9e4d8" d="M0 0h160v120H0z"/><path fill="#bfdcae" d="M20 16h34v26H20z"/><path fill="#a9d3e8" d="M0 104q50-14 90 0t70-6v22H0z"/><path fill="none" stroke="#fff" stroke-width="8" d="M0 50h160M62-4v110M116-4v106M0 84l160-10M8 0v96"/><path fill="none" stroke="#f3c14b" stroke-width="4" d="M-4 8L164 28"/><path fill="none" stroke="#1a73e8" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7" d="M38 46h24v36h26"/><path fill="#d93025" d="M89 86c-14-17-15-22-15-28a15 15 0 0 1 30 0c0 6-1 11-15 28z"/><circle cx="89" cy="58" r="5.500" fill="#fff"/>'],
}
const vue = (k) => `<svg class="vue" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${IMAGES[k][0]}">${IMAGES[k][1]}</svg>`
const PHOTOS = [['vue', 'Esta es la vista desde la posada 😍', 'Voici la vue depuis la posada.'], ['pat', 'Este es el patio, a la tarde es hermoso.', 'Voici le patio, c’est magnifique le soir.'], ['dej', 'Así es el desayuno, está incluido.', 'Voici le petit-déjeuner, il est compris.'], ['sui', 'Así es la suite 😊', 'Voici la suite.'], ['dbl', 'Así es la doble 😊', 'Voici la double.'], ['dor', 'Así es el dormitorio 😊', 'Voici le dortoir.'], ['cab', 'Así es la cabaña 😊', 'Voici la cabane.']]

/* Ce que le lien demande : la réservation s'il reste à payer (l'acompte tant qu'elle attend), sinon un montant qu'on tape */
const resaDue = (c) => { const r = c.resa && resa(c.resa); return r && !['ann', 'bloc'].includes(r.st) && reste(r) ? r : null }
const duLien = (r) => r.st === 'att' && !r.paid ? acompte(r) : reste(r)
const jourLibre = (id) => { const c = conv(id), r = c.resa && resa(c.resa); return id === 'martina' ? 20 : r ? Math.max(AUJ, r.a) : AUJ + 1 }
const carteMP = (n, s) => `<div class="mp ${n ? '' : 'nul'}">${chan('mercadopago', 44)}<span><b role="status">${fmt(n)}</b><small>${s}</small></span></div>`
const feuilleJoindre = (c) => {
  const r = resaDue(c), l = libres(jourLibre(c.id))
  return `<h2>Joindre</h2><div class="tuiles"><button class="tu mp" data-a="lien ${c.id}">${chan('mercadopago', 44)}<span><small>Lien de paiement</small><b>${r ? fmt(duLien(r)) : 'Choisir le montant'}</b></span>${ic('chevR', 20)}</button>
  ${l.length ? `<button class="tu" data-a="dispos ${c.id}"><span class="tu-v">${l.map(([t]) => `<span>${vue(t.id)}<small>${fmt(t.prix)}</small></span>`).join('')}</span><b>Les chambres libres</b></button>` : ''}
  <button class="tu demi" data-a="sheet photos:${c.id}"><span class="tu-p">${['pat', 'dej', 'vue'].map(vue).join('')}</span><b>Photo</b></button><button class="tu demi" data-a="lieu ${c.id}">${vue('plan')}<b>Où nous trouver</b></button></div>`
}
const feuillePhotos = (c) => `<div class="tete-f">${ib('chevL', `sheet joindre:${c.id}`, 'Retour', 'plein')}<div><h2>Quelle photo ?</h2></div></div><div class="photos">${PHOTOS.map(([k]) => `<button data-a="photo ${c.id}:${k}">${vue(k)}<small>${IMAGES[k][0]}</small></button>`).join('')}</div>`
const feuilleLien = (c) => {
  const r = resaDue(c), retour = `<div class="tete-f">${ib('chevL', `sheet joindre:${c.id}`, 'Retour', 'plein')}<div><h2>Lien de paiement</h2><p class="doux">${esc(c.name)}</p></div></div>`
  if (r) return `${retour}${carteMP(aEncaisser(r), motifLien(r, aEncaisser(r)))}${addition(r)}${btn('Préparer le message', `lienok ${c.id}`, 'pri large')}`
  const { n, m } = S.libre
  return `${retour}${carteMP(n, m || 'Paiement')}<div class="bande mt12">${c.resa ? '' : `<button class="puce" data-a="reserver ${c.id}">${ic('bed', 18)}Chambre et dates</button>`}${pucesMotif(m)}</div>${pave('montant', '000')}<button class="btn pri large mt12" data-a="lienok ${c.id}" ${n ? '' : 'disabled'}>${n ? 'Préparer le message' : 'Tapez le montant'}</button>`
}

/* Maquette : quelques secondes après l'envoi, le client paie. La carte passe de « En attente » à « Payé ». */
const paieBientot = (c, m, du, solde) => {
  if (Q.has('fixe')) return
  const s = S
  setTimeout(() => {
    if (S !== s || m.vieux || !du()) return
    repond(c, enAnglais(c) ? 'Done, I just paid ✅' : 'Listo, ya pagué ✅', 'C’est bon, j’ai payé.', 0, () => {
      if (S !== s || m.vieux || !du()) return
      m.ok = 1; solde(); S.log.unshift(['9:42', `${esc(c.name)} a payé`, `${fmt(m.pay)} · Mercado Pago`, c.id])
      const f = document.activeElement, tape = f && f.matches('textarea,input') && f.value
      if (!tape && cur().s !== 'tap') dire(`${esc(c.name)} a payé ${fmt(m.pay)}.`, false, c)
    })
  }, 5000)
}
const joint = (id, m, mot) => { const c = conv(id); adopte(c); const h = c.h, n = { me: 1, by: 'Inés', h: '9:42', neuf: 1, ...m }; c.msgs.push(n); c.h = '9:42'; fermer(() => { S.defait = () => { c.msgs = c.msgs.filter((x) => x !== n); c.h = h; peindre() }; dire(mot, true) }) }
Object.assign(ACT, {
  lien: (id) => { const r = resaDue(conv(id)); S.libre = { n: 0, m: '', qui: null }; S.mont = r && duLien(r) < reste(r) ? { id: r.id, n: duLien(r) } : null; ouvrir('lienpay', id) },
  lienok: (id) => { const c = conv(id), r = resaDue(c); if (r) ACT.encaisse(`${r.id}:lien`); else if (S.libre.n) { S.libre.qui = { name: c.name, conv: id }; ACT.qrenvoie(`${neufExtra('mp')}:${id}`) } },
  photo: (x) => { const [id, k] = x.split(':'), [, t, fr] = PHOTOS.find((p) => p[0] === k); joint(id, { t, fr, img: k }, 'Photo envoyée.') },
  lieu: (id) => joint(id, { t: 'Estamos en Tilcara, a tres cuadras de la plaza.', fr: 'Nous sommes à Tilcara, à trois rues de la place.', img: 'plan' }, 'Adresse envoyée.'),
})
