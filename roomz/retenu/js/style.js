/* Tester son style d'écriture (Adrien, 29/12) : on écrit comme un client, Tino répond, on valide ou on corrige.
   Ses quatre habitudes (S.traits : tutoyer, faire court, dire le prénom, emojis) fabriquent vraiment la réponse : une correction les change, partout. */
const CLIENT_T = 'Camila'
/* mots qui le reconnaissent, message du client, puis la réponse : [tutoyé, vouvoyé] pour la phrase et pour celle qu'il ajoute quand il fait long, en espagnol et en français */
const ESSAIS = [
  { id: 'chien', c: 'Arriver avec un chien', re: /chien|perro|animal|mascota|arriv|lleg|heure|hora/, q: ['¡Hola! ¿A qué hora puedo llegar? Viajo con mi perro', 'Bonjour ! À quelle heure puis-je arriver ? Je voyage avec mon chien.'], e: '🐶',
    es: [['Podés llegar desde las 14 h, y tu perro es bienvenido.', 'Puede llegar desde las 14 h, y su perro es bienvenido.'], ['Si llegás más tarde, avisame y te esperamos.', 'Si llega más tarde, avíseme y lo esperamos.']], fr: [['Tu peux arriver dès 14 h, et ton chien est le bienvenu.', 'Vous pouvez arriver dès 14 h, et votre chien est le bienvenu.'], ['Si tu arrives plus tard, préviens-moi et on t’attend.', 'Si vous arrivez plus tard, prévenez-moi et on vous attend.']] },
  { id: 'prix', c: 'Le prix d’une double', re: /prix|combien|tarif|precio|cu[aá]nto|cuesta|double|doble/, q: ['Buenas, ¿cuánto sale una doble?', 'Bonjour, combien coûte une double ?'], e: '😊',
    es: () => { const p = fmt(T.dbl.prix); return [[`La doble te sale ${p} la noche, con desayuno.`, `La doble le sale ${p} la noche, con desayuno.`], ['¿Para qué fechas estás buscando? Te digo si hay lugar.', '¿Para qué fechas está buscando? Le digo si hay lugar.']] }, fr: () => { const p = fmt(T.dbl.prix); return [[`La double te revient à ${p} la nuit, petit-déjeuner compris.`, `La double vous revient à ${p} la nuit, petit-déjeuner compris.`], ['Tu cherches pour quelles dates ? Je te dis s’il y a de la place.', 'Vous cherchez pour quelles dates ? Je vous dis s’il y a de la place.']] } },
  { id: 'annule', c: 'Une annulation', re: /annul|cancel|rembours|devol/, q: ['Si al final no puedo ir, ¿pierdo la seña?', 'Si finalement je ne peux pas venir, je perds l’acompte ?'], e: '🙌',
    es: [['Podés cancelar gratis hasta 15 días antes.', 'Puede cancelar gratis hasta 15 días antes.'], ['Avisame por acá y te devuelvo la seña.', 'Avíseme por acá y le devuelvo la seña.']], fr: [['Tu peux annuler gratuitement jusqu’à 15 jours avant.', 'Vous pouvez annuler gratuitement jusqu’à 15 jours avant.'], ['Préviens-moi ici et je te rends l’acompte.', 'Prévenez-moi ici et je vous rends l’acompte.']] },
  { id: 'parking', re: /parking|voiture|auto|coche|estacion/, e: '🚗',
    es: [['Tenés estacionamiento gratis acá.', 'Tiene estacionamiento gratis acá.']], fr: [['Tu as un parking gratuit ici.', 'Vous avez un parking gratuit ici.']] },
  { id: 'remise', c: 'Une remise', re: /remise|réduc|reduc|descuento|rebaja/, q: ['¿Me hacen un descuento si me quedo una semana?', 'Vous me faites une remise si je reste une semaine ?'] },
]
/* ce que Tino ne sait pas : il ne l'invente pas, il demande à l'hôtelier */
const SAIT_PAS = { id: 'rien', doute: 1, e: '🙏', es: [['Lo consulto y te respondo enseguida.', 'Lo consulto y le respondo enseguida.']], fr: [['Je me renseigne et je te réponds tout de suite.', 'Je me renseigne et je vous réponds tout de suite.']] }
const essaiDe = (m) => { const x = ESSAIS.find((y) => y.id === m.id); return x && x.es ? x : SAIT_PAS }
/** La réponse de Tino, avec les habitudes du moment. */
function redige(x, l) {
  const [tu, court, nom, emo] = S.traits.map((t) => t[2]), v = typeof x[l] === 'function' ? x[l]() : x[l], k = tu ? 0 : 1
  return `${l === 'es' ? '¡Hola' : 'Bonjour'}${nom ? ' ' + CLIENT_T : ''}${l === 'es' ? '!' : ' !'} ${v[0][k]}${court || !v[1] ? '' : ' ' + v[1][k]}${emo ? ' ' + x.e : ''}`
}
const teNeuf = () => ({ msgs: [], tape: false, corrige: false, ecrit: false, su: {} })
const derT = () => { const l = S.te.msgs, m = l[l.length - 1]; return m && m.me ? m : null }
/** Les habitudes ont changé : la dernière réponse se réécrit sous les yeux. */
function reecrire() { const m = derT(); if (!m) return; const x = essaiDe(m), t = redige(x, m.l); if (t === m.t) return; delete S.te.su[m.id + m.l]; Object.assign(m, { t, fr: m.l === 'es' ? redige(x, 'fr') : '', neuf: 1, ok: 0 }) }

