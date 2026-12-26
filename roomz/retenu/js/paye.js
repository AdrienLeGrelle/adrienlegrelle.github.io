/* Encaisser : espèces, lien, ou sans contact (le téléphone de l'hôtel sert de terminal). Tout est simulé. */
const ondes = (s = 24) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9.500a5 5 0 0 1 0 5M10 7a10 10 0 0 1 0 10M14 4.500a15 15 0 0 1 0 15M18 2.500a20 20 0 0 1 0 19"/></svg>`
const choixPaye = (r) => `<h2 class="f2">Encaisser ${fmt(reste(r))}</h2><p>${esc(r.name)} · ${sejour(r)}</p>
  <button class="tuile grande" data-a="tap ${r.id}"><span class="tu-i bleu-i">${ondes(30)}</span><span class="c"><b>Sans contact</b><small>Carte ou téléphone du client</small></span>${ic('chevR', 20)}</button>
  <div class="tuiles"><button class="tuile" data-a="sheet especes:${r.id}"><span class="tu-i vert-i">${ic('billet', 28)}</span><b>Espèces</b><small>De la main à la main</small></button><button class="tuile" data-a="encaisse ${r.id}:lien">${chan('mercadopago', 52)}<b>Mercado Pago</b><small>Lien envoyé au client</small></button></div>`

/* Espèces : ce qu'il donne, ce qu'on rend */
const billets = (du) => { const l = [du]; for (const p of [10000, 20000, 50000, 100000]) { const n = Math.ceil(du / p) * p; if (!l.includes(n)) l.push(n) } return l.slice(0, 4) }
const feuilleEspeces = (r) => { const du = reste(r), l = billets(du), recu = l.includes(S.recu) ? S.recu : du; return `<h2 class="f2">Il vous donne combien ?</h2><p>${esc(r.name)} doit ${fmt(du)}</p><div class="billets">${l.map((n) => `<button class="${n === recu ? 'on' : ''}" data-a="recu ${n}" aria-pressed="${n === recu}">${n === du ? 'Le compte juste' : fmt(n)}</button>`).join('')}</div><div class="rendre"><span class="doux">À rendre</span><b class="f1">${fmt(recu - du)}</b></div>${btn(`J’ai reçu ${fmt(recu)}`, `encaisse ${r.id}:esp`, 'pri large')}` }

/* Sans contact. Le client regarde cet écran : il est en espagnol, avec le français en petit. */
let tapT
const ecranTap = (id) => {
  const r = resa(id), t = S.tap || { e: 'attend', du: reste(r) }, ok = t.e === 'ok'
  const [es, fr] = { attend: ['Acercá tu tarjeta o tu celular', 'Approchez la carte ou le téléphone, ici en haut'], lit: ['No lo retires', 'Ne bougez plus'], ok: ['¡Pago aprobado!', 'Paiement accepté'] }[t.e]
  return `<main class="tap ${t.e}"><button class="zone-t" data-a="taplire" aria-label="Simuler le paiement" ${t.e === 'attend' ? '' : 'disabled'}>
    <span class="halo-t"><i></i><i></i><i></i></span><span class="coeur-t">${ok ? ic('check', 60, 3) : ondes(56)}</span>
    ${ok ? '' : `<span class="tel-c"><em></em><span class="carte-c mini-c"><u></u>${ondes(12)}</span><small>${ic('check', 12, 3)}</small></span><span class="carte-c vraie"><u></u>${ondes(20)}<b>•••• 4821</b></span>`}</button>
    <div class="leds" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="centre"><p class="f5 fort doux">${HOTEL.nom}</p><p class="f0">${fmt(t.du)}</p><h1 class="f2 mt12" role="status">${es}</h1><p class="doux mt8">${fr}</p></div>
    <div class="tap-b">${ok ? `<p class="centre f5 doux">${esc(r.name)} · Carte •••• 4821 · 9:42</p>${r.conv ? btn('Envoyer le reçu sur WhatsApp', `tapfin ${id}:recu`, 'tin large', 'send') : ''}${btn('Terminé', `tapfin ${id}`, 'large')}` : t.e === 'attend' ? `<p class="centre f5 doux">Débit, crédit, téléphone ou montre</p>${btn('Annuler', 'tapstop', 'large')}` : ''}</div></main>`
}
const bip = () => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1320; g.gain.setValueAtTime(.18, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .28); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .3); o.onended = () => a.close() } catch (e) {} if (navigator.vibrate) navigator.vibrate(80) }
Object.assign(ACT, {
  recu: (n) => { S.recu = +n; peindre() },
  tap: (id) => { S.sheet = null; S.tap = { id, e: 'attend', du: reste(resa(id)) }; clearTimeout(tapT); go('tap', id); if (!Q.has('fixe')) tapT = setTimeout(ACT.taplire, 6500) },
  taplire: () => { if (!S.tap || S.tap.e !== 'attend' || cur().s !== 'tap') return; clearTimeout(tapT); S.tap.e = 'lit'; peindre(); tapT = setTimeout(() => { if (cur().s !== 'tap') return; const r = resa(S.tap.id); r.paid = r.total; r.st = 'ok'; S.fait++; S.tap.e = 'ok'; bip(); peindre() }, 1900) },
  tapstop: () => { clearTimeout(tapT); S.tap = null; back() },
  tapfin: (x) => { const [id, recu] = x.split(':'), r = resa(id); S.tap = null; if (recu && r.conv) conv(r.conv).msgs.push({ me: 1, by: 'Tino', t: `¡Gracias! Recibimos tu pago de ${fmt(r.total)}. Acá va tu recibo.`, fr: `Merci ! Nous avons bien reçu votre paiement de ${fmt(r.total)}. Voici votre reçu.`, h: '9:42' }); bouge('arriere', () => { S.pile = [{ s: 'accueil' }] }); setTimeout(() => dire(recu ? 'Payé. Le reçu est parti.' : 'Payé.'), 350) },
})
