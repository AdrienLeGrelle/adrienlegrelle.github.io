/* Socle commun aux quatre maquettes : mêmes données, mêmes règles, mêmes actions. Rien n'est réel, rien ne sort de la page. */
const Q = new URLSearchParams(location.search), V = +(Q.get('v') || 1)
const el = document.getElementById('app')

/* ── Petits outils ── */
const ic = (n, s = 22, w = 2) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`
const esc = (t) => String(t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]))
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u202f') + '\u00a0$'
const CHAN = { whatsapp: ['WhatsApp', '#25D366'], instagram: ['Instagram', 'linear-gradient(45deg,#F9CE34,#EE2A7B 50%,#6228D7)'], messenger: ['Messenger', '#0A7CFF'], booking: ['Booking', '#003B95'], airbnb: ['Airbnb', '#FF385C'], site: ['Page de réservation', '#334155'], mercadopago: ['Mercado Pago', '#009EE3'] }
const chan = (c, s = 20) => `<span class="chan" title="${CHAN[c][0]}" style="background:${CHAN[c][1]};width:${s}px;height:${s}px"><svg width="${s * .72}" height="${s * .72}" viewBox="0 0 24 24" fill="currentColor">${CAN[c]}</svg></span>`
const portrait = (k) => `https://randomuser.me/api/portraits/${k}.jpg`
const TEINTES = ['#C7D7FE', '#FBD5C0', '#CDEBD5', '#F6E2A8', '#E3D3F5', '#BFE6EA']
const ava = (o, s = 48, badge = true) => {
  const n = o.name || '?', t = TEINTES[(n.charCodeAt(0) + n.length) % 6]
  return `<span class="ava" style="width:${s}px;height:${s}px;--t:${t};font-size:${s * .38}px"><b>${n[0] === '+' ? ic('user', s * .5) : esc(n[0])}</b>${o.photo ? `<img src="${portrait(o.photo)}" decoding="sync" alt="" onerror="this.remove()">` : ''}${badge && o.chan ? `<i>${chan(o.chan, Math.max(16, s * .36))}</i>` : ''}</span>`
}
const tino = (s = 40, c = '') => `<span class="tino ${c}" style="width:${s}px;height:${s}px"><img src="../img/tino-tete.png" decoding="sync" draggable="false" alt="Tino"></span>`

/* ── Le calendrier : décembre 2026, on est le vendredi 18 ── */
const AUJ = 18
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const dow = (d) => (d + 1) % 7            // le 1er décembre 2026 est un mardi
const jour = (d) => JOURS[dow(d)]
/* Les jours se comptent d'affilée depuis le 1er décembre : nom, abrégé, premier jour, nombre de jours */
const MOIS = [['Décembre', 'déc.', 1, 31], ['Janvier', 'janv.', 32, 31], ['Février', 'févr.', 63, 28], ['Mars', 'mars', 91, 31], ['Avril', 'avr.', 122, 30]]
const NBM = 4, FINCAL = 121 // le calendrier montre quatre mois, jusqu'au 31 mars
const moisDe = (d) => MOIS.filter((m) => m[2] <= d).length - 1, numero = (d) => d - MOIS[moisDe(d)][2] + 1
const dd = (d) => `${numero(d)} ${MOIS[moisDe(d)][1]}`
const quand = (d) => d === AUJ ? 'Aujourd’hui' : d === AUJ + 1 ? 'Demain' : d === AUJ - 1 ? 'Hier' : `${jour(d)[0].toUpperCase()}${jour(d).slice(1)} ${numero(d)}`

