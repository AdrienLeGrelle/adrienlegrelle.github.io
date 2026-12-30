// Tino en 3D, en direct dans l'app. Même modèle que les vidéos (copie de video/roomz-kit/kit/robot), mais joué en temps réel :
// on lui donne une pose, il y va en douceur. On le fait tourner du doigt. Un seul canevas, qui passe d'un écran à l'autre.
import { makeStage, makeRobot, THREE } from '../../tino3d/kit/robot/modele.js'
import { P0 } from '../../tino3d/kit/robot/jeu.js'
import { A } from '../../tino3d/kit/robot/gestes.js'

const L = 880, H = 1040
const FIXE = new URLSearchParams(location.search).has('fixe')
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches || FIXE
let c, stage, bot, p, but, boucle = 0, avant = 0, t0 = performance.now()
let lacet = 0, vit = 0, tient = false, tourA = -1, geste = 'repos', depuis = 0, prochainClin = 1.5, clin = 0

// Les poses : ce qui change par rapport au repos. expr : 0 ouverts, 1 contents, 2 baissés, 3 surpris, 4 fermés
const POSES = {
  repos: {},
  salut: { expr: 1, hRoll: 6, R: A.waveLow },
  propose: { hYaw: 8, lean: 4, expr: 1, R: A.offer, L: { ...A.offer, el: 60 } },
  montre: { hPitch: 10, hYaw: -6, lean: 5, R: { ...A.offer, el: 48, az: 60 }, L: { ...A.offer, el: 48, az: 60 }, expr: 2 },
  lit: { hPitch: 9, hYaw: -5, lean: 3, expr: 1 }, // jamais de téléphone dans les mains
  apprend: { hPitch: -4, hRoll: 5, expr: 1, ballHalo: 1, ballGlow: 1 },
  content: { expr: 1, hy: 4, L: A.biceps, R: A.biceps },
  presente: { hYaw: -16, hPitch: 4, hRoll: -4, expr: 0, L: { ...A.offer, el: 64, az: 30 } }, // son petit écran est à gauche
  ecoute: { hRoll: 11, hYaw: 10, lean: 6, expr: 3, ballGlow: 1, ballHalo: .6 },
  pense: { hPitch: -12, hYaw: 16, hRoll: -5, lx: 8, ly: -8, R: { ...A.mouth, el: 100, r: .8 } },
  dort: { expr: 4, hPitch: 13, lean: 3 }, // en pause
  pret: { L: A.hips, R: A.hips, expr: 0, lean: -2 },
}
// Le robot ne bouge pas : c'est la caméra qui s'approche. [haut, bas, largeur minimale] dans une image de 880 × 1040
const CADRES = { corps: [84, 1030, 690], buste: [66, 700, 520], tete: [70, 560, 420], large: [60, 1030, 940] }
let posee = false, cadre = CADRES.corps, vue = null, place = null

// Propre à l'app retenue (Adrien, 29/12) : son nom sur le panneau du ventre, à la place du bouton, et une antenne qui s'éteint en pause. Le modèle partagé ne change pas.
let boule, eteint = 0, vise = 0
const VERTE = new THREE.Color(), GRISE = new THREE.Color('#5c6166')
function habiller() {
  let led; bot.root.traverse((o) => { if (o.material === bot.M.led) led = o; if (o.material === bot.M.mint && !boule) boule = o })
  const torse = led.parent, plaque = torse.children[torse.children.indexOf(led) - 1]; led.visible = plaque.visible = false
  const n = document.createElement('canvas'); n.width = 512; n.height = 224; const g = n.getContext('2d')
  g.font = '800 188px ui-rounded, -apple-system, system-ui, Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText('Tino', 256, 180, 500)
  const m = new THREE.CanvasTexture(n); m.anisotropy = 8
  // la même matière que le robot : l'encre prend sa lumière et tourne avec lui
  const nom = new THREE.Mesh(new THREE.PlaneGeometry(74, 74 * 224 / 512), new THREE.MeshStandardMaterial({ color: new THREE.Color('#14226b'), alphaMap: m, transparent: true, roughness: .45, polygonOffset: true, polygonOffsetFactor: -2 }))
  nom.position.set(0, 66, 46.2); torse.add(nom)
  boule.material = boule.material.clone(); VERTE.copy(boule.material.emissive)
}
const cible = (g) => {
  const q = P0(), k = POSES[g] || {}
  Object.assign(q, k, { L: { ...q.L, ...(k.L || {}) }, R: { ...q.R, ...(k.R || {}) }, fL: q.fL, fR: q.fR, esp: {} })
  q.gx = L / 2; q.gy = 967; q.s = 1.867
  return q
}
const vers = (a, b, k) => { for (const n in b) { const v = b[n]; if (typeof v === 'number') a[n] = n === 'expr' || n === 'phFlip' ? v : a[n] + (v - a[n]) * k; else if (v && typeof v === 'object' && a[n]) vers(a[n], v, k) } }

