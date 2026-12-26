/* La première étape : ce qu'on branche. La dernière : « Ready. » Tout est simulé. */
const MESSAGERIES = ['whatsapp', 'instagram', 'messenger'], CONNECT = [...MESSAGERIES, 'booking', 'airbnb', 'mercadopago']
const connectes = () => S.ob.conn
const messagerie = () => MESSAGERIES.some((k) => S.ob.conn.includes(k))
const ROND = 2 * Math.PI * 34
const obConnexions = () => `<p class="doux mt4">${S.ob.conn.length ? `${S.ob.conn.length}/${CONNECT.length} ${S.ob.conn.length > 1 ? 'connectés' : 'connecté'}` : 'Un tap. C’est branché.'}</p><div class="branches">${CONNECT.map((k) => {
  const ok = S.ob.conn.includes(k), en = S.ob.encours === k
  return `<button class="branche ${ok ? 'ok' : ''} ${en ? 'en' : ''}" data-a="brancher ${k}" aria-pressed="${ok}"><span class="b-rond"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="34" stroke-dasharray="${ROND}"/></svg>${chan(k, 52)}${ok ? `<i class="b-check ${S.ob.der === k ? 'neuf-c' : ''}">${ic('check', 16, 3.6)}</i>` : ''}</span><b>${CHAN[k][0]}</b><small>${en ? 'Connexion…' : ok ? 'Connecté' : { booking: 'Calendrier', airbnb: 'Calendrier', mercadopago: 'Paiements' }[k] || 'Messages'}</small></button>`
}).join('')}</div>`
const obReady = () => `<div class="ana ready"><div class="anneau"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="112"/><circle class="plein-a" cx="120" cy="120" r="112" stroke-dasharray="${TOUR}" style="--tour:${TOUR}"/></svg><div class="scene" data-tino="content" data-cadre="buste" data-cle="ready"></div><span class="check-a">${ic('check', 34, 3.4)}</span><span class="fete" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--l:${150 + i * 37 % 60}px"></i>`).join('')}</span></div><h1 class="f0" role="status">Ready.</h1><div class="faits">${BILAN().map((x) => `<p>${ic('check', 18, 3.2)}${x}</p>`).join('')}</div></div>`