const CORR = [['Vouvoyer', 'Tutoyer'], ['Faire plus long', 'Faire plus court'], ['Sans le prénom', 'Dire le prénom'], ['Sans emoji', 'Avec un emoji']]
const suiteT = (m) => S.te.ecrit ? '' : S.te.corrige
  ? `<div class="r-choix deux">${S.traits.map((t, i) => `<button data-a="tcorr ${i}">${CORR[i][t[2] ? 0 : 1]}</button>`).join('')}<button class="tout" data-a="tecrit">${ic('edit', 19, 2.1)}Réécrire moi-même</button></div>`
  : m.ok ? '' : `<div class="r-choix deux"><button data-a="tok">${ic('check', 19, 2.4)}C’est moi</button><button data-a="tcorrige">${ic('edit', 19, 2.1)}Corriger</button></div>`
const filTest = () => { const e = S.te, l = e.msgs; return `<div class="r-carte">${tino(96)}<b>Mettez-moi à l’essai</b><small>Écrivez comme un client. Rien n’est envoyé.</small></div>${l.map((m, i) => m.sys ? `<span class="wa-sys ${m.neuf ? 'neuf' : ''}">${ic('check', 14, 3)} ${m.sys}</span>` : `<div class="bulle ${m.me ? 'moi' : 'eux'} tete queue ${m.neuf ? 'neuf' : ''}">${m.me ? `<b class="par t">${m.vous ? 'Vous' : 'Tino'}</b>` : ''}${esc(m.t)}${m.fr ? `<span class="fr">${esc(m.fr)}</span>` : ''}</div>${m.me && m.doute ? '<span class="wa-note">Ça, je ne le sais pas. En vrai, je vous demande.</span>' : ''}`).join('')}${e.tape ? '<div class="bulle moi tete queue tape neuf"><i></i><i></i><i></i></div>' : ''}${l.length ? (derT() && !e.tape ? suiteT(derT()) : '') : `<div class="r-choix">${ESSAIS.filter((x) => x.c).map((x) => `<button data-a="tessai ${x.id}">${x.c}</button>`).join('')}</div>`}` }
const barreTest = () => { const e = S.te; return `${e.ecrit ? '<p class="t-aide">Écrivez la réponse à votre façon</p>' : e.msgs.length ? `<div class="bande">${ESSAIS.filter((x) => x.c).map((x) => `<button class="puce verre" data-a="tessai ${x.id}">${x.c}</button>`).join('')}</div>` : ''}<label class="verre champ"><textarea id="essai" rows="1" enterkeyhint="send" autocomplete="off" data-entree="tenvoie" placeholder="${e.ecrit ? 'Votre réponse' : 'Écrivez comme un client'}" aria-label="${e.ecrit ? 'Votre réponse' : 'Message du client'}">${e.ecrit ? esc(derT().t) : ''}</textarea></label><button class="rd vert" data-a="tenvoie" aria-label="Envoyer">${pleinAvion(20)}</button>` }
const ecranTest = () => `<div class="wa"><div class="wa-fond"></div><div class="wa-fil a-fil t-fil" data-sc="essai" data-bas>${filTest()}</div>
  <header class="wa-tete"><button class="verre retour" data-a="back" aria-label="Retour">${ico(P.chevL, 26, 2.3)}</button><span class="qui"><span><b>Tester son style</b><small>Il écrit comme vous ?</small></span></span><button class="verre t-hab" data-a="sheet habitudes">Habitudes</button></header>
  <footer class="wa-saisie saisie a-saisie">${barreTest()}</footer></div>`