function init() {
  c = document.createElement('canvas'); c.width = L; c.height = H; c.className = 'c3d'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Tino en 3D. Glissez pour le faire tourner.')
  stage = makeStage(c); bot = makeRobot(stage); habiller(); p = cible('repos'); but = p
  stage.key.shadow.mapSize.set(1024, 1024); stage.ground.visible = false
  let x = 0, bouge = 0
  c.addEventListener('pointerdown', (e) => { tient = true; x = e.clientX; bouge = 0; vit = 0; tourA = -1; c.setPointerCapture(e.pointerId) })
  c.addEventListener('pointermove', (e) => { if (!tient) return; const d = e.clientX - x; x = e.clientX; bouge += Math.abs(d); lacet += d * .9; vit = d * .9 * 60 })
  const fin = () => { if (!tient) return; tient = false; if (bouge >= 5) return; jouer('salut', 1800); const n = place, k = n && n.dataset.tape; if (k) setTimeout(() => { if (n.isConnected && document.querySelector('[data-tape]') === n) ACT.go(k) }, 420) } // sur son onglet, le toucher ouvre sa journée
  c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', () => { tient = false })
}
/** L'image suit la taille de sa place à l'écran : toujours nette, jamais étirée. */
function mesurer() { if (!place) return; const w = place.clientWidth, h = place.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; const a = Math.round(w * d), b = Math.round(h * d); if (c.width !== a || c.height !== b) stage.renderer.setSize(a, b, false); place.ratio = w / h }
function viser(k) {
  const r = place.ratio || .8; let [y0, y1, lm] = cadre, h = y1 - y0; if (h * r < lm) { const n = lm / r; y0 -= (n - h) * .55; h = n }
  const v = [y0, h, r]; vue = vue && k < 1 ? [vue[0] + (v[0] - vue[0]) * k, vue[1] + (v[1] - vue[1]) * k, r] : v
  stage.camera.setViewOffset(L, H, L / 2 - vue[1] * r / 2, vue[0], vue[1] * r, vue[1])
}
addEventListener('resize', () => c && c.isConnected && mesurer())
let retour
function jouer(g, ms) { clearTimeout(retour); retour = 0; const de = geste; geste = g; depuis = performance.now(); but = cible(g); if (ms) retour = setTimeout(() => { const n = place && place.dataset.tino; jouer(n && n !== g ? n : de === g ? 'repos' : de) }, ms) }
function tour() { if (!calme) { tourA = 0 } }