/* ── L'hôtel : des types avec un stock, jamais de chambre nommée ── */
const TYPES = [
  { id: 'sui', nom: 'Suite', pl: 'Suites', art: 'une suite', n: 2, prix: 160000, pers: 2 },
  { id: 'dbl', nom: 'Double', pl: 'Doubles', art: 'une double', n: 3, prix: 95000, pers: 2 },
  { id: 'dor', nom: 'Dortoir', pl: 'Dortoirs', art: 'un dortoir', n: 2, prix: 120000, pers: 6 },
  { id: 'cab', nom: 'Cabane', pl: 'Cabanes', art: 'une cabane', n: 2, prix: 140000, pers: 4 },
]
const T = Object.fromEntries(TYPES.map((t) => [t.id, t]))
const TOT = 9
/* Escuela 24 et Leo Funes sont partis sans tout payer : les retards des comptes */
/* [id, qui, type, arrivée, départ, pers., payé en %, canal, statut, photo, conversation] */
const RESAS = () => [
  ['nora', 'Nora Quispe', 'dbl', 16, 18, 2, 100, 'whatsapp', 'ok', 'women/65', 'nora'],
  ['esteban', 'Esteban Luna', 'cab', 15, 18, 3, 100, 'instagram', 'ok', 'men/52'],
  ['julien', 'Julien Morel', 'sui', 17, 19, 2, 100, 'site', 'ok', 'men/32'],
  ['ramon', 'Ramón Díaz', 'dbl', 17, 19, 2, 100, 'whatsapp', 'ok', 'men/76', 'ramon'],
  ['trek', 'Club Trekking', 'dor', 17, 19, 6, 100, 'whatsapp', 'ok', ''],
  ['bk1', 'Booking', 'dbl', 18, 20, 2, 0, 'booking', 'bloc', ''],
  ['nico', 'Nicolás Romero', 'dbl', 18, 19, 2, 100, 'whatsapp', 'ok', 'men/11'],
  ['torres', 'Familia Torres', 'cab', 18, 21, 4, 30, 'whatsapp', 'ok', 'women/44', 'torres'],
  ['paula', 'Paula Ferreyra', 'sui', 18, 20, 2, 50, 'instagram', 'ok', 'women/68'],
  ['andes', 'Grupo Andes', 'dor', 18, 20, 6, 100, 'instagram', 'ok', ''],
  ['vale', 'Valentina Ríos', 'sui', 19, 21, 2, 100, 'messenger', 'ok', 'women/12', 'vale'],
  ['ab1', 'Airbnb', 'dbl', 19, 22, 2, 0, 'airbnb', 'bloc', ''],
  ['ibarra', 'Familia Ibarra', 'cab', 19, 21, 4, 100, 'whatsapp', 'ok', 'men/64', 'ibarra'],
  ['carla', 'Carla Núñez', 'dbl', 20, 23, 2, 100, 'whatsapp', 'ok', 'women/33'],
  ['sofia', 'Sofía Herrera', 'dbl', 22, 24, 2, 0, 'whatsapp', 'att', 'women/26', 'sofia'],
  ['hugo', 'Hugo Paz', 'sui', 23, 27, 2, 50, 'site', 'ok', 'men/41'],
  ['mendez', 'Familia Méndez', 'cab', 23, 27, 4, 30, 'whatsapp', 'ok', 'women/57'],
  ['bk2', 'Booking', 'dbl', 24, 27, 2, 0, 'booking', 'bloc', ''],
  ['lautaro', 'Lautaro Gil', 'dor', 26, 29, 5, 100, 'instagram', 'ok', 'men/22'],
  ['agustin', 'Agustín Vega', 'cab', 27, 30, 4, 0, 'whatsapp', 'att', 'men/85', 'agustin'],
  ['graciela', 'Graciela Ponce', 'dbl', 28, 30, 2, 30, 'whatsapp', 'ok', 'women/79', 'graciela'],
  ['ana', 'Ana Molina', 'sui', 29, 33, 2, 50, 'whatsapp', 'ok', 'women/21'],
  ['ab2', 'Airbnb', 'dbl', 30, 33, 2, 0, 'airbnb', 'bloc', ''],
  ['soto', 'Familia Soto', 'cab', 30, 33, 4, 30, 'whatsapp', 'ok', 'men/36'],
  ['j1', 'Bruno Silva', 'sui', 33, 37, 2, 30, 'whatsapp', 'ok', 'men/18'], ['j2', 'Familia Acosta', 'cab', 34, 40, 4, 30, 'whatsapp', 'ok', 'women/52'], ['j3', 'Ola Nilsen', 'dbl', 35, 38, 2, 100, 'site', 'ok', 'women/71'], ['j4', 'Booking', 'dbl', 36, 41, 2, 0, 'booking', 'bloc', ''], ['j5', 'Coral de Salta', 'dor', 40, 43, 6, 30, 'instagram', 'ok', ''], ['j6', 'Pilar Vera', 'sui', 44, 48, 2, 30, 'whatsapp', 'ok', 'women/34'], ['j7', 'Familia Ortiz', 'cab', 47, 53, 4, 30, 'whatsapp', 'ok', 'men/73'],
  ['g1', 'Familia Bravo', 'cab', 57, 61, 4, 30, 'whatsapp', 'ok', 'men/40'], ['g2', 'Lena Vogt', 'dbl', 59, 64, 2, 100, 'site', 'ok', 'women/24'], ['g3', 'Booking', 'dbl', 64, 68, 2, 0, 'booking', 'bloc', ''], ['g4', 'Tango Sur', 'dor', 66, 70, 6, 30, 'instagram', 'ok', ''], ['g5', 'Camila Ferro', 'sui', 67, 71, 2, 30, 'whatsapp', 'ok', 'women/55'], ['g6', 'Familia Godoy', 'cab', 74, 79, 4, 30, 'whatsapp', 'ok', 'men/29'], ['g7', 'Owen Reed', 'dbl', 75, 78, 2, 100, 'site', 'ok', 'men/8'], ['g8', 'Airbnb', 'sui', 76, 80, 2, 0, 'airbnb', 'bloc', ''],
  ['g9', 'Escuela Norte', 'dor', 82, 86, 6, 30, 'whatsapp', 'ok', ''], ['g10', 'Julia Prado', 'dbl', 88, 93, 2, 30, 'whatsapp', 'ok', 'women/19'], ['g11', 'Familia Lagos', 'cab', 95, 99, 4, 30, 'whatsapp', 'ok', 'women/40'], ['g12', 'Iván Peralta', 'sui', 101, 105, 2, 30, 'instagram', 'ok', 'men/55'], ['g13', 'Booking', 'dbl', 108, 112, 2, 0, 'booking', 'bloc', ''],
  ['p1', 'Marcos Lima', 'dbl', 1, 4, 2, 100, 'whatsapp', 'ok', 'men/15'], ['p2', 'Clara Ruiz', 'sui', 2, 5, 2, 100, 'instagram', 'ok', 'women/90'],
  ['p3', 'Los Cóndores', 'dor', 4, 7, 6, 100, 'whatsapp', 'ok', ''], ['p4', 'Familia Rey', 'cab', 5, 8, 4, 100, 'whatsapp', 'ok', 'men/61'],
  ['p5', 'Emma Weber', 'dbl', 5, 8, 2, 100, 'site', 'ok', 'women/8'], ['p6', 'Pablo Sosa', 'dbl', 6, 9, 2, 100, 'whatsapp', 'ok', 'men/46'],
  ['p7', 'Inés y Tomás', 'sui', 7, 11, 2, 100, 'whatsapp', 'ok', 'women/3'], ['p8', 'Booking', 'dbl', 8, 12, 2, 0, 'booking', 'bloc', ''],
  ['p9', 'Escuela 24', 'dor', 10, 13, 6, 30, 'whatsapp', 'ok', ''], ['p10', 'Rocío Paz', 'dbl', 11, 14, 2, 100, 'messenger', 'ok', 'women/47'],
  ['p11', 'Familia Cruz', 'cab', 11, 14, 4, 100, 'whatsapp', 'ok', 'women/60'], ['p12', 'Leo Funes', 'sui', 12, 14, 2, 50, 'instagram', 'ok', 'men/5'],
  // deux groupes qui remplissent l'hôtel, pour que « Complet » ait des jours à montrer : le réveillon et le carnaval
  ['aguirre', 'Familia Aguirre', 'dor', 31, 33, 20, 100, 'whatsapp', 'ok', 'women/62'], ['duendes', 'Comparsa Los Duendes', 'dor', 68, 70, 22, 30, 'whatsapp', 'ok', ''],
].map(([id, name, type, a, b, pers, pct, ch, st, photo, conv]) => {
  const plus = { aguirre: ['dor', 'dor', 'dbl', 'dbl', 'sui', 'cab'], duendes: ['dor', 'dbl', 'dbl', 'dbl', 'sui', 'cab', 'cab'] }[id]
  const total = (plus || [type]).reduce((n, t) => n + T[t].prix, 0) * (b - a)
  // deux clients ont pris des options sur place, pas encore payées
  const sup = { torres: [['Dîner', 72000, 4]], paula: [['Départ tardif', 20000, 1]] }[id]
  return { id, name, type, a, b, pers, total: total + (sup || []).reduce((n, x) => n + x[1], 0), paid: total * pct / 100, chan: ch, st, photo, conv, sup, ...(plus ? { ch: plus } : {}) }
})