/** On ne change que le fil ; la barre, seulement quand elle change de rôle. */
function peintTest(barre) {
  const f = el.querySelector('.t-fil'); if (!f) return
  f.innerHTML = typo(filTest()); f.scrollTop = 1e6; S.te.msgs.forEach((m) => { delete m.neuf })
  if (barre) f.parentNode.querySelector('.a-saisie').innerHTML = typo(barreTest())
}
const appris = (t) => S.te.msgs.push({ sys: t, neuf: 1 })
/** Le client écrit, Tino répond. Un message en français reçoit une réponse en français. */
function essayer(t, fr, id, l) {
  const e = S.te; if (e.tape) return
  const premier = !e.msgs.length; e.msgs.push({ t, fr, neuf: 1 }); e.tape = true; e.corrige = false; e.ecrit = false; peintTest(premier)
  setTimeout(() => {
    if (S.te !== e) return
    const x = essaiDe({ id }), su = e.su[id + l]; e.tape = false
    e.msgs.push({ me: 1, id, l, doute: x.doute, neuf: 1, ...(su ? { t: su } : { t: redige(x, l), fr: l === 'es' ? redige(x, 'fr') : '' }) }); peintTest()
  }, 1100)
}
/** Ce que sa correction dit de ses habitudes : emoji, prénom, longueur, « vous ». */
function lisCorrection(t, m) {
  const x = essaiDe(m), n = [], met = (i, v, oui, non) => { if (!!S.traits[i][2] !== v) { S.traits[i][2] = v ? 1 : 0; n.push(v ? oui : non) } }
  const vous = /(^|[^\p{L}])(usted|puede|tiene|vous|votre)(?!\p{L})/iu.test(t), tu = /(^|[^\p{L}])(podés|tenés|te|tu|toi)(?!\p{L})/iu.test(t); if (vous !== tu) met(0, tu, 'on tutoie', 'on vouvoie')
  if (t.length < m.t.length * .7) met(1, true, 'plus court'); else if (t.length > m.t.length * 1.4) met(1, false, '', 'plus long')
  met(2, t.includes(CLIENT_T), 'avec le prénom', 'sans le prénom'); met(3, /\p{Extended_Pictographic}/u.test(t), 'avec un emoji', 'sans emoji')
  return n
}
Object.assign(ACT, {
  tessai: (id) => { const x = ESSAIS.find((y) => y.id === id); essayer(x.q[0], x.q[1], id, 'es') },
  tenvoie: () => {
    const v = texteDe('#essai'), e = S.te; if (!v || e.tape) return
    const z = el.querySelector('#essai'); z.value = ''; hauteur(z)
    if (!e.ecrit) { const b = v.toLowerCase(), x = ESSAIS.find((y) => y.re.test(b)); essayer(v, '', x ? x.id : 'rien', /[¿¡ñ]|\b(hola|buen[ao]s?|cu[aá]nto|puedo|tienen|hay|con|una?|la|el|perro|gracias)\b/.test(b) && !/\b(je|vous|est|une|les|avec|bonjour|combien)\b/.test(b) ? 'es' : 'fr'); return }
    const m = derT(); e.ecrit = false; e.corrige = false
    if (v !== m.t) { const n = lisCorrection(v, m); e.su[m.id + m.l] = v; Object.assign(m, { t: v, fr: '', vous: 1, ok: 1, doute: 0, neuf: 1 }); appris(n.length ? `Appris : ${n.join(', ')}` : 'Correction apprise') }
    z.blur(); peintTest(true)
  },
  tok: () => { derT().ok = 1; if (navigator.vibrate) navigator.vibrate(30); appris('Parfait, je garde ce ton'); peintTest() },
  tcorrige: () => { S.te.corrige = true; peintTest() },
  tcorr: (i) => { S.traits[i][2] = S.traits[i][2] ? 0 : 1; S.te.corrige = false; reecrire(); peintTest() },
  tecrit: () => { const m = derT(); S.te.ecrit = true; peintTest(true); const z = el.querySelector('#essai'); z.value = m.t; hauteur(z); z.focus() },
  trait: (i) => { S.traits[i][2] = S.traits[i][2] ? 0 : 1; reecrire(); peindre(); S.te.msgs.forEach((m) => { delete m.neuf }) },
})