function image(now) {
  boucle = 0
  if (!c || !c.isConnected) return
  const dt = Math.max(0, Math.min(.05, (now - avant) / 1000 || .016)) /* jamais négatif : sinon il se tord à l'arrivée */; avant = now
  const t = (now - t0) / 1000, g = (now - depuis) / 1000
  const bx = c.getBoundingClientRect(); if (posee && (bx.bottom < 0 || bx.top > innerHeight || bx.right <= 0 || bx.left >= innerWidth)) { boucle = requestAnimationFrame(image); return }
  // pendant que le doigt glisse, sur la barre ou d'un côté à l'autre, Tino tient la pose : tout va au geste
  if (posee && document.querySelector('.nav.tire,#app.glisse')) { boucle = requestAnimationFrame(image); return }
  posee = true; vers(p, but, 1 - Math.exp(-dt * 7.5)); viser(1 - Math.exp(-dt * 5))
  // il tourne : un tour complet, puis il revient de face ; le doigt passe avant tout
  if (tourA >= 0) { tourA += dt / 3.4; const u = Math.min(1, tourA), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; lacet = 360 * e; if (tourA >= 1) { tourA = -1; lacet = 0 } }
  else if (!tient) { lacet += vit * dt; vit *= Math.exp(-dt * 2.6); if (Math.abs(vit) < 40) { const f = Math.round(lacet / 360) * 360; lacet += (f - lacet) * (1 - Math.exp(-dt * 2.4)) } }
  const q = { ...p, L: { ...p.L }, R: { ...p.R }, fL: { ...p.fL }, fR: { ...p.fR } }
  q.yaw = lacet + (tourA < 0 && !tient ? Math.sin(t * .5) * 5 : 0)
  if (!calme) {
    const r = Math.sin(t * 3.9), r2 = Math.sin(t * 1.7 + 1)
    q.tall *= 1 + .011 * r; q.L.el += 1.5 * r; q.R.el += 1.5 * r; q.hRoll += 1.4 * r2; q.hYaw += 3 * Math.sin(t * .8); q.antZ += 3.5 * r2 + vit * .02; q.antX += 2 * r
    if (geste === 'salut' && g < 1.9) { q.R.wr += 0; q.R.el += 16 + 15 * Math.sin(g * 13); q.R.az += 7 * Math.sin(g * 13) }
    if (geste === 'content') q.jump = Math.max(0, Math.sin(Math.min(g, .9) * Math.PI / .45)) * 34 * (g < .9 ? 1 : 0)
    if (geste === 'lit' || geste === 'apprend') { q.hYaw += 3 * Math.sin(t * 2.6) }
    if (geste === 'presente') q.L.el += 5 * Math.sin(t * 2.2)
    if (geste === 'montre' || geste === 'propose') { q.L.el += 4 * Math.sin(t * 2.2); q.R.el += 4 * Math.sin(t * 2.2 + .4) }
  }
  prochainClin -= dt; if (prochainClin < 0) { clin = .16; prochainClin = 2 + Math.random() * 3.2 } if (clin > 0) { clin -= dt; if (p.expr === 0) q.blink = Math.sin(Math.max(0, clin) / .16 * Math.PI) }
  eteint += (vise - eteint) * (calme ? 1 : 1 - Math.exp(-dt * 6))
  bot.apply(q); boule.material.emissive.lerpColors(VERTE, GRISE, eteint); boule.material.emissiveIntensity = bot.M.mint.emissiveIntensity * (1 - .35 * eteint)
  stage.renderer.render(stage.scene, stage.camera)
  boucle = requestAnimationFrame(image)
}
/** Une photo de lui, posée dans une place où il n'est pas. */
function figer(n) { stage.renderer.render(stage.scene, stage.camera); const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.className = 'c3d fige'; f.getContext('2d').drawImage(c, 0, 0); n.querySelectorAll('.fige').forEach((x) => x.remove()); n.appendChild(f) }
/** L'autre côté n'a encore jamais été ouvert : on l'y photographie, une fois l'écran calme. */
function preparer() {
  const n = c && c.isConnected && document.querySelector('.duo-a>.cote[inert] [data-tino]'); if (!n || n.firstElementChild || document.querySelector('#app.glisse')) return
  const de = place, cd = cadre, v = vue, q = p, e = eteint; place = n; cadre = CADRES[n.dataset.cadre || 'corps']; eteint = n.dataset.eteint === undefined ? 0 : 1
  mesurer(); vue = null; viser(1); boule.material.emissive.lerpColors(VERTE, GRISE, eteint); bot.apply(cible(n.dataset.tino || 'repos')); figer(n)
  place = de; cadre = cd; eteint = e; p = q; mesurer(); vue = null; viser(1); if (v) vue = v; bot.apply(p); stage.renderer.render(stage.scene, stage.camera)
}
/** Après chaque dessin d'écran : s'il y a une place pour Tino, il s'y met. */
function placer(racine) {
  const n = racine.querySelector('.duo-a>.cote:not([inert]) [data-tino]') || racine.querySelector('[data-tino]')
  if (!n) { if (c && c.parentNode) c.remove(); return }
  if (!c) { try { init() } catch (e) { c = null; n.innerHTML = '<img src="../img/tino.png" alt="Tino">'; return } }
  // d'un côté à l'autre de Tino : celui qu'on quitte garde sa dernière image, pour qu'il ne manque jamais pendant qu'on glisse
  if (place && place !== n && place.isConnected && place.contains(c)) figer(place)
  n.querySelectorAll('.fige').forEach((x) => x.remove())
  const neuf = c.dataset.cle !== n.dataset.cle; c.dataset.cle = n.dataset.cle || ''
  c.style.animation = neuf ? '' : 'none' // déjà là : l'écran se redessine, lui ne réapparaît pas
  vise = n.dataset.eteint === undefined ? 0 : 1; if (neuf) eteint = vise
  cadre = CADRES[n.dataset.cadre || 'corps']; n.appendChild(c); place = n; mesurer(); if (n.dataset.net !== undefined || calme) vue = null
  if (neuf || geste !== n.dataset.tino) { if (!retour || neuf) jouer(n.dataset.tino || 'repos') }
  if (neuf && n.dataset.tour !== undefined) tour()
  setTimeout(preparer, 700)
  posee = false; if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(image) }
}
/** Tino se prépare dès que l'app est calme : son onglet s'ouvre sans à-coup, même en glissant. */
if (!FIXE) setTimeout(() => { if (c) return; try { init(); mesurer(); bot.apply(p); stage.renderer.render(stage.scene, stage.camera) } catch (e) { c = null } }, 900)
window.TINO = { placer, mesurer, jouer, tour, get etat() { return { geste, lacet, image: !!boucle } } }
dispatchEvent(new Event('tino-pret'))