/* ── Les conversations : espagnol pour le voyageur, français pour l'hôtelière ── */
const CONVS = () => [
  { id: 'martina', name: 'Martina López', photo: 'women/63', chan: 'whatsapp', h: '9:38', nb: 1, cat: 'act', pour: 20, why: 'Dernière double', whyLong: 'C’est la dernière double sur ces dates : Tino ne la promet jamais sans vous.',
    msgs: [{ t: '¡Hola! ¿Tienen lugar el 20 y 21 de diciembre? Somos 2 😊', fr: 'Bonjour ! Vous avez de la place les 20 et 21 décembre ? On est 2.', h: '9:38' }],
    want: 'Double · 20 → 22 déc. · 2 pers.',
    drafts: [{ t: '¡Hola Martina! Sí, nos queda una habitación doble para el 20 y 21: $ 190.000 las dos noches, con desayuno. ¿Te la reservo?', fr: 'Bonjour Martina ! Oui, il nous reste une double pour le 20 et le 21 : 190 000 $ les deux nuits, petit-déjeuner compris. Je vous la réserve ?' },
      { t: '¡Hola Martina! Nos queda una sola doble para esas dos noches. Si querés, te la guardo 30 minutos mientras lo pensás.', fr: 'Bonjour Martina ! Il nous reste une seule double pour ces deux nuits. Si vous voulez, je vous la garde 30 minutes, le temps de réfléchir.' }] },
  { id: 'ramon', name: 'Ramón Díaz', photo: 'men/76', chan: 'whatsapp', h: '9:31', nb: 2, cat: 'act', why: 'Client sur place', whyLong: 'Il est chez vous en ce moment : c’est à vous de lui répondre.', resa: 'ramon',
    msgs: [{ t: 'Buen día! Todo hermoso 😍', fr: 'Bonjour ! Tout est magnifique.', h: '9:30' }, { t: 'Una cosita: no sale agua caliente en la ducha', fr: 'Petite chose : il n’y a pas d’eau chaude dans la douche.', h: '9:31' }],
    drafts: [{ t: '¡Buen día Ramón! Mil disculpas, ahora mismo voy a verlo.', fr: 'Bonjour Ramón ! Mille excuses, je viens voir tout de suite.' }] },
  { id: 'graciela', name: 'Graciela Ponce', photo: 'women/79', chan: 'whatsapp', h: '8:54', nb: 1, cat: 'act', why: 'Demande délicate', whyLong: 'Santé et remboursement : Tino vous laisse décider et prépare deux réponses.', resa: 'graciela',
    msgs: [{ t: 'Hola Inés, me operan la semana que viene y no voy a poder viajar el 28. ¿Me devuelven la seña?', fr: 'Bonjour Inés, je me fais opérer la semaine prochaine et je ne pourrai pas venir le 28. Vous me rendez l’acompte ?', h: '8:54' }],
    drafts: [{ t: 'Graciela, lo primero es tu salud. Si querés, te guardo la seña y elegís otra fecha cuando estés bien, sin costo.', fr: 'Graciela, votre santé d’abord. Si vous voulez, je garde l’acompte et vous choisissez une autre date quand vous irez mieux, sans frais.' },
      { t: 'Graciela, lo primero es tu salud. Te devolvemos la seña completa, quedate tranquila. ¡Que salga todo bien!', fr: 'Graciela, votre santé d’abord. On vous rend tout l’acompte, soyez tranquille. Que tout se passe bien !' }] },
  { id: 'nora', name: 'Nora Quispe', photo: 'women/65', chan: 'whatsapp', h: '9:12', nb: 1, cat: 'act', why: 'Objet oublié', whyLong: 'Elle est partie ce matin : il faut que quelqu’un aille voir dans la chambre.', resa: 'nora',
    msgs: [{ t: 'Hola Inés! Creo que me dejé el cargador en la habitación 🙈', fr: 'Bonjour Inés ! Je crois que j’ai laissé mon chargeur dans la chambre.', h: '9:12' }, { note: 'Je ne peux pas aller voir dans la chambre.' }],
    drafts: [{ t: '¡Hola Nora! Ya lo busco y te aviso. Si aparece, te lo mando a la terminal.', fr: 'Bonjour Nora ! Je le cherche et je vous dis. S’il est là, je vous l’envoie à la gare routière.' }], rep: ['¡Sos lo más! Gracias 🙏', 'Vous êtes au top ! Merci.'] },
  { id: 'ibarra', name: 'Familia Ibarra', photo: 'men/64', chan: 'whatsapp', h: '8:47', nb: 1, cat: 'act', why: 'Allergie grave', whyLong: 'Santé : Tino ne promet rien sans vous.', resa: 'ibarra',
    msgs: [{ t: 'Buen día, llegamos mañana. Mi hijo es alérgico a las nueces, ¿el desayuno es seguro?', fr: 'Bonjour, on arrive demain. Mon fils est allergique aux noix, le petit-déjeuner est sans danger ?', h: '8:47' }, { note: 'C’est une question de santé. Je ne réponds pas à votre place.' }],
    drafts: [{ t: '¡Buen día! Gracias por avisar. Le preparamos el desayuno aparte, sin nueces ni frutos secos.', fr: 'Bonjour ! Merci de prévenir. On lui prépare son petit-déjeuner à part, sans noix ni fruits secs.' }], rep: ['Qué tranquilidad, mil gracias', 'Quel soulagement, mille mercis.'] },
  { id: 'beatriz', name: 'Beatriz Salas', photo: 'women/48', chan: 'whatsapp', h: '8:41', nb: 1, cat: 'act', pour: 40, why: 'Demande une remise', whyLong: 'Vos prix, c’est vous : Tino ne fait jamais de remise seul.',
    msgs: [{ t: 'Hola! Si nos quedamos 5 noches en enero, ¿nos hacés precio?', fr: 'Bonjour ! Si on reste 5 nuits en janvier, vous nous faites un prix ?', h: '8:41' }, { note: 'Une remise, c’est vous qui décidez.' }],
    drafts: [{ t: '¡Hola Beatriz! Por 5 noches te hago un 10 % de descuento. ¿Qué fechas estás mirando?', fr: 'Bonjour Beatriz ! Pour 5 nuits, je vous fais 10 % de remise. Quelles dates regardez-vous ?' }, { t: '¡Hola Beatriz! El precio es el mismo, pero te regalo la salida tardía el último día 😊', fr: 'Bonjour Beatriz ! Le prix reste le même, mais je vous offre le départ tardif le dernier jour.' }], rep: ['¡Genial! Lo hablo con mi marido', 'Super ! J’en parle à mon mari.'] },
  { id: 'mateus', name: 'Mateus Rocha', photo: 'men/34', chan: 'instagram', h: '8:35', nb: 1, cat: 'act', why: 'Propose un partenariat', whyLong: 'Il veut une nuit offerte contre des photos : à vous de voir.',
    msgs: [{ t: 'Hola! Soy fotógrafo de viajes. ¿Les interesa una noche a cambio de fotos del hotel?', fr: 'Bonjour ! Je suis photographe de voyage. Une nuit contre des photos de l’hôtel, ça vous intéresse ?', h: '8:35' }],
    drafts: [{ t: '¡Hola Mateus! Me interesa. ¿Me mandás algunos trabajos tuyos?', fr: 'Bonjour Mateus ! Ça m’intéresse. Vous m’envoyez quelques-unes de vos photos ?' }], rep: ['¡Claro! Ahora te paso', 'Bien sûr ! Je vous envoie ça.'] },
  { id: 'tomas', name: 'Tomás Aguirre', photo: 'men/45', chan: 'whatsapp', h: '8:30', nb: 2, cat: 'act', pour: 75, why: 'Groupe de 14', whyLong: 'Il faudrait presque tout l’hôtel : Tino vous laisse décider.',
    msgs: [{ t: 'Buenas! Somos 14, un grupo de ciclistas', fr: 'Bonjour ! On est 14, un groupe de cyclistes.', h: '8:29' }, { t: '¿Entramos todos una noche en febrero?', fr: 'On tient tous une nuit en février ?', h: '8:30' }, { note: 'Il faudrait deux dortoirs et une double. À vous de voir.' }],
    drafts: [{ t: '¡Hola Tomás! Sí, entran en dos dormitorios y una doble. Hay lugar para las bicis. ¿Qué fecha?', fr: 'Bonjour Tomás ! Oui, vous tenez dans deux dortoirs et une double. Il y a de la place pour les vélos. Quelle date ?' }], rep: ['¡Buenísimo! Te confirmo hoy', 'Génial ! Je vous confirme aujourd’hui.'] },
  { id: 'lucia', name: 'Lucía Ferrer', photo: 'women/29', chan: 'whatsapp', h: '8:22', nb: 1, cat: 'act', pour: 100, why: 'Mariage en mars', whyLong: 'Elle veut réserver tout l’hôtel : c’est à vous d’en parler.',
    msgs: [{ t: 'Hola! Nos casamos en marzo 💍 ¿Se puede reservar todo el hotel?', fr: 'Bonjour ! On se marie en mars. On peut réserver tout l’hôtel ?', h: '8:22' }],
    drafts: [{ t: '¡Felicitaciones, Lucía! Sí, se puede. ¿Te llamo hoy y lo vemos juntas?', fr: 'Félicitations, Lucía ! Oui, c’est possible. Je vous appelle aujourd’hui et on regarde ensemble ?' }], rep: ['¡Sí! Después de las 17 😍', 'Oui ! Après 17 h.'] },
  { id: 'chloe', name: 'Chloé Martin', photo: 'women/10', chan: 'instagram', h: '8:18', nb: 1, cat: 'act', why: 'Anniversaire surprise', whyLong: 'Une attention spéciale : à vous de dire ce que vous pouvez faire.',
    msgs: [{ t: 'Hola! Es el cumple de mi novio, ¿pueden preparar una torta sorpresa?', fr: 'Bonjour ! C’est l’anniversaire de mon copain, vous pouvez préparer un gâteau surprise ?', h: '8:18' }],
    drafts: [{ t: '¡Hola Chloé! Claro que sí 🎂 ¿Qué día llegan y qué sabor le gusta?', fr: 'Bonjour Chloé ! Bien sûr. Vous arrivez quel jour, et quel parfum aime-t-il ?' }], rep: ['¡Chocolate! Gracias 🥰', 'Chocolat ! Merci.'] },
  { id: 'gaston', name: 'Gastón Ruiz', photo: 'men/67', chan: 'whatsapp', h: '8:12', nb: 1, cat: 'act', why: 'Facture à corriger', whyLong: 'Tino ne touche pas aux factures.',
    msgs: [{ t: 'Buen día, la factura salió a mi nombre y la necesito a nombre de la empresa', fr: 'Bonjour, la facture est à mon nom et il me la faut au nom de l’entreprise.', h: '8:12' }],
    drafts: [{ t: '¡Buen día Gastón! Pasame el nombre y el CUIT de la empresa y te la rehago hoy.', fr: 'Bonjour Gastón ! Envoyez-moi le nom et le numéro fiscal de l’entreprise, je la refais aujourd’hui.' }], rep: ['Perfecto, ahí te lo mando', 'Parfait, je vous envoie ça.'] },
  { id: 'elena', name: 'Elena Duarte', photo: 'women/72', chan: 'whatsapp', h: '7:58', nb: 1, cat: 'act', why: 'Accès en fauteuil', whyLong: 'Tino ne promet pas un accès qu’il n’a pas vu.',
    msgs: [{ t: 'Hola, mi mamá usa silla de ruedas. ¿Hay escalones para llegar a la habitación?', fr: 'Bonjour, ma mère est en fauteuil roulant. Il y a des marches pour aller à la chambre ?', h: '7:58' }],
    drafts: [{ t: '¡Hola Elena! La suite está en planta baja, sin escalones. Te mando fotos de la entrada y del baño.', fr: 'Bonjour Elena ! La suite est au rez-de-chaussée, sans marches. Je vous envoie des photos de l’entrée et de la salle de bains.' }], rep: ['Muchas gracias, qué amable ❤️', 'Merci beaucoup, c’est gentil.'] },
  { id: 'sol', name: 'Sol Medina', photo: 'women/37', chan: 'instagram', h: '8:01', nb: 1, cat: 'act', why: 'Avis à venir', whyLong: 'Elle hésite sur la note : un mot de vous change tout.',
    msgs: [{ t: 'Hola! Les voy a dejar una reseña, pero el wifi anduvo mal toda la estadía 😕', fr: 'Bonjour ! Je vais vous laisser un avis, mais le wifi a mal marché tout le séjour.', h: '8:01' }],
    drafts: [{ t: '¡Hola Sol! Tenés razón, perdón. Ya cambiamos el equipo. La próxima te invito el desayuno especial.', fr: 'Bonjour Sol ! Vous avez raison, pardon. On a changé l’appareil. La prochaine fois, je vous offre le petit-déjeuner spécial.' }], rep: ['¡Qué buena onda! Van 5 estrellas ⭐', 'Trop gentil ! Ce sera 5 étoiles.'] },
  { id: 'bruno', name: 'Bruno Castro', photo: 'men/81', chan: 'instagram', h: '7:52', nb: 1, cat: 'act', why: 'Veut travailler ici', whyLong: 'Une candidature : Tino ne recrute pas.',
    msgs: [{ t: 'Buenas! ¿Buscan gente para la temporada? Tengo experiencia en recepción', fr: 'Bonjour ! Vous cherchez du monde pour la saison ? J’ai de l’expérience en réception.', h: '7:52' }],
    drafts: [{ t: '¡Hola Bruno! Puede ser. Mandame tu CV y te llamo esta semana.', fr: 'Bonjour Bruno ! Peut-être. Envoyez-moi votre CV et je vous appelle cette semaine.' }], rep: ['¡Gracias! Te lo mando ahora', 'Merci ! Je vous l’envoie.'] },
  { id: 'emily', name: 'Emily Carter', photo: 'women/17', chan: 'instagram', h: '9:40', nb: 0, cat: 'tino', busy: true, msgs: [{ t: 'Hi! Is breakfast included? And can we arrive late, around 10 pm?', fr: 'Bonjour ! Le petit-déjeuner est compris ? Et peut-on arriver tard, vers 22 h ?', h: '9:40' }] },
  { id: 'sofia', name: 'Sofía Herrera', photo: 'women/26', chan: 'whatsapp', h: '9:30', nb: 0, cat: 'pay', resa: 'sofia',
    msgs: [{ t: 'Perfecto, la doble del 22 al 24 entonces', fr: 'Parfait, la double du 22 au 24 alors.', h: '9:28' }, { me: 1, by: 'Tino', t: '¡Genial, Sofía! Te dejo el link de la seña. Apenas se acredita, queda confirmada.', fr: 'Super, Sofía ! Voici le lien de l’acompte. Dès qu’il est reçu, c’est confirmé.', h: '9:30', pay: 57000 }] },
  { id: 'agustin', name: 'Agustín Vega', photo: 'men/85', chan: 'whatsapp', h: '9:24', nb: 0, cat: 'pay', resa: 'agustin',
    msgs: [{ me: 1, by: 'Tino', t: 'Acá va el link de la seña para la cabaña del 27 al 30 🙌', fr: 'Voici le lien de l’acompte pour la cabane du 27 au 30.', h: '9:21', pay: 126000 }, { t: 'Dale, busco la tarjeta y lo pago', fr: 'D’accord, je prends ma carte et je paie.', h: '9:24' }] },
  { id: 'torres', name: 'Familia Torres', photo: 'women/44', chan: 'whatsapp', h: '8:05', nb: 0, cat: 'tino', resa: 'torres',
    msgs: [{ t: 'Llegamos tipo 15 h, en auto desde Salta', fr: 'On arrive vers 15 h, en voiture depuis Salta.', h: '8:03' }, { me: 1, by: 'Tino', t: '¡Buenísimo! La cabaña está lista desde las 14 h. El estacionamiento es gratis.', fr: 'Super ! La cabane est prête dès 14 h. Le parking est gratuit.', h: '8:05' }] },
  { id: 'lucas', name: 'Lucas Benítez', photo: 'men/3', chan: 'instagram', h: '7:47', nb: 0, cat: 'tino',
    msgs: [{ t: 'Hola! Aceptan perros?', fr: 'Bonjour ! Vous acceptez les chiens ?', h: '7:46' }, { me: 1, by: 'Tino', t: '¡Hola Lucas! Sí, son bienvenidos 🐶 ¿Para qué fechas estás buscando?', fr: 'Bonjour Lucas ! Oui, ils sont les bienvenus. Pour quelles dates cherchez-vous ?', h: '7:47' }] },
  { id: 'vale', name: 'Valentina Ríos', photo: 'women/12', chan: 'messenger', h: 'Hier', nb: 0, cat: 'tino', resa: 'vale',
    msgs: [{ t: 'Listo, ya pagué 🙌', fr: 'C’est bon, j’ai payé.', h: '19:02' }, { sys: 'Paiement reçu, réservation confirmée' }, { me: 1, by: 'Tino', t: '¡Recibido, Valentina! Te esperamos el sábado desde las 14 h.', fr: 'Bien reçu, Valentina ! On vous attend samedi dès 14 h.', h: '19:03' }, { t: 'Gracias! Nos vemos el sábado', fr: 'Merci ! On se voit samedi.', h: '19:05' }] },
  { id: 'mama', name: 'Mamá', photo: 'women/85', chan: 'whatsapp', h: 'Hier', nb: 0, cat: 'perso', msgs: [{ t: '¿Vienen el domingo a almorzar? Hago empanadas 🥟', fr: 'Vous venez déjeuner dimanche ? Je fais des empanadas.', h: '20:14' }, { me: 1, by: 'Inés', t: '¡Sí ma! Llevamos el postre ❤️', fr: 'Oui maman ! On apporte le dessert.', h: '20:20' }] },
  { id: 'jose', name: 'Don José verduras', photo: '', chan: 'whatsapp', h: 'Hier', nb: 0, cat: 'perso', msgs: [{ t: 'Mañana le dejo el cajón a las 8', fr: 'Demain je vous dépose la caisse à 8 h.', h: '18:32' }] },
]
const EQUIPE = () => [
  { id: 'ines', name: 'Inés', role: 'Propriétaire', photo: 'women/32', acc: [1, 1, 1, 1, 1, 1], actif: 1 },
  { id: 'mateo', name: 'Mateo', role: 'Réception', photo: 'men/29', acc: [1, 1, 1, 1, 0, 0], actif: 1 },
  { id: 'rosa', name: 'Rosa', role: 'Ménage', photo: 'women/50', acc: [0, 0, 1, 0, 0, 0], actif: 0 },
]
const ACCES = [['chat', 'Répondre aux voyageurs'], ['calendar', 'Gérer les réservations'], ['arrivee', 'Arrivées et départs'], ['card', 'Voir les paiements'], ['bed', 'Chambres et prix'], ['sparkles', 'Régler Tino']]
const ROLES = { 'Réception': [1, 1, 1, 1, 0, 0], 'Ménage': [0, 0, 1, 0, 0, 0], 'Bras droit': [1, 1, 1, 1, 1, 1] }
const MODES = () => [['Infos pratiques', 'Horaires, parking, animaux', 1], ['Prix et disponibilités', 'Calendrier en direct', 1], ['Liens de paiement', 'Mercado Pago', 1], ['Relances', 'Ceux qui hésitent', 0],
  ['Suppléments', 'Dîner, excursion, départ tardif', 1], ['Changer les dates', 'Si la chambre est libre', 1], ['Demander un avis', 'Le lendemain du départ', 0],
  ['Dernière chambre', 'Pour ne jamais la vendre deux fois', -1], ['Remboursement', 'Annulation, acompte à rendre', -1], ['Réclamation', 'Client mécontent, facture à corriger', -1], ['Santé', 'Allergie, accès en fauteuil', -1], ['Urgence', 'Fuite, panne, danger', -1]]

