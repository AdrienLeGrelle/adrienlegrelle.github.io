/* Vu avec Mayeul (29/12) : 1. le résumé de Tino sur la fiche ; 2. rien n'est encaissé ni envoyé sans une dernière vérification. */

/* ── 1. « En bref » : qui ils sont, ce qu'ils veulent, à quoi penser. Pour quelqu'un à l'accueil qui n'a pas suivi la conversation.
   Rien qui ne soit pas dans les messages ou la réservation. Dernière ligne : ce qu'il faut préparer. ── */
const BREF = {
  torres: ['Une famille avec enfants, en voiture depuis Salta.', 'Ils arrivent vers 15 h et ont demandé une place pour la voiture. Le dîner est pris pour les quatre.', 'Garder une place de parking.'],
  ramon: ['Il est chez vous et trouve tout magnifique.', 'Seul souci : pas d’eau chaude dans la douche, signalé ce matin à 9:31.', 'Passer voir la douche.'],
  graciela: ['Elle se fait opérer la semaine prochaine et ne peut plus venir le 28.', 'Elle demande si on lui rend son acompte.', 'Décider pour l’acompte, avec un mot gentil.'],
  nora: ['Elle est partie ce matin.', 'Elle pense avoir laissé son chargeur dans la chambre.', 'Chercher le chargeur.'],
  ibarra: ['Une famille, déjà tout payé.', 'Leur fils est allergique aux noix. Ils veulent être sûrs du petit-déjeuner.', 'Un petit-déjeuner sans noix ni fruits secs.'],
  agustin: ['Il veut la cabane et a dit ce matin qu’il payait l’acompte.', 'Il aimerait voir l’intérieur en photo.', 'Lui envoyer des photos de la cabane.'],
  sofia: ['Elle a choisi ses dates tout de suite.', 'Elle a reçu le lien de l’acompte à 9:30.', ''],
  vale: ['Elle a tout payé hier soir et a hâte de venir.', 'Rien demandé de particulier.', ''],
  paula: ['Elle voyage à deux.', 'Ils arrivent tard, à 23 h, et demandent comment entrer. Le départ tardif est pris.', 'Prévoir l’entrée de 23 h.'],
  emily: ['Elle parle anglais, Tino lui répond en anglais.', 'Elle arriverait tard, vers 22 h, et tient au petit-déjeuner. Pas encore de dates.', ''],
  lucas: ['Il voyage avec son chien.', 'Il n’a pas encore donné ses dates.', ''],
  martina: ['Ils sont deux.', 'Elle veut une double pour les nuits du 20 et du 21.', ''],
  beatriz: ['Elle vient avec son mari.', 'Elle veut rester 5 nuits en janvier et demande un prix.', ''],
  mateus: ['Photographe de voyage.', 'Il propose des photos de l’hôtel contre une nuit.', ''],
  tomas: ['Un groupe de 14 cyclistes.', 'Ils veulent dormir tous ensemble une nuit en février.', 'Une place pour les vélos.'],
  lucia: ['Elle se marie en mars.', 'Elle veut réserver tout l’hôtel.', ''],
  chloe: ['Elle vient avec son copain, c’est son anniversaire.', 'Elle veut un gâteau surprise.', 'Ne rien dire devant lui.'],
  gaston: ['Il a besoin d’une facture au nom de son entreprise.', '', 'Refaire la facture.'],
  elena: ['Elle vient avec sa mère, en fauteuil roulant.', 'Elle demande s’il y a des marches jusqu’à la chambre.', 'Une chambre sans marches.'],
  sol: ['Son séjour est fini, elle va laisser un avis.', 'Le wifi a mal marché tout le séjour.', ''],
  bruno: ['Il cherche du travail pour la saison.', 'Il a de l’expérience en réception.', ''],
}
/** Sans texte préparé : ce que disent la réservation et sa dernière demande. */
const brefDe = ({ r, c }) => {
  const id = r ? r.id : c.id, b = BREF[c.id] || BREF[id]; if (b) return b; if (!r || r.st === 'ann') return null
  const q = demandes(r.id).filter((m) => !m.me).map((m) => m.fr), sup = (r.sup || []).filter((x) => x[0] !== 'Ajustement').map((x) => x[0].toLowerCase())
  return [`${r.pers > 1 ? `Un séjour à ${r.pers}` : 'Une personne seule'}, ${nuits(r.b - r.a)}, réservé sur ${CHAN[r.chan][0]}.`, `${q.length ? `Dans ses messages : « ${q[0]} »` : 'Rien demandé de particulier.'}${sup.length ? ` Pris en plus : ${sup.join(', ')}.` : ''}`, '']
}
const carteBref = (q) => { const b = brefDe(q); return b ? `<section class="carte bref mt12"><h3>${tino(28)}En bref</h3><p>${esc([b[0], b[1]].filter(Boolean).join(' '))}</p>${b[2] ? `<p class="prev">${ic('alert', 18, 2.2)}<span>${esc(b[2])}</span></p>` : ''}</section>` : '' }

/* ── 2. Espèces : on relit avant de valider ── */
const recuDe = (r) => { const du = aEncaisser(r); return billets(du).includes(S.recu) ? S.recu : du }
const feuilleConfEsp = (r) => {
  const du = aEncaisser(r), recu = recuDe(r), d = reste(r) - du, l = [['Reçu en espèces', fmt(recu)], recu > du && ['À rendre', fmt(recu - du)], d > 0 && ['Acompte, il restera à payer', fmt(d)], d < 0 && ['Noté en supplément', fmt(-d)]].filter(Boolean)
  return `<h2>Encaisser ${fmt(du)} ?</h2><p>${esc(r.name)}</p><dl class="add-p">${l.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="pile-b">${btn('Oui, encaisser', `encaisse ${r.id}:esp`, 'pri')}${btn('Revenir', `sheet especes:${r.id}`)}</div>`
}

/* La carte sur place : pareil, on relit avant d'ouvrir le terminal (Mayeul, 29/12) */
const feuilleConfTap = (r) => { const du = aEncaisser(r), d = reste(r) - du; return `<h2>Encaisser ${fmt(du)} ?</h2><p>${esc(r.name)}</p><dl class="add-p">${[['Par carte, sans contact', fmt(du)], d > 0 && ['Acompte, il restera à payer', fmt(d)], d < 0 && ['Noté en supplément', fmt(-d)]].filter(Boolean).map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="pile-b">${btn('Oui, ouvrir le terminal', `tap ${r.id}`, 'pri')}${btn('Revenir', `sheet encaisser:${r.id}`)}</div>` }
/* Une nouvelle réservation payée sur place : rien n'est noté payé avant ce oui */
const feuilleConfPlace = () => { const n = S.neuve; return `<h2>Déjà payé ${fmt(prixNeuve(n))} ?</h2><p>${esc(n.nom || n.tel)}</p><dl class="add-p"><div><dt>${nomTypes(chN(n))} · ${nuits(n.b - n.a)}</dt><dd>${dd(n.a)} → ${dd(n.b)}</dd></div></dl><div class="pile-b">${btn('Oui, réserver', 'placeok', 'pri')}${btn('Revenir', 'sheet creer')}</div>` }
ACT.placeok = () => ACT.creer('esp', 1)

/* ── Le lien Mercado Pago : un brouillon qu'on relit et qu'on corrige. Rien ne part avant « Envoyer ».
   S.brou : { r ou x (hors réservation), c, du, t, fr, retour } ; ouvert par brouillonLien, d'où que vienne le lien. ── */
const enAnglais = (c) => c.id === 'emily'
const motLien = (c, r, du) => {
  const a = enAnglais(c), adv = r && du < reste(r), seña = adv && r.st === 'att' && du === acompte(r)
  if (seña) return a ? ['Here is the deposit link. Your booking is confirmed as soon as it is paid 🙌', 'Voici le lien de l’acompte. Votre réservation est confirmée dès qu’il est payé.'] : ['Te dejo el link de la seña. Apenas se acredita, queda confirmada 🙌', 'Voici le lien de l’acompte. Dès qu’il est reçu, c’est confirmé.']
  if (adv) return [`Te dejo el link para un adelanto de ${fmt(du)}. Quedan ${fmt(reste(r) - du)} para más adelante 🙌`, `Voici le lien pour un acompte de ${fmt(du)}. Il restera ${fmt(reste(r) - du)} à payer plus tard.`]
  return a ? ['Here is your payment link 🙌', 'Voici le lien de paiement.'] : ['Te dejo el link de pago 🙌', 'Voici le lien de paiement.']
}
const brouillonLien = ({ r, x, c, du, suite }) => { const [t, fr] = motLien(c, r, du); S.brou = { r, x, c, du, suite, t, fr, t0: t, retour: S.sheet }; ouvrir('brouillon') }
const feuilleBrouillon = () => {
  const { r, x, c, du, t, fr, t0, retour } = S.brou
  return `<div class="tete-f">${retour ? ib('chevL', 'brouretour', 'Retour', 'plein') : ''}<div><h2>Votre message</h2><p class="doux">${esc(c.name)} · ${CHAN[c.chan][0]}</p></div></div>${carteMP(du, r ? motifLien(r, du) : x.m || 'Paiement')}<label class="input brou mt12"><textarea id="brou" rows="2" aria-label="Le message qui part avec le lien" autocomplete="off">${esc(t)}</textarea>${ic('edit', 18)}</label><p class="doux f5 mt8" id="broufr">${t === t0 ? esc(fr) : ''}</p><button class="btn pri large" id="brouok" data-a="brouok" ${t.trim() ? '' : 'disabled'}>${ic('send', 20, 2.2)}Envoyer</button>`
}
document.addEventListener('input', (e) => { if (e.target.id !== 'brou') return; const b = S.brou; b.t = e.target.value; el.querySelector('#broufr').textContent = b.t === b.t0 ? b.fr : ''; el.querySelector('#brouok').disabled = !b.t.trim() })
Object.assign(ACT, {
  brouretour: () => ouvrir(S.brou.retour.k, S.brou.retour.a),
  brouok: () => {
    const b = S.brou; if (!b || !b.t.trim()) return
    const { r, x, c, du } = b, mot = { t: b.t.trim(), fr: b.t === b.t0 ? b.fr : undefined }; S.brou = null
    if (b.suite) return b.suite(mot) // une nouvelle réservation : elle se crée maintenant
    if (r) { const m = envoiLien(c, r, du, mot); m.suivi = 1; S.mont = null; paieBientot(c, m, () => r.st !== 'ann' && reste(r), () => payer(r, m.pay, 'Mercado Pago')) } else {
      adopte(c); remplace(c); x.conv = c.id; x.st = 'att'; x.a = c.name
      const m = { me: 1, by: 'Inés', ...mot, h: '9:42', pay: x.total, pour: x.m || 'Paiement', suivi: 1, neuf: 1 }; c.msgs.push(m); c.h = '9:42'
      paieBientot(c, m, () => x.st === 'att', () => { x.paid = x.total; x.st = 'ok' })
    }
    fermer(() => dire(`Lien envoyé à ${esc(c.name)}.`))
  },
})
