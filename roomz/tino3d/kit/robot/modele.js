// Le robot en volume : scène, matériaux, modèle, squelette, accessoires.
// Unités : celles du dessin 2D d'origine (le robot fait ~440 de haut avec l'antenne), y vers le haut, il regarde vers +z.
// « L » = le côté gauche de l'écran (x négatif), « R » = le côté droit.
import * as THREE from '../../../lib/three/build/three.module.min.js';
import { RoundedBoxGeometry } from '../../../lib/three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from '../../../lib/three/addons/environments/RoomEnvironment.js';

export { THREE };
import { makeSport } from './sport.js';
import { makeOrchestre } from './orchestre.js';
export { placerCamera, cssCamera, ANGLES } from './camera.js'; // la caméra du kit (03/12/2026)
export let W = 1080, H = 1920; // le format de l'image : pris sur le canevas (1080×1920 pour un reel, 1920×1080 pour YouTube)
const D2R = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const MINT = '#7DF0B0';

/* ---------- la scène : une caméra à longue focale, 1 unité = 1 pixel dans le plan z = 0 ---------- */
export function makeStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  W = canvas.width; H = canvas.height;
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;

  const FOV = 24, dist = H / 2 / Math.tan((FOV / 2) * D2R);
  const camera = new THREE.PerspectiveCamera(FOV, W / H, 200, dist * 2.5);
  camera.position.set(0, 0, dist);
  camera.lookAt(0, 0, 0);

  // la lumière suit le robot : une clé chaude en haut à gauche, un contre-jour froid, le bleu du décor qui remonte
  const rigL = new THREE.Group();
  scene.add(rigL);
  const key = new THREE.DirectionalLight(0xfff3e2, 2.45);
  key.position.set(-420, 900, 760);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 7;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 1.2;
  Object.assign(key.shadow.camera, { left: -620, right: 620, top: 900, bottom: -260, near: 100, far: 2600 });
  rigL.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x9fd2ff, 2.7);
  rim.position.set(520, 520, -700);
  rigL.add(rim, rim.target);
  const rim2 = new THREE.DirectionalLight(0xb9c8ff, 1.6);
  rim2.position.set(-560, 420, -640);
  rigL.add(rim2, rim2.target);
  const hemi = new THREE.HemisphereLight(0xe9efff, 0x16308f, 0.62);
  scene.add(hemi);

  // le sol ne se voit pas : il ne garde que l'ombre
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1500), new THREE.ShadowMaterial({ color: 0x040a2e, opacity: 0.34 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  rigL.add(ground);
  const blobTex = canvasTex(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(4,10,46,0.55)'); gr.addColorStop(0.55, 'rgba(4,10,46,0.22)'); gr.addColorStop(1, 'rgba(4,10,46,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.6;
  rigL.add(blob);
  const blob2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false }));
  blob2.position.set(0, 2, -30); rigL.add(blob2);

  return { renderer, scene, camera, rigL, ground, blob, blob2, dist, key, rim, rim2 };
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData = { redraw(fn) { g.clearRect(0, 0, w, h); fn(g, w, h); t.needsUpdate = true; } };
  return t;
}

/* ---------- briques ---------- */
const col = (h) => new THREE.Color(h);
function mk(geo, mat, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}
const rbox = (w, h, d, r, mat, parent, x, y, z) => mk(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01)), mat, parent, x, y, z);
/** Plaque à coins ronds (dans le plan xy), d'épaisseur d, bord adouci. */
function plate(w, h, r, d, mat, parent, x, y, z) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2; r = Math.min(r, a, b);
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: Math.min(2, d / 2), bevelSize: Math.min(2, d / 2), bevelSegments: 3, curveSegments: 14 });
  geo.translate(0, 0, -d / 2);
  return mk(geo, mat, parent, x, y, z);
}
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }

/** Deux os de longueurs L1, L2 de S vers T ; le coude (ou le genou) pointe vers `pole`. */
const _d = V(), _p = V(), _n = V();
function solve2(S, T, L1, L2, pole, out) {
  _d.subVectors(T, S); let dist = _d.length() || 1e-6; _d.multiplyScalar(1 / dist);
  const max = (L1 + L2) * 0.999, min = Math.abs(L1 - L2) + 0.5; dist = Math.min(max, Math.max(min, dist));
  const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)); if (_p.lengthSq() < 1e-6) _p.set(0, 0, 1); _p.normalize();
  out.mid.copy(S).addScaledVector(_d, a).addScaledVector(_p, h);
  out.end.copy(S).addScaledVector(_d, dist);
  out.n.crossVectors(_d, _p).normalize(); // la normale du plan de pliage
  return out;
}
/** Oriente un os : son axe y va de `to` vers `from`, son axe x est la normale du plan de pliage. */
const _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4();
function bone(obj, from, to, n) {
  _y.subVectors(from, to).normalize(); _z.crossVectors(n, _y).normalize(); _x.crossVectors(_y, _z).normalize();
  _m.makeBasis(_x, _y, _z); obj.quaternion.setFromRotationMatrix(_m); obj.position.copy(from);
}

/* ====================================================================== */
export function makeRobot(stage) {
  const { scene } = stage;
  const M = {
    blanc: new THREE.MeshPhysicalMaterial({ color: col('#F2F4FA'), roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.16 }),
    gris: new THREE.MeshStandardMaterial({ color: col('#93A0CB'), roughness: 0.5 }),
    grisF: new THREE.MeshPhysicalMaterial({ color: col('#6C8FF6'), roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    argent: new THREE.MeshStandardMaterial({ color: col('#E6EAF5'), roughness: 0.25, metalness: 0.75 }),
    verre: new THREE.MeshBasicMaterial({ color: col('#0A1740') }), // un écran : il ne prend pas les reflets, le visage reste lisible
    mint: new THREE.MeshStandardMaterial({ color: col('#0c2a1c'), emissive: col(MINT), emissiveIntensity: 1.15, roughness: 0.4 }),
    led: new THREE.MeshStandardMaterial({ color: col('#9aa6c9'), emissive: col('#16a34a'), emissiveIntensity: 0, roughness: 0.4 }),
    nuit: new THREE.MeshStandardMaterial({ color: col('#1B2F80'), roughness: 0.5 }),
    bleu: new THREE.MeshStandardMaterial({ color: col('#3F74F2'), roughness: 0.45 }),
    encre: new THREE.MeshStandardMaterial({ color: col('#0A1740'), roughness: 0.45 }),
    or: new THREE.MeshStandardMaterial({ color: col('#FFC24A'), roughness: 0.3, metalness: 0.2, emissive: col('#5a3a00'), emissiveIntensity: 0.5 }),
    clair: new THREE.MeshStandardMaterial({ color: col('#DCE4F7'), roughness: 0.5 }),
  };
  const WHITE = col('#F2F4FA'), GREEN = col('#8FF5BD');

  const root = grp(scene);
  const L1 = 54, L2 = 50, T1 = 35, T2 = 35, HIP = 113;

  /* --- bassin, buste --- */
  const hips = grp(root, 0, HIP, 0);
  rbox(100, 38, 68, 15, M.blanc, hips, 0, 0, 0);
  rbox(86, 14, 60, 6, M.gris, hips, 0, -16, 0);
  const chest = grp(hips, 0, 18, 0);
  const torso = grp(chest);
  rbox(130, 120, 82, 28, M.blanc, torso, 0, 60, 0);
  plate(90, 86, 20, 7, M.gris, torso, 0, 64, 40);
  plate(32, 22, 8, 5, M.clair, torso, 0, 76, 45);
  const led = mk(new THREE.CylinderGeometry(5.5, 5.5, 3, 24), M.led, torso, 0, 76, 48.6); led.rotation.x = Math.PI / 2;
  rbox(82, 88, 28, 12, M.gris, torso, 0, 62, -50);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(126, 54), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 0, 2, 32, 0, 60); gr.addColorStop(0, 'rgba(10,20,70,0.4)'); gr.addColorStop(0.5, 'rgba(10,20,70,0.16)'); gr.addColorStop(1, 'rgba(10,20,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, toneMapped: false }));
  ao.position.set(0, 94, 45.6); torso.add(ao);
  mk(new THREE.CylinderGeometry(24, 26, 14, 32), M.gris, chest, 0, 122, 0);

  /* --- tête : la même que le dessin, en volume --- */
  const head = grp(chest, 0, 128, 0);
  const skull = grp(head);
  rbox(180, 150, 144, 48, M.blanc, skull, 0, 77, 0);
  plate(140, 94, 36, 8, M.verre, skull, 0, 81, 71);
  const faceTex = canvasTex(280, 188, () => {});
  const face = new THREE.Mesh(new THREE.PlaneGeometry(140, 94), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, toneMapped: false, depthWrite: false }));
  face.position.set(0, 81, 77.4); skull.add(face);
  // la lueur du téléphone sur le visage (reel LEGACY v2, 03/12/2026) : l'écran noir ne prend pas la lumière ; un reflet bleuté,
  // fort en bas (là où est le téléphone), qui s'efface vers le haut ; réglé par p.phLum, seulement quand il tient le téléphone
  const lueurV = new THREE.Mesh(new THREE.PlaneGeometry(150, 104), new THREE.MeshBasicMaterial({ map: canvasTex(16, 128, (g) => {
    const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, 'rgba(205,228,255,0.95)'); gr.addColorStop(0.45, 'rgba(170,205,255,0.4)'); gr.addColorStop(1, 'rgba(150,190,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 128); }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  lueurV.position.set(0, 79, 77.9); lueurV.visible = false; skull.add(lueurV);
  for (const s of [-1, 1]) {
    const e = mk(new THREE.CylinderGeometry(27, 27, 16, 36), M.gris, skull, s * 93, 78, 0); e.rotation.z = Math.PI / 2;
    const e2 = mk(new THREE.CylinderGeometry(17, 17, 5, 30), M.clair, skull, s * 101.5, 78, 0); e2.rotation.z = Math.PI / 2;
  }
  const ant = grp(skull, 0, 150, 0);
  mk(new THREE.CylinderGeometry(3.4, 4.2, 30, 16), M.blanc, ant, 0, 14, 0);
  const ball = mk(new THREE.SphereGeometry(12.5, 28, 20), M.mint, ant, 0, 37, 0);
  // le halo de la boule : il grandit d'un cran à chaque ligne apprise (numéro « il étudie », p.ballHalo) ; caché à 0
  const haloB = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(125,240,176,1)'); gr.addColorStop(0.3, 'rgba(125,240,176,0.55)'); gr.addColorStop(0.65, 'rgba(125,240,176,0.16)'); gr.addColorStop(1, 'rgba(125,240,176,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, toneMapped: false }));
  haloB.position.set(0, 37, 0); haloB.visible = false; ant.add(haloB);

  /* --- bras --- */
  const arm = (s) => {
    const a = { s, S: V(s * 84, 98, 0), out: { mid: V(), end: V(), n: V() } };
    a.epaule = mk(new THREE.SphereGeometry(23, 28, 20), M.gris, chest, s * 73, 98, 0);
    a.up = grp(chest); rbox(34, L1 + 12, 36, 15, M.blanc, a.up, 0, -L1 / 2, 0);
    a.elbow = mk(new THREE.SphereGeometry(19.5, 24, 18), M.gris, chest);
    a.fore = grp(chest); rbox(36, L2 + 4, 38, 15, M.blanc, a.fore, 0, -L2 / 2 + 2, 0);
    a.hand = grp(chest); a.wrist = grp(a.hand);
    rbox(32, 20, 28, 8, M.grisF, a.wrist, 0, -9, 0);
    a.jaws = [rbox(11, 24, 26, 4.5, M.grisF, a.wrist, -11, -27, 0), rbox(11, 24, 26, 4.5, M.grisF, a.wrist, 11, -27, 0)]; // les deux mors de la pince (ils se serrent sur le crayon : q.serre)
    a.grip = grp(a.wrist, 0, -26, 0); // le creux de la pince
    return a;
  };
  const arms = { L: arm(-1), R: arm(1) };

  /* --- jambes --- */
  const leg = (s) => {
    const l = { s, out: { mid: V(), end: V(), n: V() } };
    l.thigh = grp(root); rbox(40, T1 + 10, 44, 15, M.blanc, l.thigh, 0, -T1 / 2, 0);
    l.knee = mk(new THREE.SphereGeometry(17, 24, 18), M.gris, root);
    l.shin = grp(root); rbox(38, T2 + 10, 42, 15, M.blanc, l.shin, 0, -T2 / 2, 0);
    plate(30, 18, 7, 6, M.gris, l.shin, 0, -12, 21);
    l.foot = grp(root);
    rbox(76, 38, 104, 18, M.blanc, l.foot, 0, 23, 12);
    rbox(79, 11, 107, 5, M.grisF, l.foot, 0, 5.5, 12);
    return l;
  };
  const legs = { L: leg(-1), R: leg(1) };

  /* --- accessoires --- */
  // le téléphone : écran clair avec deux propositions en pointillé ; dos foncé façon titane, bloc photo à trois objectifs
  // (remarques d'Adrien, 24/11 : « blanc sur blanc, on ne le voit pas », puis « juste un fond noir avec 3 caméras »)
  const phone = grp(chest); phone.scale.setScalar(0);
  const titane = new THREE.MeshPhysicalMaterial({ color: col('#1c1e23'), roughness: 0.3, metalness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  rbox(48, 80, 7, 6, titane, phone, 0, 0, 0);
  // le dos (vu de face quand il lit : le téléphone est retourné, donc +x local apparaît à gauche)
  const dosTex = canvasTex(176, 300, (g) => {
    g.fillStyle = '#17191d'; g.beginPath(); g.roundRect(0, 0, 176, 300, 26); g.fill(); // un dos noir, sans logo (24/11)
  });
  const dos = new THREE.Mesh(new THREE.PlaneGeometry(44, 76), new THREE.MeshStandardMaterial({ map: dosTex, roughness: 0.55 }));
  dos.position.z = -3.65; dos.rotation.y = Math.PI; phone.add(dos);
  const verreNoir = new THREE.MeshPhysicalMaterial({ color: col('#0b0d12'), roughness: 0.1, clearcoat: 1 }), bague = new THREE.MeshStandardMaterial({ color: col('#8a909b'), metalness: 0.7, roughness: 0.3 });
  rbox(21, 21, 2.6, 5, new THREE.MeshPhysicalMaterial({ color: col('#30333a'), roughness: 0.25, metalness: 0.4, clearcoat: 0.8 }), phone, 11, 26, -4.6);
  for (const [x, y] of [[15.5, 30.5], [15.5, 21.5], [6.5, 26]]) {
    mk(new THREE.CylinderGeometry(4.3, 4.3, 2.6, 22), bague, phone, x, y, -6.2).rotation.x = Math.PI / 2;
    mk(new THREE.CylinderGeometry(3.2, 3.2, 2.8, 22), verreNoir, phone, x, y, -6.4).rotation.x = Math.PI / 2;
  }
  mk(new THREE.CylinderGeometry(1.6, 1.6, 1.2, 12), new THREE.MeshStandardMaterial({ color: col('#fff7e0'), emissive: col('#fff1c4'), emissiveIntensity: 0.3 }), phone, 6.5, 32, -5.9).rotation.x = Math.PI / 2;
  const scrTex = canvasTex(176, 304, (g) => {
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, 176, 304, 20); g.fill();
    g.strokeStyle = '#1d4ed8'; g.lineWidth = 7; g.setLineDash([16, 11]);
    g.beginPath(); g.roundRect(26, 96, 124, 50, 22); g.stroke(); g.beginPath(); g.roundRect(44, 170, 106, 50, 22); g.stroke();
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(42, 73), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
  scr.position.z = 3.7; phone.add(scr);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(120, 150), new THREE.MeshBasicMaterial({ map: canvasTex(128, 160, (g) => {
    const gr = g.createRadialGradient(64, 80, 0, 64, 80, 64); gr.addColorStop(0, 'rgba(143,245,189,0.55)'); gr.addColorStop(1, 'rgba(143,245,189,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 160);
  }), transparent: true, depthWrite: false, toneMapped: false }));
  glow.position.z = 5; phone.add(glow);
  // l'écran allumé éclaire son visage (p.phLum, v2 du reel LEGACY, 03/12/2026) : une lumière froide posée devant l'écran, et un
  // faisceau très léger, un cône qui s'ouvre de l'écran vers son visage
  const lumPh = new THREE.PointLight(0xdcecff, 0, 320, 0); lumPh.position.set(0, 0, 30); phone.add(lumPh);
  const faisceau = new THREE.Mesh(new THREE.ConeGeometry(70, 150, 32, 1, true), new THREE.MeshBasicMaterial({ map: canvasTex(16, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(220,236,255,0.9)'); gr.addColorStop(1, 'rgba(220,236,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 128);
  }), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
  faisceau.rotation.x = -Math.PI / 2; faisceau.position.z = 78; faisceau.visible = false; phone.add(faisceau);

  // ce qu'il porte quand il prend les commandes (mode automatique). Les gestes (attraper, poser, ôter) ne changent pas.
  // 'visiere' : la visière verte translucide des journalistes et télégraphistes d'époque (remarque d'Adrien, 24/11/2026)
  // 'kepi'    : l'ancienne casquette bleue à boutons dorés du reel V3 OPUS
  const CHAPEAU = 'visiere';
  const cap = grp(root); cap.visible = false;
  const capIn = grp(cap);
  if (CHAPEAU === 'kepi') {
    mk(new THREE.CylinderGeometry(80, 89, 44, 48), M.nuit, capIn, 0, 36, 0);
    mk(new THREE.CylinderGeometry(80, 80, 2, 48), M.nuit, capIn, 0, 59, 0);
    mk(new THREE.TorusGeometry(80, 2.4, 8, 56), M.clair, capIn, 0, 58, 0).rotation.x = Math.PI / 2;
    mk(new THREE.SphereGeometry(10, 18, 12), M.or, capIn, 0, 60, 0).scale.y = 0.45;
    mk(new THREE.CylinderGeometry(92, 92, 17, 48), M.bleu, capIn, 0, 8.5, 0);
    const brim = mk(new THREE.CylinderGeometry(74, 74, 5, 36, 1, false, -1.08, 2.16), M.encre, capIn, 0, 3, 50); brim.rotation.x = 0.22; brim.scale.z = 0.9;
    mk(new THREE.SphereGeometry(11, 20, 14), M.or, capIn, 0, 34, 87).scale.z = 0.45;
  } else {
    // le bandeau, qui fait le tour de la tête, et la visière verte qui descend en biais devant le front
    const bande = new THREE.MeshStandardMaterial({ color: col('#14532d'), roughness: 0.55 });
    const verre = new THREE.MeshPhysicalMaterial({ color: col('#2fd07a'), roughness: 0.25, clearcoat: 0.6, transparent: true, opacity: 0.62,
      side: THREE.DoubleSide, depthWrite: false, emissive: col('#0d4a26'), emissiveIntensity: 0.35 });
    // le bandeau tient sur le front (sous l'arrondi du haut de la tête) ; la visière part de son bas, vers l'avant et vers le bas
    const R0 = 93, R1 = 128, HV = 30, YB = -1, A0 = -0.9, AL = 1.8; // arc resserré (±52°) : les côtés ne descendent plus sur les oreilles (24/11 « elle mange sur sa tête ») // rayons au bandeau et au bord, hauteur, hauteur du bandeau, arc
    mk(new THREE.CylinderGeometry(R0, R0, 16, 56, 1, true), bande, capIn, 0, YB, 0).material.side = THREE.DoubleSide;
    mk(new THREE.TorusGeometry(R0, 2.2, 8, 64), bande, capIn, 0, YB + 8, 0).rotation.x = Math.PI / 2;
    const Y0 = YB - 6; // la visière part du bas du bandeau
    const vis = mk(new THREE.CylinderGeometry(R0, R1, HV, 48, 1, true, A0, AL), verre, capIn, 0, Y0 - HV / 2, 0);
    vis.castShadow = false; vis.renderOrder = 2;
    // le liseré du bord, plus foncé, qui dessine la visière
    const bord = []; for (let i = 0; i <= 40; i++) { const a = A0 + (AL * i) / 40; bord.push(V(R1 * Math.sin(a), Y0 - HV, R1 * Math.cos(a))); }
    mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bord), 64, 2.6, 8), bande, capIn);
    // portée un peu de côté (remarque d'Adrien, 24/11) ; penchée de 5° seulement et remontée de 8 : à 8°, le côté droit rentrait dans la tête (remarque du 24/11, « ça casse à droite »)
    capIn.rotation.set(0, 16 * D2R, -5 * D2R); capIn.position.y = 8;
  }

  // la fiole de potion, tenue dans la pince droite (remarque d'Adrien, 24/11 : boire la potion, trembler, puis la force qui éclate)
  const fiole = grp(arms.R.grip, 0, -2, 10); fiole.visible = false; fiole.scale.setScalar(1.6); // assez grosse pour se lire en petit
  const fioleIn = grp(fiole);
  const verreF = new THREE.MeshPhysicalMaterial({ color: col('#dff7ea'), roughness: 0.08, transparent: true, opacity: 0.35, depthWrite: false, clearcoat: 1 });
  const liquide = new THREE.MeshStandardMaterial({ color: col('#1f9d55'), emissive: col(MINT), emissiveIntensity: 0.9, roughness: 0.3 });
  mk(new THREE.SphereGeometry(17, 28, 20), verreF, fioleIn, 0, 0, 0).castShadow = false;
  const liq = mk(new THREE.SphereGeometry(14.5, 24, 18), liquide, fioleIn, 0, 0, 0);
  mk(new THREE.CylinderGeometry(6, 7, 16, 18), verreF, fioleIn, 0, 20, 0).castShadow = false;
  mk(new THREE.CylinderGeometry(6.6, 6, 7, 18), new THREE.MeshStandardMaterial({ color: col('#8a5a2b'), roughness: 0.8 }), fioleIn, 0, 30, 0);

  // la cigarette, au coin de la « bouche » (sous l'écran), qui pointe vers l'avant et sur le côté, avec sa braise et un filet de fumée
  const cig = grp(skull, 16, 20, 74); cig.visible = false;
  cig.rotation.set(0.55, 0, -1.15); cig.updateMatrix();
  const papier = new THREE.MeshStandardMaterial({ color: col('#f4f2ea'), roughness: 0.6 });
  mk(new THREE.CylinderGeometry(3.4, 3.4, 14, 16), new THREE.MeshStandardMaterial({ color: col('#d99a4e'), roughness: 0.6 }), cig, 0, 7, 0);
  mk(new THREE.CylinderGeometry(3.4, 3.4, 34, 16), papier, cig, 0, 31, 0);
  mk(new THREE.CylinderGeometry(3.5, 3.4, 4, 16), new THREE.MeshStandardMaterial({ color: col('#3a1a0a'), emissive: col('#ff5a1f'), emissiveIntensity: 2.2 }), cig, 0, 50, 0);
  mk(new THREE.CylinderGeometry(3.1, 3.5, 3, 16), new THREE.MeshStandardMaterial({ color: col('#9a9a9a'), roughness: 0.9 }), cig, 0, 53.5, 0);
  const bout = V(0, 55, 0).applyMatrix4(cig.matrix);
  const fumeeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false });
  const fumee = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0], [5, 16], [-4, 32], [4, 48], [-2, 64], [3, 78]].map(([x, y]) => V(bout.x + x, bout.y + y, bout.z))), 60, 2.4, 6), fumeeMat);
  fumee.castShadow = false; fumee.visible = false; skull.add(fumee);
  // la même, tenue dans la pince gauche (pour la révérence : remarque d'Adrien, 24/11), en travers de la pince
  const cigMain = cig.clone(); cigMain.visible = false; arms.L.grip.add(cigMain);
  cigMain.position.set(0, -6, 0); cigMain.rotation.set(0, 0, Math.PI / 2);

  // le sifflet et son cordon
  const whistle = grp(root); whistle.visible = false;
  const wIn = grp(whistle);
  mk(new THREE.CylinderGeometry(22, 22, 26, 30), M.or, wIn, 10, -3, 0).rotation.x = Math.PI / 2;
  rbox(40, 26, 26, 6, M.or, wIn, -17, 6, 0);
  rbox(15, 6, 17, 2, M.encre, wIn, -2, 19, 0);
  mk(new THREE.TorusGeometry(6.5, 2.4, 8, 18), M.or, wIn, 35, -3, 0);
  const unit = new THREE.CylinderGeometry(1, 1, 1, 10);
  const cordA = mk(unit, M.nuit, root), cordB = mk(unit, M.nuit, root); cordA.visible = cordB.visible = false;
  const tweets = [-1, 0, 1].map((k) => { const t = mk(new THREE.CapsuleGeometry(4.5, 26, 4, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false }), wIn, 60, k * 26, 0); t.rotation.z = Math.PI / 2 - k * 0.5; t.castShadow = false; return t; });

  // le câble et sa prise (dans le repère de l'écran)
  const cable = new THREE.Mesh(new THREE.BufferGeometry(), M.encre.clone()); cable.castShadow = false; cable.visible = false; cable.material.transparent = true; scene.add(cable);
  const plugD = M.blanc.clone(), plugL = M.grisF.clone(); plugD.transparent = plugL.transparent = true;
  const plug = grp(scene); plug.visible = false;
  rbox(54, 44, 30, 10, plugD, plug, 0, 13, 0);
  rbox(9, 22, 6, 2.5, plugL, plug, -11, -18, 0); rbox(9, 22, 6, 2.5, plugL, plug, 11, -18, 0);

  // les deux propositions posées sur ses mains, la pastille « il écrit », la coche
  const bubTex = canvasTex(192, 112, (g) => {
    g.fillStyle = '#eef3ff'; g.beginPath(); g.roundRect(6, 6, 180, 100, 42); g.fill();
    g.strokeStyle = '#1d4ed8'; g.lineWidth = 9; g.setLineDash([20, 13]); g.beginPath(); g.roundRect(6, 6, 180, 100, 42); g.stroke();
    g.setLineDash([]); g.fillStyle = '#1d4ed8'; g.beginPath(); g.roundRect(34, 34, 108, 13, 6); g.fill(); g.beginPath(); g.roundRect(34, 62, 72, 13, 6); g.fill();
  });
  const flat = (w, h, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.scale.setScalar(0); scene.add(m); return m; };
  const pbub = { L: flat(100, 58, bubTex), R: flat(100, 58, bubTex) };
  const pill = flat(84, 44, canvasTex(168, 88, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(2, 2, 164, 84, 42); g.fill(); }));
  const dots = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.CircleGeometry(7.5, 20), new THREE.MeshBasicMaterial({ color: 0x16a34a, toneMapped: false })); pill.add(d); return d; });
  const badge = flat(66, 66, canvasTex(132, 132, (g) => {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(66, 66, 64, 0, 7); g.fill(); g.fillStyle = '#16a34a'; g.beginPath(); g.arc(66, 66, 54, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(40, 68); g.lineTo(59, 87); g.lineTo(94, 46); g.stroke();
  }));

  // la potion : anneau, rayons, éclairs, derrière lui
  const fx = grp(root, 0, 230, -110);
  const fxMat = new THREE.MeshBasicMaterial({ color: col(MINT), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(112, 124, 64), fxMat.clone()); fx.add(ring);
  const rays = grp(fx);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(12, i % 2 ? 60 : 105), fxMat); r.position.y = i % 2 ? 180 : 185; const h = grp(rays); h.rotation.z = (i * Math.PI) / 6; h.add(r); }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(125,240,176,0.75)'); gr.addColorStop(0.5, 'rgba(125,240,176,0.28)'); gr.addColorStop(1, 'rgba(125,240,176,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
  halo.position.z = -20; fx.add(halo);
  const boltMat = new THREE.MeshBasicMaterial({ color: col('#FFD27A'), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const bolts = grp(fx);
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); [[0, 0], [44, 14], [30, -16], [64, -8], [2, -70], [18, -26], [-14, -36]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const b = new THREE.Mesh(new THREE.ShapeGeometry(sh), boltMat); b.position.set(s * 178, 96, 0); b.scale.x = -s; bolts.add(b);
  }

  const swirl = grp(root, 0, 150, 0);
  const swMat = new THREE.MeshBasicMaterial({ color: col(MINT), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  for (const [r, y, a0] of [[150, 0, 0], [128, 70, 2.2], [136, -70, 4.2]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 3.2, 6, 40, Math.PI * 1.1), swMat); t.rotation.set(Math.PI / 2, 0, a0); t.position.y = y; swirl.add(t); }

  /* --- le visage : deux yeux menthe sur la visière --- */
  let faceKey = '';
  function drawFace(expr, lx, ly, blink) {
    const k = expr + '|' + lx.toFixed(1) + '|' + ly.toFixed(1) + '|' + blink.toFixed(2);
    if (k === faceKey) return; faceKey = k;
    faceTex.userData.redraw((g) => {
      g.shadowBlur = 0; const hl = g.createLinearGradient(0, 0, 150, 120); hl.addColorStop(0, 'rgba(255,255,255,0.16)'); hl.addColorStop(0.55, 'rgba(255,255,255,0.03)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = hl; g.beginPath(); g.moveTo(18, 6); g.lineTo(150, 6); g.lineTo(60, 120); g.lineTo(6, 120); g.lineTo(6, 30); g.closePath(); g.fill();
      g.fillStyle = MINT; g.strokeStyle = MINT; g.lineCap = 'round'; g.shadowColor = 'rgba(125,240,176,0.75)'; g.shadowBlur = 14;
      const sy = Math.max(0.1, 1 - blink * 0.92);
      for (const s of [-1, 1]) {
        const cx = 140 + s * 44 + lx * 2, cy = 94 + ly * 2;
        if (expr === 1) { g.lineWidth = 15; g.beginPath(); g.moveTo(cx - 25, cy + 14); g.quadraticCurveTo(cx, cy - 26, cx + 25, cy + 14); g.stroke(); } // content
        else if (expr === 2) { g.beginPath(); g.roundRect(cx - 17, cy - 17 * sy, 34, 34 * sy, 17 * sy); g.fill(); } // baissés
        else if (expr === 3) { g.beginPath(); g.ellipse(cx, cy, 29, 29 * sy, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.shadowBlur = 0; g.beginPath(); g.arc(cx + 10, cy - 10, 9, 0, 7); g.fill(); g.fillStyle = MINT; g.shadowBlur = 14; } // ronds
        else if (expr === 4) { g.lineWidth = 13; g.beginPath(); g.moveTo(cx - 23, cy + 4); g.lineTo(cx + 23, cy + 4); g.stroke(); } // fermés
        else { g.beginPath(); g.roundRect(cx - 18, cy - 30 * sy, 36, 60 * sy, Math.min(18, 30 * sy)); g.fill(); } // ouverts
      }
    });
  }

  /* --- placer tout le monde pour des paramètres donnés --- */
  const tmp = { a: V(), b: V(), c: V(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), m: new THREE.Matrix4(), pole: V(), tgt: V() };
  const world = (obj, v, out) => out.copy(v).applyMatrix4(obj.matrixWorld);
  const eul = new THREE.Euler();

  function armTarget(a, p, out) { // el : 0 = vers le bas, 180 = vers le haut ; az : 0 = vers l'extérieur, 90 = vers l'avant, 180 = vers l'intérieur
    const el = p.el * D2R, az = p.az * D2R, r = p.r * (L1 + L2);
    return out.set(a.S.x + a.s * Math.sin(el) * Math.cos(az) * r, a.S.y - Math.cos(el) * r, a.S.z + Math.sin(el) * Math.sin(az) * r);
  }

  /** Pose un bras pour une cible de poignet donnée (dans le repère du buste) : os, coude, main, poignet. */
  function placeArm(a, q, tgt, pole) {
    solve2(a.S, tgt, L1, L2, pole, a.out);
    bone(a.up, a.S, a.out.mid, a.out.n);
    a.elbow.position.copy(a.out.mid);
    bone(a.fore, a.out.mid, a.out.end, a.out.n);
    a.hand.position.copy(a.out.end); a.hand.quaternion.copy(a.fore.quaternion);
    a.wrist.rotation.set(q.wp * D2R, q.wr * D2R, q.wy * D2R);
    a.wrist.scale.setScalar(q.hs);
  }

  // le pupitre d'écolier, son cahier et son crayon (voir makePupitre, plus bas)
  const pup = makePupitre(stage, { root, chest, arms });
  // le Far West (reel « Hotel Quedo », 03/12/2026) : chapeau, casquette d'ouvrier, ceinturon et colt, bottes, guitare, chaise
  // (voir makeFarWest, plus bas). Tous ses paramètres sont à 0 par défaut : les autres films ne voient aucune différence.
  const fw = makeFarWest(stage, { root, hips, chest, skull, arms, legs });
  // la salle de sport (reel « LEGACY », 03/12/2026 ; sport.js) : marcel, bandeau, muscles, haltères, escabeau, planche. Tout à 0 par défaut.
  const sp = makeSport(stage, { root, hips, chest, torso, skull, arms, legs }, { THREE, mk, rbox, grp, col, V, canvasTex, plate, D2R, ecran: (x, y) => V(x - W / 2, H / 2 - y, 0) });
  // le chef d'orchestre (reel « La mise en place », 03/12/2026 ; orchestre.js) : frac, nœud papillon, baguette, pupitre de chef,
  // maté, estrade. Tout à 0 par défaut.
  const orc = makeOrchestre(stage, { root, hips, chest, torso, skull, arms, legs }, { THREE, mk, rbox, grp, col, V, canvasTex, plate, D2R, ecran: (x, y) => V(x - W / 2, H / 2 - y, 0) });

  /** p : tous les paramètres (voir jeu.js). Renvoie quelques points utiles à l'écran. */
  function apply(p) {
    const { rigL, blob } = stage;
    root.position.set(p.gx - W / 2, H / 2 - p.gy, 0);
    root.scale.setScalar(p.s);
    // la plongée (numéro « il étudie ») : Tino, son sol, ses lumières et le pupitre basculent ensemble vers la caméra autour
    // de son point au sol, comme si on le regardait d'un peu plus haut (0 dans tous les autres numéros : rien ne change)
    root.rotation.set(p.plongee * D2R, p.yaw * D2R, 0);
    if (p.bascule) fw.basculer(p); // en équilibre sur les deux pieds arrière de sa chaise (Far West)
    if (p.allonge) sp.allonger(p); // la planche des pompes (sport.js)
    rigL.position.set(p.gx - W / 2, H / 2 - p.gy, 0);
    rigL.rotation.x = p.plongee * D2R;
    const lift = Math.max(0, p.jump);
    const bs = p.s * (300 / (1 + lift / 160));
    blob.scale.set(bs * 1.25, bs * 0.9, 1); blob.material.opacity = (1 / (1 + lift / 110)) * p.vis;
    stage.blob2.scale.set(bs * 1.15, bs * 0.16, 1); stage.blob2.material.opacity = (0.75 / (1 + lift / 90)) * p.vis;
    root.visible = p.vis > 0.01; stage.ground.material.opacity = 0.34 * p.vis;

    hips.position.set(p.hx, HIP + p.hy + p.jump, p.hz);
    hips.rotation.set(p.hipPitch * D2R, p.hipYaw * D2R, p.hipRoll * D2R);
    chest.rotation.set(p.lean * D2R, p.twist * D2R, p.bend * D2R);
    torso.scale.set(p.puff, p.tall, p.puff * 0.5 + 0.5);
    chest.scale.setScalar(1);
    head.position.set(0, 128 * p.tall + p.headY, p.headZ);
    head.rotation.set(p.hPitch * D2R, p.hYaw * D2R, p.hRoll * D2R);
    skull.scale.set(p.headS, p.headS * p.headSy, p.headS);
    ant.position.y = 150 + p.antUp; ant.rotation.set(p.antX * D2R, 0, p.antZ * D2R); ant.scale.setScalar(Math.max(0.001, p.antS));
    ball.scale.setScalar(p.ballS);
    haloB.visible = p.ballHalo > 0.005;
    if (haloB.visible) { haloB.scale.setScalar(34 + 52 * p.ballHalo); haloB.material.opacity = Math.min(1, 1.4 * p.ballHalo); }
    M.mint.emissiveIntensity = 1.15 + p.ballGlow * 1.6;
    M.blanc.color.copy(WHITE).lerp(GREEN, p.tint * 0.2); M.blanc.emissive.set('#3ddc84').multiplyScalar(p.tint * 0.1);
    stage.rim.color.set(0x9fd2ff).lerp(GREEN, p.tint); stage.rim.intensity = 2.7 + 7 * p.tint; stage.rim2.color.set(0xb9c8ff).lerp(GREEN, p.tint); stage.rim2.intensity = 1.6 + 6.5 * p.tint;
    halo.material.opacity = p.tint * 0.9;
    M.led.emissiveIntensity = p.led * 2.2; M.led.color.set(p.led > 0.5 ? '#16a34a' : '#9aa6c9');
    drawFace(Math.round(p.expr), p.lx, p.ly, p.blink);
    root.updateMatrixWorld(true);

    // le téléphone, dans le repère du buste ; les mains qui le tiennent le suivent
    phone.position.set(p.phx, p.phy, p.phz); phone.rotation.set(p.phTilt * D2R, p.phFlip * D2R, p.phRoll * D2R); phone.scale.setScalar(Math.max(0.0001, p.ph)); phone.visible = p.ph > 0.01;
    glow.material.opacity = p.phGlow; glow.visible = p.phGlow > 0.01;
    lumPh.intensity = (p.phLum || 0) * 5.5 * (p.ph > 0.01 ? 1 : 0);
    lueurV.visible = p.ph > 0.01 && (p.phLum || 0) > 0.01; lueurV.material.opacity = Math.min(1, (p.phLum || 0) * 0.85);
    faisceau.visible = p.ph > 0.01 && (p.phLum || 0) > 0.01; faisceau.material.opacity = (p.phLum || 0) * 0.16;

    // le pupitre (absent dans tous les numéros sauf « il étudie ») : placé avant les bras, qui peuvent viser ses objets
    pup.placer(p);
    fw.avantBras(p); // le calendrier, si la main gauche doit y aller

    // les bras
    for (const k of ['L', 'R']) {
      const a = arms[k], q = p[k];
      armTarget(a, q, tmp.tgt);
      if (q.anc > 0.001) sp.ancrer(a, q, tmp.tgt, p); // la pince va à un point fixe (barre, sol : sport.js)
      if (q.hold > 0) { // la main vient tenir le téléphone par son bord
        tmp.a.set(a.s * (25 * p.ph + 17), -9 * p.ph + q.tap, -2 + q.tap * 0.6) /* les pinces serrent les bords, à mi-hauteur (24/11 : « mieux tenu en main ») */.applyEuler(eul.set(p.phTilt * D2R, 0, p.phRoll * D2R)).add(phone.position);
        tmp.tgt.lerp(tmp.a, Math.max(0, Math.min(1, q.hold)));
      }
      const sw = q.sw * D2R;
      tmp.pole.set(a.s * Math.sin(sw), -Math.cos(sw), -0.4 + q.pz);
      placeArm(a, q, tmp.tgt, tmp.pole);
      if (q.serre || a.jaws[1].position.x !== 11) { a.jaws[0].position.x = -11 + q.serre; a.jaws[1].position.x = 11 - q.serre; } // la pince se serre (sur le crayon)
      if (q.ik > 0.001 && pup.present) pup.viser(a, q, tmp.tgt, tmp.pole, placeArm); // la main va à un objet du pupitre
      if (k === 'L' && p.calMain > 0.001 && fw.calPret) fw.viserCal(a, p, tmp.tgt, tmp.pole, placeArm, q); // la main va sur le calendrier
    }
    pup.crayon(p);

    // les jambes : les pieds restent où on les pose, les genoux plient tout seuls quand le bassin descend
    hips.updateMatrix();
    for (const k of ['L', 'R']) {
      const l = legs[k], f = p['f' + k];
      tmp.a.set(l.s * 40, -12, 0).applyMatrix4(hips.matrix); // la hanche
      l.foot.position.set(l.s * 44 + f.x, f.y + p.jump * f.air, f.z);
      l.foot.rotation.set(f.pitch * D2R, f.yaw * D2R * l.s, f.roll * D2R, 'YXZ');
      l.foot.updateMatrix();
      tmp.b.set(0, 36, -6).applyMatrix4(l.foot.matrix); // la cheville
      tmp.pole.set(l.s * 0.3 + p.kneeOut * l.s, 0, 1);
      solve2(tmp.a, tmp.b, T1, T2, tmp.pole, l.out);
      bone(l.thigh, tmp.a, l.out.mid, l.out.n);
      l.knee.position.copy(l.out.mid);
      bone(l.shin, l.out.mid, l.out.end, l.out.n);
    }
    root.updateMatrixWorld(true);

    // la casquette : sur la tête, dans la main droite, ou en vol (repère du robot)
    cap.visible = p.cap > 0.01;
    if (cap.visible) {
      const inv = tmp.m.copy(root.matrixWorld).invert();
      tmp.a.set(p.capX, p.capY, p.capZ); tmp.q.setFromEuler(eul.set(p.capRx * D2R, p.capRy * D2R, p.capRz * D2R));
      if (p.capHead > 0) { world(skull, V(0, 137 * p.headSy, 0), tmp.b).applyMatrix4(inv); skull.getWorldQuaternion(tmp.q2).premultiply(root.getWorldQuaternion(new THREE.Quaternion()).invert()); tmp.a.lerp(tmp.b, p.capHead); tmp.q.slerp(tmp.q2, p.capHead); }
      if (p.capHand > 0) {
        world(arms.R.grip, V(0, 0, 0), tmp.b).applyMatrix4(inv); tmp.b.x += p.capHx; tmp.b.y += p.capHy; tmp.b.z += p.capHz;
        tmp.q2.setFromEuler(eul.set(p.capHRx * D2R, p.capHRy * D2R, p.capHRz * D2R));
        tmp.a.lerp(tmp.b, p.capHand); tmp.q.slerp(tmp.q2, p.capHand);
      }
      tmp.a.y += p.capLift; cap.position.copy(tmp.a); cap.quaternion.copy(tmp.q); capIn.scale.set(p.cap * p.capS, p.cap * p.capS * p.capSy, p.cap * p.capS * 0.88);
    }

    // le Far West : chapeau, casquette, ceinturon et colt, bottes, guitare, chaise (rien ne se montre si tout est à 0)
    if (fw.actif(p)) fw.placer(p); else fw.cacher();
    if (orc.actif(p)) orc.placer(p); else if (orc.vu) orc.cacher(); // le chef d'orchestre (orchestre.js)
    if (sp.actif(p)) sp.placer(p); else if (sp.vu) sp.cacher();

    // la fiole
    fiole.visible = p.fio > 0.01;
    if (fiole.visible) { fioleIn.scale.setScalar(p.fio); fioleIn.rotation.set(0, 0, p.fioTilt * D2R); liq.scale.setScalar(Math.max(0.05, p.fioLiq)); liquide.emissiveIntensity = 0.9 + 0.8 * p.ballGlow; }

    // la cigarette
    const enMain = p.cigMain > 0.5;
    cig.visible = fumee.visible = p.cig > 0.01 && !enMain; cigMain.visible = p.cig > 0.01 && enMain;
    if (cig.visible) { cig.scale.setScalar(p.cig * 1.25); fumeeMat.opacity = 0.3 * p.cig; }
    if (cigMain.visible) cigMain.scale.setScalar(p.cig * 1.25);

    // le sifflet : à la bouche, ou pendu au bout de son cordon sur la poitrine
    whistle.visible = cordA.visible = cordB.visible = p.wh > 0.01;
    if (whistle.visible) {
      const inv = tmp.m.copy(root.matrixWorld).invert();
      // remarque d'Adrien (24/11) « pas très réaliste » : la pince tient vraiment le sifflet et l'embout vient se poser
      // sous l'écran, là où serait la bouche (la vibration du coup de sifflet est dans gestes.js : whistleBy)
      world(torso, V(p.whSw * 0.5, 58 + p.whFall, 50), tmp.b).applyMatrix4(inv); // pendu au cou
      if (p.whMouth > 0.001) {
        const bouche = world(skull, V(0, 22, 76), V()).applyMatrix4(inv);
        const pince = world(arms.R.grip, V(0, 4, 0), V()).applyMatrix4(inv);
        _d.subVectors(bouche, pince); const L = _d.length() || 1; _d.multiplyScalar(1 / L);
        tmp.a.copy(bouche).addScaledVector(_d, -34); tmp.a.z += 6; // l'embout (34 unités du centre) touche la bouche
        const k = p.whMouth * p.whMouth * (3 - 2 * p.whMouth);
        tmp.c.copy(tmp.b).lerp(pince, Math.min(1, k * 1.8)).lerp(tmp.a, k); // la main l'emporte, puis le porte à la bouche
        const vise = Math.atan2(_d.y, _d.x) + Math.PI; // l'embout (côté -x) regarde la bouche
        whistle.position.copy(tmp.c);
        whistle.rotation.set(0, 0, (1 - k) * (-78 + p.whSw) * D2R + k * vise);
      } else {
        whistle.position.copy(tmp.b); whistle.rotation.set(0, 0, (-78 + p.whSw) * D2R);
      }
      wIn.scale.setScalar(p.wh * p.whS);
      for (const [m, s] of [[cordA, -1], [cordB, 1]]) {
        world(chest, V(s * 30, 120, 24), tmp.a).applyMatrix4(inv);
        tmp.b.copy(whistle.position); tmp.b.x += 8;
        _d.subVectors(tmp.b, tmp.a); const len = _d.length() || 1;
        m.position.copy(tmp.a).addScaledVector(_d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), _d.multiplyScalar(1 / len)); m.scale.set(2.2 * p.wh, len, 2.2 * p.wh);
      }
      tweets.forEach((t, i) => { t.material.opacity = p.tw > 0 ? Math.min(1, 1.6 * (1 - p.tw)) : 0; t.position.x = 56 + p.tw * 44; t.position.y = (i - 1) * (22 + p.tw * 16); t.visible = p.tw > 0 && p.tw < 1; });
    }

    // les deux propositions au-dessus des mains, la pastille, la coche : à plat face à la caméra
    for (const k of ['L', 'R']) {
      const b = pbub[k]; world(arms[k].grip, V(0, 0, 0), tmp.a);
      b.position.set(tmp.a.x + arms[k].s * 26 * p.s, tmp.a.y + (40 + p['pb' + k]) * p.s, tmp.a.z + 30); b.scale.setScalar(p.pb * p.s); b.visible = p.pb > 0.01;
    }
    world(skull, V(118, 190, 0), tmp.a); pill.position.copy(tmp.a); pill.position.z += 40; pill.scale.setScalar(p.pill * p.s); pill.visible = p.pill > 0.01;
    dots.forEach((d, i) => d.position.set((i - 1) * 22, p['dot' + i], 1));
    world(phone, V(34, 46, 0), tmp.a); badge.position.copy(tmp.a); badge.position.z += 30; badge.scale.setScalar(p.badge * p.s); badge.visible = p.badge > 0.01;

    swMat.opacity = p.swO; swirl.visible = p.swO > 0.01; swirl.rotation.y = -p.yaw * D2R * 1.6 - root.rotation.y;
    // la potion
    fxMat.opacity = p.fxO; ring.material.opacity = p.ringO; boltMat.opacity = p.boltO;
    rays.scale.setScalar(p.fxS); ring.scale.setScalar(p.ringS); bolts.scale.setScalar(p.boltS);
    fx.visible = p.fxO > 0.01 || p.ringO > 0.01 || p.boltO > 0.01 || p.tint > 0.01;
    // V3 OPUS : l'éclat et le halo restent face à la caméra, derrière lui, même quand il est de profil ou qu'il tourne (sinon on les voit par la tranche)
    { const yr = p.yaw * D2R; fx.position.set(110 * Math.sin(yr), 230, -110 * Math.cos(yr)); fx.rotation.y = -yr; }

    // le câble : du ventre à la prise, qui vole dans le repère de l'écran
    cable.visible = plug.visible = p.cab > 0.01;
    if (cable.visible) {
      world(torso, V(46, 30, 36), tmp.a);
      let px = p.plx - W / 2, py = H / 2 - p.ply, z = 70; const r = p.plr * D2R, sc = p.pls, clamp = (x) => Math.max(0, Math.min(1, x));
      if (p.plHand > 0) { world(arms.R.grip, V(0, -8, 0), tmp.b); px += (tmp.b.x - px) * p.plHand; py += (tmp.b.y - py) * p.plHand; z += (tmp.b.z - z) * p.plHand; } // dans sa main, elle peut passer derrière lui
      plug.position.set(px, py, z); plug.rotation.set(0, 0, -r); plug.scale.setScalar(Math.max(0.001, sc));
      const tail = V(px + 36 * sc * Math.sin(r), py + 36 * sc * Math.cos(r), z);
      // le câble part vers la droite, remonte par la marge, et passe au-dessus de la prise quand elle s'est retournée
      const u = 1 - p.plr / 180, v = clamp((px - (tmp.a.x + 90)) / (472 - (tmp.a.x + 90))), w = Math.max(u, v) * (1 - p.plHand);
      const c1 = V(tmp.a.x + (512 - tmp.a.x) * w + 40 * (1 - w), tmp.a.y - 6 * w - 50 * (1 - w), z);
      const c2 = V((px + 10 + (500 - px - 10) * v) * (1 - u) + (px + 150) * u, (py + 0.45 * (tmp.a.y - py)) * (1 - u) + (py + 230) * u - 40 * (1 - w), z);
      cable.geometry.dispose();
      const full = new THREE.CubicBezierCurve3(tmp.a.clone(), c1, c2, tail), u0 = Math.min(0.97, Math.max(0, p.cabU));
      const crv = u0 > 0.001 ? new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => full.getPoint(u0 + ((1 - u0) * i) / 13))) : full;
      cable.geometry = new THREE.TubeGeometry(crv, 56, 8.5, 10); // V3 OPUS : un câble plus gros cable.visible = p.cabU < 0.96;
      cable.material.emissive.set(MINT).multiplyScalar(p.cabGlow * 0.9); cable.material.opacity = plugD.opacity = plugL.opacity = p.cabO;
    }
  }

  /** Un point du robot en coordonnées d'écran (pixels). */
  const _s = V();
  function screen(obj, v) {
    _s.copy(v).applyMatrix4(obj.matrixWorld).project(stage.camera);
    return { x: (_s.x * 0.5 + 0.5) * W, y: (-_s.y * 0.5 + 0.5) * H };
  }
  const points = () => ({ head: screen(skull, V(0, 150, 0)), ant: screen(ant, V(0, 37, 0)), phone: screen(phone, V(0, 0, 0)), handR: screen(arms.R.grip, V()), belly: screen(torso, V(46, 30, 36)), canon: fw.canon(screen) });

  return { root, apply, points, arms, M, pupitre: pup, farwest: fw, sport: sp, orchestre: orc };
}

/* ====================================================================== */
/* Le pupitre d'écolier des années 50 : le numéro « il étudie » (g.etudier dans gestes.js).
   La table-banc des classes d'autrefois, d'un seul tenant : le plateau en pente en bois miel, le replat avec l'encrier et
   les charnières de laiton, le caisson dessous ; les flancs, le banc et son dossier tenus par la fonte. Sur le plateau, un
   cahier d'écolier (il s'ouvre, des lignes s'y écrivent au crayon) et un crayon.
   Repère du pupitre : l'origine est au sol, sous Tino assis ; il regarde vers +z (le plateau devant lui, le banc sous lui).
   Unités du robot. Couleurs : bois miel et fonte nuit, ni bleu, ni menthe, ni terre cuite (il va dans les deux DA).
   Il n'existe que si p.pup > 0 : dans tous les autres numéros, il est caché et ne change rien à l'image. */
export const PUPITRE = {
  LX: 118,                   // demi-largeur du caisson
  ZN: 50, ZF: 130, ZS: 158,  // le bord du plateau côté Tino, le haut de la pente, le devant
  YB: 106, YN: 122, YS: 136, // le dessous du caisson (au-dessus de ses genoux), le bas du plateau, le replat
  XF: 124,                   // les deux flancs de fonte
  YA: 46.5,                  // le dessus du banc (ses cuisses s'y posent, juste au-dessus)
  PW: 60, PH: 72,            // une page du cahier
  DG: 28,                    // le crayon (un crayon d'écolier, 68 de long) : de la mine au creux de la pince
};

function makePupitre(stage, bot) {
  const { scene } = stage, { chest, arms } = bot;
  const { LX, ZN, ZF, ZS, YB, YN, YS, XF, YA, PW, PH, DG } = PUPITRE;
  const PENTE = Math.atan2(YS - YN, ZF - ZN);
  const ENC = { x: 84, z: (ZF + ZS) / 2 + 1 }; // l'encrier, à droite sur le replat : le crayon y tient debout

  // le grain du bois : de fines veines, tirées d'un hasard fixe (la même image à chaque rendu)
  let graine = 11; const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const grain = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      const y0 = hasard() * h, a = 0.025 + hasard() * 0.07, amp = 1 + hasard() * 3.5, ph = hasard() * 6, f = 40 + hasard() * 60;
      g.strokeStyle = `rgba(120,64,18,${a.toFixed(3)})`; g.lineWidth = 0.6 + hasard() * 2.4;
      g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin(x / f + ph) * amp; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
    }
  });
  const bois = (c, map = grain) => new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.56, map });
  const M = {
    plateau: bois('#E0BC88'), replat: bois('#D3AA74'), banc: bois('#D9B27E'),
    caisson: new THREE.MeshStandardMaterial({ color: col('#BE9461'), roughness: 0.6 }),
    rainure: new THREE.MeshStandardMaterial({ color: col('#8E6A40'), roughness: 0.7 }),
    fonte: new THREE.MeshStandardMaterial({ color: col('#27242F'), roughness: 0.4, metalness: 0.45 }),
    laiton: new THREE.MeshStandardMaterial({ color: col('#D2AE62'), roughness: 0.28, metalness: 0.85 }),
    porcelaine: new THREE.MeshPhysicalMaterial({ color: col('#F6F2EA'), roughness: 0.25, clearcoat: 0.8 }),
    encre: new THREE.MeshStandardMaterial({ color: col('#15122A'), roughness: 0.12 }),
    couv: new THREE.MeshStandardMaterial({ color: col('#7B5E99'), roughness: 0.6 }),
    tranche: new THREE.MeshStandardMaterial({ color: col('#F2EADA'), roughness: 0.85 }),
    jaune: new THREE.MeshStandardMaterial({ color: col('#F2B43E'), roughness: 0.45, flatShading: true }),
    taille: new THREE.MeshStandardMaterial({ color: col('#EBCB9F'), roughness: 0.7, flatShading: true }),
    mine: new THREE.MeshStandardMaterial({ color: col('#2F2C36'), roughness: 0.35 }),
    virole: new THREE.MeshStandardMaterial({ color: col('#C9CCD2'), roughness: 0.3, metalness: 0.8 }),
    gomme: new THREE.MeshStandardMaterial({ color: col('#E9898F'), roughness: 0.7 }),
  };

  const g = grp(scene); g.visible = false; g.name = 'pupitre'; // le pupitre entier : il pousse du sol (son échelle en hauteur)

  /* --- le caisson : son profil de côté (z, y), extrudé sur toute la largeur, arêtes arrondies --- */
  {
    const r = 3, s = new THREE.Shape();
    s.moveTo(ZN + r, YB + r); s.lineTo(ZS - r, YB + r); s.lineTo(ZS - r, YS - r); s.lineTo(ZF, YS - r); s.lineTo(ZN + r, YN - r); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 2 * LX - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 4 });
    geo.rotateY(-Math.PI / 2); geo.translate(LX - r, 0, 0);
    mk(geo, M.caisson, g);
  }
  // le plateau en pente : une planche plus claire ; « surf » est son dessus (le cahier et le crayon s'y posent, y = la normale)
  const LL = Math.hypot(ZF - ZN, YS - YN);
  const lid = grp(g, 0, (YN + YS) / 2, (ZN + ZF) / 2); lid.rotation.x = -PENTE;
  rbox(2 * LX + 6, 6, LL + 5, 2.6, M.plateau, lid, 0, 3, -1.5);
  const surf = grp(lid, 0, 6.05, 0);
  // le replat, ses charnières de laiton, l'encrier de porcelaine, la rainure du porte-plume
  rbox(2 * LX + 6, 6, ZS - ZF + 2, 2.6, M.replat, g, 0, YS + 3, (ZF + ZS) / 2 + 1);
  for (const sx of [-1, 1]) rbox(18, 2.4, 8, 1, M.laiton, g, sx * 72, YS + 6.2, ZF + 1);
  {
    const ie = grp(g, ENC.x, YS + 6, ENC.z);
    mk(new THREE.CylinderGeometry(9.5, 9.5, 3, 28), M.porcelaine, ie, 0, 0.6, 0);
    mk(new THREE.TorusGeometry(9.6, 1.7, 8, 28), M.laiton, ie, 0, 2.1, 0).rotation.x = Math.PI / 2;
    mk(new THREE.CylinderGeometry(6.2, 6.2, 0.6, 24), M.encre, ie, 0, 2.0, 0);
  }
  rbox(96, 1, 8, 0.5, M.rainure, g, -22, YS + 6.3, (ZF + ZS) / 2 + 1);

  /* --- la fonte : de chaque côté un patin au sol, le pied du pupitre, le pied du banc, le montant du dossier, une volute --- */
  const tube = (pts, rr, par) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([z, y]) => V(0, y, z)));
    mk(new THREE.TubeGeometry(c, 48, rr, 12), M.fonte, par);
    for (const u of [0, 1]) mk(new THREE.SphereGeometry(rr, 14, 10), M.fonte, par).position.copy(c.getPoint(u));
  };
  for (const sx of [-1, 1]) {
    const f = grp(g, sx * XF, 0, 0);
    rbox(13, 10, 250, 4.5, M.fonte, f, 0, 5, 40);                          // le patin
    tube([[152, 9], [146, 38], [150, 66], [143, 94], [141, YS - 10]], 6.5, f); // le pied du pupitre, boulonné contre le caisson
    tube([[-36, 9], [-42, 26], [-38, YA - 6]], 6, f);                       // le pied du banc
    tube([[-62, YA - 4], [-74, 84], [-86, 120], [-93, 156]], 5.5, f);       // le montant du dossier
    tube([[143, 66], [118, 50], [96, 33], [80, 19], [68, 10]], 4.5, f);     // la volute
    mk(new THREE.TorusGeometry(7, 2.6, 8, 22), M.fonte, f, 0, 19, 74).rotation.y = Math.PI / 2;
    rbox(11, 7, 72, 3, M.fonte, f, 0, YA - 12, -38);                        // le rail sous l'assise
  }
  mk(new THREE.CylinderGeometry(4.2, 4.2, 2 * XF, 14), M.fonte, g, 0, 17, 124).rotation.z = Math.PI / 2; // la barre où poser les pieds
  // le banc : l'assise et le dossier
  rbox(2 * XF + 16, 9, 70, 4, M.banc, g, 0, YA - 4.5, -39);
  rbox(2 * XF + 16, 24, 7, 3.4, M.banc, g, 0, 144, -96).rotation.x = -0.14;
  // une ombre douce sous lui (comme celle de Tino)
  const ombre = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: stage.blob.material.map, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.7 }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.set(0, 0.5, 32); ombre.scale.set(330, 300, 1); g.add(ombre);

  /* --- le cahier : ouvert dans le sens de qui regarde (la couverture se rabat vers la gauche de l'écran) --- */
  const PX = 4, CW = 216, CH = 288; // une page en pixels
  const nb = grp(surf, 6, 0, 4); nb.rotation.y = 0.05;
  const page = (draw) => { const t = canvasTex(CW, CH, draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(PW - 1, PH - 1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.receiveShadow = true; return m; };
  const regle = (gc) => { // un cahier « grands carreaux » : une ligne forte, trois fines, la marge rouge
    gc.fillStyle = '#FBF6E9'; gc.fillRect(0, 0, CW, CH);
    for (let i = 0, y = 9 * PX; y < CH - 2; i++, y += 2 * PX) { gc.strokeStyle = i % 4 === 0 ? 'rgba(112,102,180,0.5)' : 'rgba(112,102,180,0.17)'; gc.lineWidth = i % 4 === 0 ? 1.5 : 1; gc.beginPath(); gc.moveTo(0, y); gc.lineTo(CW, y); gc.stroke(); }
    gc.strokeStyle = 'rgba(210,80,80,0.75)'; gc.lineWidth = 1.8; gc.beginPath(); gc.moveTo(8 * PX, 0); gc.lineTo(8 * PX, CH); gc.stroke();
  };
  // l'écriture : chaque ligne est une suite de mots en attaché (arches et boucles), tirée d'un hasard fixe par ligne
  // Relecture du reel (02/12/2026) : « on ne voit pas ce qu'il écrit ». Vu de loin et en biais, la page est petite et très
  // écrasée en hauteur : il écrit donc plus gros et plus noir (trait × 1,6, la couleur de la mine), des lignes qui traversent
  // presque toute la page, bien séparées (une tous les 9 : la page montre des lignes noires, même à la taille d'un téléphone ;
  // la sixième s'arrête à 60, comme avant, pour que la main ne touche pas le replat : atelier/controle.mjs, « six lignes »).
  const NL = 6, MARGE = 8, V0 = 15, INTER = 9; // lignes : la première sous la ligne forte du haut, puis une tous les 9
  const LIG = [];
  for (let k = 0; k < NL; k++) {
    let gr = 97 + k * 7919; const h = () => (gr = (gr * 16807) % 2147483647) / 2147483647;
    const base = V0 + k * INTER, fin = MARGE + 33 + h() * 6, path = []; // path : [u, v, encre (1) ou crayon levé (0)]
    let u = MARGE + 2 + h() * 1.5;
    while (u < fin) {
      const n = 2 + Math.floor(h() * 5);
      for (let i = 0; i < n && u < fin; i++) {
        const w = 3.0 + h() * 1.2, haut = h() < 0.2 ? 5.6 : 3.6, boucle = haut > 4 ? 1.35 : 0.55 + h() * 0.5;
        for (let j = 0; j <= 8; j++) {
          const t = j / 8, y = base - haut * (1 - Math.cos(2 * Math.PI * t)) / 2;
          path.push([u + w * (t - boucle * Math.sin(2 * Math.PI * t) / (2 * Math.PI)) + (base - y) * 0.22, y, path.length && (i || j) ? 1 : 0]);
        }
        u += w;
      }
      u += 2.2 + h() * 1.4; // l'espace entre deux mots : le crayon se lève
    }
    const long = [0];
    for (let i = 1; i < path.length; i++) long.push(long[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    LIG.push({ path, long, total: long[long.length - 1] });
  }
  // où en est la mine sur la ligne k, à la fraction f (0 → 1) de son tracé : [u, v, index, reste]
  const surLigne = (k, f) => {
    const L = LIG[k], d = Math.max(0, Math.min(1, f)) * L.total; let i = 1;
    while (i < L.long.length - 1 && L.long[i] < d) i++;
    const a = L.path[i - 1], b = L.path[i], s = (d - L.long[i - 1]) / Math.max(1e-6, L.long[i] - L.long[i - 1]);
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, i, s];
  };
  const RETOUR = 0.14; // la part du temps d'une ligne où le crayon, levé, revient au début de la ligne
  const ecrire = (gc, cahL) => {
    gc.strokeStyle = '#2F2C36'; gc.lineWidth = 2.2 * PX; gc.lineCap = 'round'; gc.lineJoin = 'round'; // la mine du crayon, trait épais
    const n = Math.min(NL, Math.floor(cahL)), f = cahL - Math.floor(cahL);
    for (let k = 0; k <= Math.min(NL - 1, n); k++) {
      const fk = k < n ? 1 : Math.max(0, (f - RETOUR) / (1 - RETOUR)); if (fk <= 0) continue;
      const L = LIG[k], [eu, ev, ei] = surLigne(k, fk);
      gc.beginPath();
      for (let i = 0; i < ei; i++) { const [x, y, e] = L.path[i]; if (e) gc.lineTo(x * PX, y * PX); else gc.moveTo(x * PX, y * PX); }
      if (L.path[ei][2]) gc.lineTo(eu * PX, ev * PX);
      gc.stroke();
    }
  };
  // le dos de la couverture et les pages de droite, sous la page où il écrit
  rbox(PW + 3, 1.4, PH + 3, 0.6, M.couv, nb, PW / 2 + 0.5, 0.7, 0);
  rbox(PW - 0.6, 1.6, PH - 0.6, 0.5, M.tranche, nb, PW / 2 + 0.5, 2.2, 0);
  const pageD = page((gc) => regle(gc)); pageD.rotation.x = -Math.PI / 2; pageD.position.set(PW / 2 + 0.5, 3.05, 0); nb.add(pageD);
  let cleD = '';
  // la feuille qui tourne : la couverture, ses pages, et la page de gauche (un petit dessin de l'hôtel en haut)
  const leaf = grp(nb, 0, 3.05, 0);
  rbox(PW + 3, 1.4, PH + 3, 0.6, M.couv, leaf, PW / 2 + 0.5, 2.35, 0);
  rbox(PW - 0.6, 1.6, PH - 0.6, 0.5, M.tranche, leaf, PW / 2 + 0.5, 0.85, 0);
  const etiq = page((gc) => { // l'étiquette du cahier, sur la couverture
    gc.fillStyle = '#FBF6E9'; gc.beginPath(); gc.roundRect(0, 0, CW, CH, 30); gc.fill();
    gc.strokeStyle = 'rgba(112,102,180,0.8)'; gc.lineWidth = 7; gc.beginPath(); gc.roundRect(14, 14, CW - 28, CH - 28, 20); gc.stroke();
    gc.fillStyle = 'rgba(58,55,71,0.55)'; for (const y of [110, 160, 210]) { gc.beginPath(); gc.roundRect(40, y, CW - 80, 9, 4); gc.fill(); }
  });
  etiq.scale.set(0.5, 0.3, 1); etiq.rotation.x = -Math.PI / 2; etiq.position.set(PW / 2 + 0.5, 3.07, -PH * 0.12); leaf.add(etiq);
  const pageG = page((gc) => {
    regle(gc);
    // le petit hôtel qu'il a dessiné en haut de la page : un toit, une porte, des fenêtres, un cactus
    gc.strokeStyle = '#3A3747'; gc.lineWidth = 5; gc.lineJoin = 'round'; gc.lineCap = 'round';
    const X = 70, Y = 112; gc.beginPath(); gc.moveTo(X, Y); gc.lineTo(X, Y - 38); gc.lineTo(X + 92, Y - 38); gc.lineTo(X + 92, Y); gc.closePath(); gc.stroke();
    gc.beginPath(); gc.moveTo(X - 8, Y - 38); gc.lineTo(X + 100, Y - 38); gc.stroke();
    for (const x of [X + 12, X + 34, X + 58]) { gc.strokeRect(x, Y - 28, 12, 10); }
    gc.beginPath(); gc.moveTo(X + 76, Y); gc.lineTo(X + 76, Y - 18); gc.lineTo(X + 86, Y - 18); gc.lineTo(X + 86, Y); gc.stroke();
    gc.beginPath(); gc.moveTo(X + 124, Y); gc.lineTo(X + 124, Y - 44); gc.moveTo(X + 124, Y - 22); gc.lineTo(X + 112, Y - 22); gc.lineTo(X + 112, Y - 34); gc.moveTo(X + 124, Y - 28); gc.lineTo(X + 136, Y - 28); gc.lineTo(X + 136, Y - 40); gc.stroke();
    gc.lineWidth = 3; gc.beginPath(); gc.moveTo(40, Y + 6); gc.lineTo(CW - 26, Y + 6); gc.stroke();
  });
  pageG.quaternion.setFromAxisAngle(V(0, 1, -1).normalize(), Math.PI); pageG.position.set(PW / 2 + 0.5, 0.05, 0); leaf.add(pageG);

  /* --- le crayon : la mine à l'origine, le bois vers +y. Debout dans l'encrier, couché sur la page, ou dans la pince droite --- */
  const R = 4.2;
  const faireCrayon = (par) => {
    const c = grp(par);
    mk(new THREE.ConeGeometry(1.15, 3.4, 10), M.mine, c, 0, 1.7, 0).rotation.x = Math.PI;
    mk(new THREE.CylinderGeometry(R, 1.15, 10, 6), M.taille, c, 0, 3.4 + 5, 0);
    mk(new THREE.CylinderGeometry(R, R, 44, 6), M.jaune, c, 0, 13.4 + 22, 0);
    mk(new THREE.CylinderGeometry(R + 0.35, R + 0.35, 5, 16), M.virole, c, 0, 57.4 + 2.5, 0);
    mk(new THREE.CylinderGeometry(R - 0.1, R - 0.1, 4.6, 16), M.gomme, c, 0, 62.4 + 2.3, 0);
    mk(new THREE.SphereGeometry(R - 0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.gomme, c, 0, 64.7, 0);
    return c;
  };
  // ses deux places sur le pupitre (repère du pupitre) : debout dans l'encrier, la mine dans l'encre (A), ou couché en
  // biais sur la page de droite, quand il le lâche à la fin (B, calculée sur le cahier ouvert)
  const REPOS = [{ mine: V(ENC.x, YS + 1, ENC.z), dir: V(0.08, 1, -0.16).normalize() }, { mine: V(), dir: V() }];
  {
    const m = V(PW * 0.62, 3.05 + R + 0.6, -PH * 0.18), d = V(-0.55, 0, 0.83).normalize(); // dans le repère du cahier ouvert
    g.updateMatrixWorld(true); const toG = new THREE.Matrix4().copy(g.matrixWorld).invert().multiply(nb.matrixWorld);
    REPOS[1].mine.copy(m).applyMatrix4(toG); REPOS[1].dir.copy(d).transformDirection(toG);
  }
  const crayD = faireCrayon(g);
  const poser = (k) => { const r = REPOS[k]; crayD.position.copy(r.mine); crayD.quaternion.setFromUnitVectors(V(0, 1, 0), r.dir); };
  poser(0);
  const crayM = faireCrayon(scene); crayM.visible = false; crayM.name = 'crayon'; crayD.name = 'crayon-pose';

  /* --- placer le pupitre pour des paramètres donnés --- */
  const T = { a: V(), b: V(), c: V(), u: V(), u0: V(), f: V(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), m: new THREE.Matrix4(), s: V() };
  const o = { present: false, g, nb, surf };
  o.placer = (p) => {
    o.p = p; o.uC = null;
    o.present = g.visible = p.pup > 0.001;
    if (!o.present) { crayM.visible = false; return; }
    const k = Math.max(0.001, p.pup), sxz = 1 + 0.12 * (1 - Math.min(1, k)) - 0.06 * Math.max(0, k - 1);
    g.position.set(p.pupGx - W / 2, H / 2 - p.pupGy, 0);
    g.rotation.set(p.plongee * D2R, p.pupYaw * D2R, 0);
    g.scale.set(p.pupS * sxz, p.pupS * k, p.pupS * sxz);
    ombre.material.opacity = 0.7 * Math.min(1, k);
    leaf.rotation.z = Math.max(0, Math.min(1, p.cahO)) * Math.PI;
    const cle = p.cahL.toFixed(3);
    if (cle !== cleD) { cleD = cle; pageD.material.map.userData.redraw((gc) => { regle(gc); ecrire(gc, p.cahL); }); }
    crayD.visible = p.cray < 0.5; poser(p.crayPose > 0.5 ? 1 : 0);
    g.updateMatrixWorld(true);
  };
  // un point du dessus du plateau (repère « surf ») → monde
  const surWorld = (x, y, z, out) => surf.localToWorld(out.set(x, y, z));
  // la mine sur la page de droite : la ligne en cours et son avancée (p.cahL), levée de « lev » au-dessus du papier
  const mineVise = (p, lev, out) => {
    const k = Math.min(NL - 1, Math.floor(p.cahL)), f = p.cahL - Math.floor(p.cahL);
    let u, v, levee = 0;
    if (f < RETOUR) { // le retour au début de la ligne, crayon levé, depuis la fin de la ligne d'avant (ou la marge)
      const [u1, v1] = surLigne(k, 0), [u0, v0] = k > 0 ? surLigne(k - 1, 1) : [u1, v1 - INTER];
      const s = f / RETOUR, e = s * s * (3 - 2 * s); u = u0 + (u1 - u0) * e; v = v0 + (v1 - v0) * e; levee = 5 * Math.sin(Math.PI * s) * (f > 0 ? 1 : 0);
    } else {
      const fk = (f - RETOUR) / (1 - RETOUR), r = surLigne(k, fk), L = LIG[k];
      u = r[0]; v = r[1]; levee = L.path[r[2]][2] ? 0 : 1.6; // entre deux mots, la mine se lève un peu
    }
    if (f === 0 && p.cahL > 0) { const r = surLigne(Math.floor(p.cahL) - 1, 1); u = r[0]; v = r[1]; } // entre deux lignes : au bout de la dernière
    // page → cahier → monde
    out.set(1 + (u / (CW / PX)) * (PW - 1), 3.6 + lev + levee, -(PH - 1) / 2 + (v / (CH / PX)) * (PH - 1));
    return nb.localToWorld(out);
  };
  // le bord libre de la couverture (côté Tino), que la mine soulève pour l'ouvrir ; la mine reste juste à l'extérieur
  const coinVise = (lev, out) => leaf.localToWorld(out.set(PW + 2.6, 2.35 + lev, PH / 2 - 12)); // le coin du haut de la page : loin de son buste

  /** La main va à un objet du pupitre. q.cible : 0 = un point du plateau (q.ix, q.iy, q.iz, repère du dessus du plateau),
      1 = le bord de la couverture (la mine du crayon le soulève), 2 = la mine sur la ligne qu'il écrit, 3 = le crayon
      debout dans l'encrier (la pince le prend, ou l'y remet). q.lev : levée au-dessus ; q.ik : poids (0 = la pose libre du
      bras) ; q.cibleB et q.vers : passer en douceur à une autre cible (vers : 0 → 1), sans que la main saute.
      Pour les cibles 1 à 3 (main droite), c'est la mine qui va au point, le crayon tenu en travers des mors, perpendiculaire
      à l'avant-bras ; sans crayon en main (cible 3, avant de le prendre), c'est le creux de la pince, là où il le saisira. */
  const pointVise = (q, c, out) => {
    if (c === 1) return coinVise(q.lev, out);
    if (c === 2) return mineVise(o.p, q.lev, out);
    if (c === 3) { const r = REPOS[0]; return g.localToWorld(out.copy(r.mine).addScaledVector(r.dir, q.lev)); }
    return surWorld(q.ix, q.iy + q.lev, q.iz, out);
  };
  // la direction voulue du crayon (de la mine vers la gomme), dans le repère du buste
  const dirVoulue = (a, c, out, inv) => {
    if (c === 3) out.copy(REPOS[0].dir).transformDirection(g.matrixWorld);
    else if (c === 1) { // presque debout au départ (la pince reste haute au-dessus du cahier), puis couché vers la droite à mesure
      // que le coin monte : la gomme s'écarte de son visage
      const e = Math.min(1, Math.max(0, o.p.cahO / 0.3)); surf.localToWorld(out.set(0.38 + 0.4 * e, 0.92 - 0.32 * e, -0.1));
      out.sub(surf.localToWorld(T.s.set(0, 0, 0))).normalize();
    }
    else { surf.localToWorld(out.set(a.s * 0.62, 0.74, -0.26)); out.sub(surf.localToWorld(T.s.set(0, 0, 0))).normalize(); } // pour écrire : la gomme vers son épaule, loin de son visage
    return out.transformDirection(inv);
  };
  const PA = V(), PB = V(), VA = V(), VB = V(), UA = V(), UB = V();
  o.viser = (a, q, tgt, pole, placeArm) => {
    const inv = T.m.copy(chest.matrixWorld).invert();
    const w = Math.max(0, Math.min(1, q.vers)), crayon = a === arms.R && (q.cible > 0 || q.cibleB > 0 || o.p.cray >= 0.5);
    pointVise(q, q.cible, PA).applyMatrix4(inv); pointVise(q, q.cibleB, PB).applyMatrix4(inv);
    if (crayon) { dirVoulue(a, q.cible, UA, inv); dirVoulue(a, q.cibleB, UB, inv); T.u0.copy(UA).lerp(UB, w).normalize(); T.u.copy(T.u0); }
    const W0 = T.b.copy(tgt); // la cible du poignet, corrigée quatre fois : le creux de la pince va là où il faut
    for (let it = 0; it < 4; it++) {
      placeArm(a, q, W0, pole);
      if (crayon) o.rouler(a, T.u, Math.min(1, 2 * q.ik));
      a.hand.updateMatrixWorld(true);
      const bout = a.grip.getWorldPosition(T.c).applyMatrix4(inv);
      if (crayon) { T.f.subVectors(a.out.end, a.out.mid).normalize(); T.u.copy(T.u0).addScaledVector(T.f, -T.u0.dot(T.f)).normalize(); } // perpendiculaire à l'avant-bras
      VA.copy(PA); if (crayon && q.cible > 0) VA.addScaledVector(T.u, DG); // la mine au point : le creux de la pince est plus haut sur le crayon
      VB.copy(PB); if (crayon && q.cibleB > 0) VB.addScaledVector(T.u, DG);
      W0.add(VA.lerp(VB, w).sub(bout));
    }
    const k = Math.min(1, q.ik);
    tgt.lerp(W0, k);
    placeArm(a, q, tgt, pole);
    if (crayon) { o.rouler(a, T.u, Math.min(1, 2 * k)); o.uC = T.u.clone(); o.uK = Math.min(1, 2 * k); }
  };
  // le poignet tourne sur l'axe de l'avant-bras pour que le crayon passe entre les deux mors
  o.rouler = (a, u, w = 1) => {
    a.hand.updateMatrixWorld(true);
    const ql = a.hand.getWorldQuaternion(T.q).invert().multiply(chest.getWorldQuaternion(T.q2));
    const ul = T.c.copy(u).applyQuaternion(ql); // le crayon dans le repère de la main
    const wr = Math.atan2(ul.x, ul.z);
    a.wrist.rotation.set(a.wrist.rotation.x * (1 - w), a.wrist.rotation.y * (1 - w) + wr * w, a.wrist.rotation.z * (1 - w));
  };
  // le crayon dans la pince droite, tenu par son creux, la mine en bas ; p.crayT : 1 = tenu, 0 = à sa place sur le pupitre
  // (il glisse de l'une à l'autre quand il le lâche)
  o.crayon = (p) => {
    crayM.visible = o.present && p.cray >= 0.5;
    if (!crayM.visible) return;
    const a = arms.R; a.hand.updateMatrixWorld(true);
    const grip = a.grip.getWorldPosition(T.a), s = chest.getWorldScale(T.s).x;
    // tenu le long des mors (l'axe z de la pince) ; quand la main vise, dans la direction calculée par viser()
    const u = T.u.set(0, 0, 1).transformDirection(a.wrist.matrixWorld);
    if (o.uC) { T.f.copy(o.uC).transformDirection(chest.matrixWorld); u.lerp(T.f, o.uK).normalize(); }
    T.q.setFromUnitVectors(V(0, 1, 0), u);
    const mine = T.b.copy(grip).addScaledVector(u, -DG * s);
    poser(p.crayPose > 0.5 ? 1 : 0); crayD.updateMatrixWorld(true);
    crayD.matrixWorld.decompose(T.c, T.q2, T.f);
    const k = Math.max(0, Math.min(1, p.crayT));
    crayM.position.copy(T.c).lerp(mine, k); crayM.quaternion.copy(T.q2).slerp(T.q, k); crayM.scale.setScalar(T.f.x + (s - T.f.x) * k);
  };
  return o;
}

/* ====================================================================== */
/* Le Far West (reel « Hotel Quedo », 03/12/2026, demande d'Adrien) : un Tino cow-boy, lent, qui sait ce qu'il veut.
   - le chapeau de cow-boy (p.chap) : feutre brun, ruban sombre, bords relevés sur les côtés ; l'antenne passe à travers la
     calotte (p.antUp la sort). p.chapBas : 0 = porté, 1 = rabattu sur les yeux (la sieste, l'arrivée mystérieuse) ;
     p.chapY : il tombe du ciel (décalage vers le haut, unités du robot) ; p.chapRz, p.chapTour : en vol.
   - la casquette d'ouvrier des années 1920 (p.gav) : gavroche en tweed gris ; p.gavY, p.gavRz : elle s'envole.
   - le ceinturon et son étui (p.ceint), le colt (p.colt) : dans l'étui (p.coltMain = 0) ou dans la pince droite (1) ;
     p.coltTour : il tourne autour du doigt (degrés) ; p.coltRecul : le recul du coup ; p.flash : l'éclair au bout du canon ;
     p.fumee : la fumée qui sort du canon (0 → 1, elle monte) ; p.souffle : il souffle dessus (elle se couche et s'efface).
   - les bottes (p.bottes) : cuir, talon, éperon.
   - la guitare (p.guit) : dans le dos (p.guitT = 0) ou en position de jeu devant lui (1) ; entre les deux, elle passe par son
     côté droit ; la sangle suit.
   - la chaise (p.chaise) : sous lui quand il est assis (posture du numéro « assis » dans gestes.js) ; p.bascule : en équilibre
     sur ses deux pieds arrière (degrés), Tino avec elle.
   Couleurs : cuirs, feutre, bois et acier, hors des deux palettes (la repeinte Tierra ne les touche pas). */
function makeFarWest(stage, bot) {
  const { scene } = stage, { root, hips, chest, skull, arms, legs } = bot;
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.7, ...o });
  const M = {
    feutre: mat('#8A5A34', { roughness: 0.92 }), ruban: mat('#2F1F16', { roughness: 0.6 }),
    tweed: mat('#6E675F', { roughness: 0.95 }), tweedF: mat('#4A4540', { roughness: 0.9 }),
    cuir: mat('#6A3B1E', { roughness: 0.55 }), cuirF: mat('#4B2814', { roughness: 0.6 }), couture: mat('#C08A4A', { roughness: 0.6 }),
    laiton: mat('#D1A84E', { roughness: 0.3, metalness: 0.85 }), argent: mat('#C9CDD3', { roughness: 0.25, metalness: 0.9 }),
    acier: mat('#3C3B42', { roughness: 0.32, metalness: 0.8 }), crosse: mat('#7C4A26', { roughness: 0.5 }),
    table: mat('#E3B26A', { roughness: 0.42 }), eclisse: mat('#6E3818', { roughness: 0.45 }), manche: mat('#5A2E14', { roughness: 0.5 }),
    touche: mat('#2A1A12', { roughness: 0.6 }), corde: mat('#E8E2D6', { roughness: 0.3, metalness: 0.6 }), rosace: mat('#1A1210', { roughness: 0.9 }),
    bois: mat('#9A6236', { roughness: 0.6 }), boisF: mat('#7A4A28', { roughness: 0.65 }),
  };
  const tous = [];
  const g0 = (parent, x = 0, y = 0, z = 0) => { const g = grp(parent, x, y, z); g.visible = false; tous.push(g); return g; };

  /* --- le chapeau de cow-boy, sur la tête --- */
  const chap = g0(skull, 0, 136, -2), chapIn = grp(chap);
  {
    const prof = [[0, 66], [26, 70], [52, 74], [74, 68], [88, 50], [95, 26], [99, 0], [97, -2]].map(([r, y]) => new THREE.Vector2(r, y));
    const calotte = mk(new THREE.LatheGeometry(prof.reverse(), 96), M.feutre, chapIn); calotte.scale.z = 1; // ronde : rabattue sur les yeux, l'écran du visage ne la traverse pas
    calotte.material = M.feutre.clone(); calotte.material.side = THREE.DoubleSide;
    // le pli du dessus : une gouttière au milieu de la calotte
    const pli = mk(new THREE.CapsuleGeometry(10, 70, 4, 12), M.ruban.clone(), chapIn, 0, 70, -4); pli.rotation.x = Math.PI / 2; pli.scale.set(1, 1, 0.35); pli.material.color.set('#6E4528');
    const ruban = mk(new THREE.CylinderGeometry(100, 100.5, 15, 96, 1, true), M.ruban, chapIn, 0, 9, 0); ruban.material.side = THREE.DoubleSide;
    // le bord : un anneau, relevé sur les côtés, un peu abaissé devant et derrière
    const s = new THREE.Shape(); s.absellipse(0, 0, 182, 158, 0, Math.PI * 2, false, 0);
    const h = new THREE.Path(); h.absellipse(0, 0, 92, 92, 0, Math.PI * 2, true, 0); s.holes.push(h);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 3.5, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.6, bevelSegments: 2, curveSegments: 160 });
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), u = Math.abs(x) / 182, w = Math.abs(z) / 158;
      pos.setY(i, pos.getY(i) + 46 * Math.pow(Math.max(0, u - 0.45) / 0.55, 2.2) - 9 * w * w);
    }
    geo.computeVertexNormals();
    const bord = mk(geo, M.feutre, chapIn, 0, 0, 0);
    bord.material = M.feutre.clone(); bord.material.side = THREE.DoubleSide;
  }
  /* --- la casquette d'ouvrier (gavroche), sur la tête --- */
  const gav = g0(skull, 0, 140, 0), gavIn = grp(gav);
  {
    const c = mk(new THREE.SphereGeometry(102, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.tweed, gavIn, 0, 0, -4); c.scale.set(1, 0.42, 0.94);
    mk(new THREE.CylinderGeometry(98, 98, 12, 48, 1, true), M.tweedF, gavIn, 0, -2, -4).scale.z = 0.94;
    const v = mk(new THREE.CylinderGeometry(84, 84, 5, 40, 1, false, -1.1, 2.2), M.tweedF, gavIn, 0, -6, 30); v.rotation.x = 0.2;
    mk(new THREE.SphereGeometry(9, 16, 10), M.tweedF, gavIn, 0, 42, -4).scale.y = 0.6;
    // les coutures des pans
    for (let k = 0; k < 4; k++) { const t = mk(new THREE.TorusGeometry(100, 1.2, 4, 40, Math.PI / 2), M.tweedF, gavIn, 0, 0, -4); t.rotation.set(0, (k * Math.PI) / 2, Math.PI / 2); t.scale.set(0.42, 1, 0.94); }
    gavIn.rotation.set(0.08, 0, -0.06);
  }
  /* --- le ceinturon et l'étui, sur le bassin --- */
  const ceint = g0(hips);
  {
    const b = mk(new THREE.TorusGeometry(53, 6, 10, 48), M.cuir, ceint, 0, 6, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 0.72, 1.6);
    rbox(22, 16, 5, 3, M.laiton, ceint, 0, 6, 39);
    for (let k = 0; k < 6; k++) { const a = -0.3 - k * 0.32; mk(new THREE.CylinderGeometry(2.4, 2.4, 9, 8), M.laiton, ceint, Math.sin(a) * 54, 6, Math.cos(a) * 38); } // les cartouches
    const etui = rbox(22, 64, 15, 6, M.cuir, ceint, 64, -30, 2); etui.rotation.z = 0.1;
    rbox(23, 6, 16, 2, M.cuirF, ceint, 62, 2, 2).rotation.z = 0.1;
    rbox(2, 56, 1, 0.5, M.couture, ceint, 64, -30, 10).rotation.z = 0.1;
  }
  /* --- le colt : origine au pontet, le canon vers +x, la crosse vers -y --- */
  const colt = g0(scene), coltIn = grp(colt);
  {
    rbox(34, 20, 9, 3, M.acier, coltIn, 4, 11, 0);
    const bar = mk(new THREE.CylinderGeometry(8.5, 8.5, 17, 6), M.acier, coltIn, 8, 13, 0); bar.rotation.z = Math.PI / 2;
    const can = mk(new THREE.CylinderGeometry(3.8, 3.8, 50, 14), M.acier, coltIn, 42, 16, 0); can.rotation.z = Math.PI / 2;
    mk(new THREE.CylinderGeometry(2.2, 2.2, 42, 10), M.acier, coltIn, 38, 10.5, 0).rotation.z = Math.PI / 2;
    rbox(2.5, 4, 2, 0.8, M.acier, coltIn, 64, 20.5, 0);
    rbox(6, 10, 5, 2, M.acier, coltIn, -13, 22, 0).rotation.z = -0.5;
    const cr = rbox(13, 32, 9.5, 5, M.crosse, coltIn, -13, -7, 0); cr.rotation.z = 0.38;
    const pont = mk(new THREE.TorusGeometry(6.5, 1.5, 6, 18, Math.PI), M.acier, coltIn, 2, 3, 0); pont.rotation.z = Math.PI;
    mk(new THREE.TorusGeometry(10, 0.8, 6, 24), M.laiton, coltIn, 8, 13, 0).rotation.y = Math.PI / 2;
    coltIn.scale.setScalar(1.6);
  }
  const BOUT = V(67, 16, 0).multiplyScalar(1.6); // le bout du canon, dans le repère du colt
  // l'éclair et la fumée, dans le repère de la scène
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,235,1)'); gr.addColorStop(0.25, 'rgba(255,214,110,0.95)'); gr.addColorStop(0.6, 'rgba(255,140,40,0.35)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, toneMapped: false }));
  flash.visible = false; scene.add(flash);
  const fumee = grp(scene); fumee.visible = false;
  const fumeeM = new THREE.MeshBasicMaterial({ color: 0xf4efe6, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
  for (const [dx, ph, r] of [[0, 0, 3.4], [4, 1.7, 2.6]]) {
    const pts = []; for (let i = 0; i <= 14; i++) { const y = i * 7; pts.push(V(dx + Math.sin(i * 0.8 + ph) * (2 + i * 0.7), y, Math.cos(i * 0.6 + ph) * 3)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 6), fumeeM); m.castShadow = false; fumee.add(m);
  }
  /* --- les bottes : la tige sur le tibia, le pied, le talon, l'éperon --- */
  const bottes = [];
  for (const k of ['L', 'R']) {
    const l = legs[k];
    const tige = g0(l.shin); bottes.push(tige);
    mk(new THREE.CylinderGeometry(25, 23, 38, 28), M.cuir, tige, 0, -19, 2);
    const ourlet = mk(new THREE.TorusGeometry(25, 2.6, 6, 28), M.cuirF, tige, 0, 0, 2); ourlet.rotation.x = Math.PI / 2;
    rbox(2, 30, 1, 0.5, M.couture, tige, 0, -18, 26.5);
    const pied = g0(l.foot); bottes.push(pied);
    rbox(83, 43, 111, 17, M.cuir, pied, 0, 22.5, 12); // le pied entier, sous le cuir (aucun blanc ne dépasse)
    rbox(60, 8, 30, 3, M.cuirF, pied, 0, 43, 50); // le cou-de-pied, une couture plus sombre
    rbox(52, 14, 26, 4, M.cuirF, pied, 0, 6, -30);
    rbox(82, 5, 108, 2, M.cuirF, pied, 0, 2.5, 12);
    const ep = grp(pied, 0, 14, -46);
    mk(new THREE.TorusGeometry(40, 2, 6, 32, Math.PI), M.argent, ep, 0, 0, 30).rotation.set(Math.PI / 2, 0, 0);
    for (let i = 0; i < 8; i++) { const r = mk(new THREE.BoxGeometry(2.4, 18, 2.4), M.argent, ep, 0, 0, -8); r.rotation.x = (i * Math.PI) / 8; r.position.z = -8; r.rotation.order = 'YXZ'; }
  }
  /* --- la guitare : origine au centre de la caisse, le manche vers -x, la table vers +z --- */
  // v8 (Adrien, 03/12/2026 : « son bras casse dans la guitare, ce n'est pas possible ») : la guitare passe de 1,25 à 0,88 ;
  // avec ses bras courts et épais, c'est la seule taille où le bras droit passe au-dessus de la caisse sans la traverser
  // (pose cherchée au calcul : coude levé au-dessus du bord, pince devant les cordes, gratte de ±22 sans contact)
  const GS = 0.88;
  const faireGuitare = (guitIn) => {
    const corps = [M.eclisse, M.table, M.eclisse];
    mk(new THREE.CylinderGeometry(46, 46, 16, 48), corps, guitIn, 24, 0, 0).rotation.x = Math.PI / 2;
    mk(new THREE.CylinderGeometry(36, 36, 16, 48), corps, guitIn, -30, 0, 0).rotation.x = Math.PI / 2;
    rbox(30, 52, 16, 4, M.table, guitIn, -4, 0, 0);
    mk(new THREE.CircleGeometry(13, 32), M.rosace, guitIn, -4, 0, 8.3);
    mk(new THREE.TorusGeometry(15.5, 1.3, 6, 32), M.eclisse, guitIn, -4, 0, 8.2);
    rbox(8, 30, 3, 1, M.touche, guitIn, 36, 0, 9);
    rbox(124, 13, 9, 3, M.manche, guitIn, -118, 0, 4);
    rbox(118, 11.5, 2.4, 1, M.touche, guitIn, -116, 0, 9.4);
    const tete = rbox(36, 19, 6, 3, M.manche, guitIn, -194, 0, 2); tete.rotation.y = 0.14;
    for (const [x, y] of [[-184, 1], [-194, 1], [-204, 1], [-184, -1], [-194, -1], [-204, -1]]) mk(new THREE.CylinderGeometry(2.2, 2.2, 8, 8), M.argent, guitIn, x, y * 13, 2);
    for (let i = 0; i < 6; i++) mk(new THREE.BoxGeometry(212, 0.8, 0.8), M.corde, guitIn, -71, -4.5 + i * 1.8, 11.2);
    guitIn.scale.setScalar(GS);
  };
  const guit = g0(chest), guitIn = grp(guit); faireGuitare(guitIn);
  const sangle = new THREE.Mesh(new THREE.BufferGeometry(), M.cuirF); sangle.visible = false; sangle.castShadow = false; chest.add(sangle);
  // ses deux places, dans le repère du buste : en position de jeu, et dans le dos (le manche dépasse au-dessus de l'épaule droite)
  const GUIT = {
    jeu: { p: V(45.2, 45.73, 63.28), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, 0.59, -0.62)) }, // v8 : tournée vers nous, le manche qui avance
    dos: { p: V(0, 52, -86), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, -0.85)) },
  };
  /* --- la chaise : dans le repère de Tino (elle bascule avec lui) ; l'assise à la hauteur du banc du pupitre --- */
  const ZAV = 30, ZAR = -84; // les pieds avant et arrière (z)
  const faireChaise = (chaiseIn) => {
    rbox(112, 8, ZAV - ZAR + 12, 3, M.bois, chaiseIn, 0, 42.5, (ZAV + ZAR) / 2);
    for (const x of [-48, 48]) for (const z of [ZAV, ZAR]) mk(new THREE.CylinderGeometry(4.6, 4, 40, 10), M.boisF, chaiseIn, x, 19, z);
    for (const x of [-48, 48]) mk(new THREE.CylinderGeometry(4.4, 4.6, 124, 10), M.boisF, chaiseIn, x, 106, ZAR - 4);
    for (const y of [104, 134, 162]) rbox(104, 12, 5, 2, M.bois, chaiseIn, 0, y, ZAR - 4);
    for (const x of [-48, 48]) rbox(4, 4, ZAV - ZAR, 1.5, M.boisF, chaiseIn, x, 14, (ZAV + ZAR) / 2);
  };
  const chaise = g0(root), chaiseIn = grp(chaise); faireChaise(chaiseIn);
  // la même, posée dans le décor (p.chaiseL : elle attend Tino à l'écran en (chGx, chGy), tournée de chYaw)
  const chaiseL = g0(scene), chaiseLIn = grp(chaiseL); faireChaise(chaiseLIn);

  /* --- l'atelier des années 1920 (reel « Hotel Quedo », v3) : tout est posé dans le décor, en coordonnées d'écran --- */
  const D = { papier: mat('#F3E7CC', { roughness: 0.9 }), rose: mat('#F0A2B2', { roughness: 0.45 }), roseF: mat('#D97C92', { roughness: 0.5 }),
    noir: mat('#1B1512', { roughness: 0.4 }), fer: mat('#2E2C30', { roughness: 0.35, metalness: 0.7 }), lame: mat('#D9DDE2', { roughness: 0.2, metalness: 0.95 }),
    or: mat('#E2B341', { roughness: 0.25, metalness: 0.9 }), jaune: mat('#F2B43E', { roughness: 0.45 }) };
  const placerEcran = (g, gx, gy, s, yaw = 0) => { g.position.set(gx - W / 2, H / 2 - gy, 0); g.scale.setScalar(s); g.rotation.set(0, yaw * D2R, 0); };
  // la guitare sur son trépied
  const pied = g0(scene), piedIn = grp(pied);
  {
    const gg = grp(piedIn, 0, 16.5 + 70 * GS, 8); faireGuitare(gg); gg.rotation.set(-0.14, 0.2, -Math.PI / 2); // le manche vers le haut, un peu penchée
    for (const a of [0, 2.1, 4.2]) { const l = mk(new THREE.CylinderGeometry(2.6, 2.6, 70, 8), D.fer, piedIn, Math.sin(a) * 20, 30, Math.cos(a) * 20 - 6); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); }
    rbox(70, 6, 22, 3, D.fer, piedIn, 0, 58, 10); mk(new THREE.CylinderGeometry(2.6, 2.6, 190, 8), D.fer, piedIn, 0, 110, -12);
    rbox(30, 6, 10, 3, D.fer, piedIn, 0, 204, -6);
  }
  const o2 = {}; // ce que les autres blocs partagent (la feuille du calendrier)
  // le calendrier planté au mur par un couteau : une planche, une feuille de 1925, des croix
  const cal = g0(scene), calIn = grp(cal);
  const calTex = canvasTex(256, 300, () => {});
  let calN = -1;
  // une case du calendrier : son centre sur la feuille (pixels de la texture, 256 × 300)
  const caseCal = (d) => { const k = d + 2; return [22 + (k % 7) * 35, 106 + Math.floor(k / 7) * 38]; };
  // les deux traits de la croix du jour d, en pixels de la texture
  const traitsCal = (d) => { const [x, y] = caseCal(d); return [[[x - 12, y - 14], [x + 12, y + 12]], [[x + 12, y - 14], [x - 12, y + 12]]]; };
  // v10 (reel « Hotel Quedor », Adrien : « il commence à gribouiller sur son calendrier parce qu'il en peut plus ») : un
  // gribouillis rageur qui couvre toute la feuille, en zigzags, ligne après ligne (déterministe), en pixels de la texture
  const GRI = Array.from({ length: 97 }, (_, i) => {
    const r = (k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
    const ligne = Math.floor(i / 8), sens = ligne % 2 ? -1 : 1, u = (i % 8) / 7;
    return [128 + sens * (u - 0.5) * 206 + (r(1) - 0.5) * 34, 92 + ligne * 16 + (i % 2) * 24 + (r(2) - 0.5) * 14];
  });
  const pointGri = (f) => { const x = Math.max(0, Math.min(1, f)) * (GRI.length - 1), i = Math.min(GRI.length - 2, Math.floor(x)), k = x - i;
    return [GRI[i][0] + (GRI[i + 1][0] - GRI[i][0]) * k, GRI[i][1] + (GRI[i + 1][1] - GRI[i][1]) * k]; };
  const dessinCal = (n, gri = 0) => calTex.userData.redraw((g) => {
    g.fillStyle = '#F3E7CC'; g.fillRect(0, 0, 256, 300);
    g.fillStyle = '#7A2A1E'; g.fillRect(0, 0, 256, 58);
    g.fillStyle = '#F3E7CC'; g.font = '800 40px Outfit, sans-serif'; g.textAlign = 'center'; g.fillText('1925', 128, 44);
    g.fillStyle = '#3A2A1E'; g.font = '700 17px Inter, sans-serif';
    'LMMJVSD'.split('').forEach((d, i) => g.fillText(d, 22 + i * 35, 80));
    g.font = '600 19px Inter, sans-serif';
    for (let d = 1; d <= 31; d++) {
      const k = d + 2, x = 22 + (k % 7) * 35, y = 112 + Math.floor(k / 7) * 38;
      g.fillStyle = '#3A2A1E'; g.fillText(String(d), x, y);
      // n fractionnaire : les jours ≤ n sont barrés, le suivant se barre trait par trait (v7 : il trace vraiment la croix)
      const f = Math.max(0, Math.min(1, n - (d - 1)));
      if (f > 0) {
        g.strokeStyle = '#B3123E'; g.lineWidth = 6; g.lineCap = 'round';
        traitsCal(d).forEach(([[x0, y0], [x1, y1]], j) => { const k = Math.max(0, Math.min(1, f * 2 - j)); if (k > 0) { g.beginPath(); g.moveTo(x0, y0 - 6); g.lineTo(x0 + (x1 - x0) * k, y0 - 6 + (y1 - y0) * k); g.stroke(); } });
      }
    }
    if (gri > 0.001) { // le gribouillis, jusqu'où la pince est arrivée
      const x = Math.min(1, gri) * (GRI.length - 1), m = Math.floor(x);
      g.strokeStyle = '#B3123E'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(GRI[0][0], GRI[0][1]); for (let i = 1; i <= m; i++) g.lineTo(GRI[i][0], GRI[i][1]);
      const [px, py] = pointGri(gri); g.lineTo(px, py); g.stroke();
    }
  });
  {
    rbox(170, 220, 10, 4, M.bois, calIn, 0, 250, -24);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(146, 172), new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.9 })); f.position.set(0, 236, -18.5); calIn.add(f);
    o2.feuille = f;
    const cou = grp(calIn, 6, 340, -10); cou.rotation.set(0.6, 0, -0.35); // le couteau, planté en biais au-dessus de la feuille
    rbox(8, 46, 2, 1, D.lame, cou, 0, -14, 0); mk(new THREE.CylinderGeometry(5, 5.5, 34, 10), D.noir, cou, 0, 26, 0); rbox(16, 4, 6, 1.5, D.lame, cou, 0, 8, 0);
  }
  // l'établi : le cahier ouvert, le crayon, la tirelire en cochon, la pièce
  const eta = g0(scene), etaIn = grp(eta);
  const cochon = grp(etaIn, 38, 136, 4); cochon.userData.base = 1.45;
  {
    rbox(156, 12, 90, 4, M.bois, etaIn, 0, 124, 0); // à hauteur de sa poitrine : ses bras sont courts
    for (const x of [-66, 66]) for (const z of [-34, 34]) mk(new THREE.CylinderGeometry(4.5, 4, 120, 8), M.boisF, etaIn, x, 59, z);
    rbox(140, 6, 74, 2, M.boisF, etaIn, 0, 36, 0);
    const lig = canvasTex(128, 160, (g) => { g.fillStyle = '#F3E7CC'; g.fillRect(0, 0, 128, 160); g.strokeStyle = 'rgba(60,40,30,0.55)'; g.lineWidth = 3; for (let y = 22; y < 160; y += 18) { g.beginPath(); g.moveTo(12, y); g.lineTo(12 + 40 + ((y * 7) % 60), y); g.stroke(); } });
    for (const s of [-1, 1]) { const pg = new THREE.Mesh(new THREE.PlaneGeometry(36, 46), new THREE.MeshStandardMaterial({ map: lig, roughness: 0.9 })); pg.rotation.set(-Math.PI / 2 + 0.06, 0, s * 0.08); pg.position.set(-34 + s * 18.5, 131.5, 14); etaIn.add(pg); }
    rbox(76, 2, 50, 1, mat('#5A3A2A'), etaIn, -34, 130.6, 14);
    mk(new THREE.CylinderGeometry(1.8, 1.8, 44, 6), D.jaune, etaIn, -4, 133, 26).rotation.set(Math.PI / 2, 0, 0.5);
    // le cochon, de profil, le groin vers la droite
    const corps = mk(new THREE.SphereGeometry(27, 24, 18), D.rose, cochon, 0, 22, 0); corps.scale.set(1.3, 1, 1);
    mk(new THREE.CylinderGeometry(10, 11, 10, 18), D.roseF, cochon, 36, 24, 0).rotation.z = Math.PI / 2;
    for (const z of [-4, 4]) mk(new THREE.SphereGeometry(2, 8, 6), D.noir, cochon, 41.5, 25, z);
    for (const z of [-11, 11]) { const o2 = mk(new THREE.ConeGeometry(7, 12, 10), D.roseF, cochon, 20, 45, z); o2.rotation.z = -0.4; }
    for (const z of [-12, 12]) mk(new THREE.SphereGeometry(2.6, 8, 6), D.noir, cochon, 26, 32, z * 1.05);
    for (const x of [-18, 16]) for (const z of [-12, 12]) mk(new THREE.CylinderGeometry(5, 5, 12, 10), D.roseF, cochon, x, 2, z);
    rbox(16, 3, 4, 1, D.noir, cochon, -2, 49, 0);
    mk(new THREE.TorusGeometry(5, 1.6, 6, 14, Math.PI * 1.5), D.roseF, cochon, -37, 28, 0);
  }
  const piece = g0(scene); mk(new THREE.CylinderGeometry(12, 12, 3.2, 24), D.or, piece).rotation.x = Math.PI / 2;
  // le boulet du bagnard : la boule au sol, la chaîne jusqu'à la cheville gauche
  const boulet = g0(scene); mk(new THREE.SphereGeometry(24, 24, 18), D.fer, boulet, 0, 24, 0);
  const bracelet = g0(legs.L.shin); mk(new THREE.TorusGeometry(24, 4, 8, 24), D.fer, bracelet, 0, -30, 2).rotation.x = Math.PI / 2;
  const chaine = new THREE.Mesh(new THREE.BufferGeometry(), D.fer); chaine.visible = false; scene.add(chaine);
  const maillons = Array.from({ length: 14 }, (_, i) => { const m = mk(new THREE.TorusGeometry(5, 1.6, 6, 12), D.fer, scene); m.visible = false; return m; });
  // le lasso (v7) : la boucle du câble tourne au-dessus de sa main droite ; une corde la relie à la pince
  const cordeM = new THREE.MeshStandardMaterial({ color: col('#3C2A1E'), roughness: 0.6 });
  const lassoG = g0(scene), boucle = mk(new THREE.TorusGeometry(70, 3.4, 8, 64), cordeM, lassoG); boucle.castShadow = false;
  const corde = new THREE.Mesh(new THREE.BufferGeometry(), cordeM); corde.visible = false; scene.add(corde);
  const boucleV = new THREE.Mesh(new THREE.BufferGeometry(), cordeM); boucleV.visible = false; scene.add(boucleV); // v8 : la vraie boucle, déformée à chaque image
  const honda = mk(new THREE.SphereGeometry(10, 12, 10), cordeM, scene); honda.visible = false;
  // le souffle : quatre bouffées qui sortent de sous l'écran du visage, vers l'avant
  const bouf = Array.from({ length: 4 }, () => { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, toneMapped: false })); s2.visible = false; skull.add(s2); return s2; });

  const T = { a: V(), b: V(), c: V(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), m: new THREE.Matrix4(), e: new THREE.Euler() };
  const PASSE = [0, 0, 0, 0, 0, 0, 0, 0];
  const o = {};
  o.actif = (p) => p.chap > 0.001 || p.gav > 0.001 || p.ceint > 0.001 || p.colt > 0.001 || p.bottes > 0.001 || p.guit > 0.001 || p.chaise > 0.001 || p.fumee > 0.001 || p.flash > 0.001
    || p.chaiseL > 0.001 || p.guitPied > 0.001 || p.cal > 0.001 || p.etabli > 0.001 || p.boulet > 0.001 || p.bouffee > 0.001 || p.piece > 0.001 || p.lasso > 0.001;
  o.cacher = () => { for (const g of tous) g.visible = false; flash.visible = fumee.visible = sangle.visible = chaine.visible = corde.visible = boucleV.visible = honda.visible = false; for (const m of maillons) m.visible = false; for (const b of bouf) b.visible = false; o.vu = false; };
  o.basculer = (p) => {
    // q0 : l'orientation sans bascule ; la bascule se fait autour du bout des pieds arrière de la chaise, dans le repère de Tino
    const s = p.s, q0 = T.q.copy(root.quaternion), qb = T.q2.setFromAxisAngle(V(1, 0, 0), -p.bascule * D2R);
    const piv = V(0, 0, ZAR * (p.chaiseS || 1));
    const p0 = piv.clone().applyQuaternion(q0).multiplyScalar(s);
    root.quaternion.multiply(qb);
    const p1 = piv.clone().applyQuaternion(root.quaternion).multiplyScalar(s);
    root.position.add(p0.sub(p1));
  };
  o.placer = (p) => {
    o.vu = true;
    // le chapeau
    chap.visible = p.chap > 0.001;
    if (chap.visible) {
      const d = p.chapBas;
      chapIn.position.set(0, -38 * d + p.chapY, 16 * d);
      chapIn.rotation.set(0.3 * d, p.chapTour * D2R, p.chapRz * D2R);
      chapIn.scale.setScalar(p.chap);
    }
    gav.visible = p.gav > 0.001;
    if (gav.visible) { gavIn.position.set(p.gavX, p.gavY, 0); gavIn.rotation.set(0.08, 0, -0.06 + p.gavRz * D2R); gavIn.scale.setScalar(p.gav); }
    ceint.visible = p.ceint > 0.001; if (ceint.visible) ceint.scale.setScalar(Math.max(0.001, p.ceint));
    for (const b of bottes) b.visible = p.bottes > 0.5;
    // le colt : dans l'étui ou dans la pince droite
    colt.visible = p.colt > 0.001;
    if (colt.visible) {
      root.updateMatrixWorld(true);
      // dans l'étui : le canon vers le bas, la crosse vers l'arrière, la crosse qui dépasse au-dessus de l'étui
      const mE = T.m.makeBasis(V(0.1, -1, 0).normalize(), V(-0.15, 0, -1).normalize(), V(-1, -0.1, 0.15).normalize());
      mE.setPosition(63, 8, -2); const mEw = new THREE.Matrix4().multiplyMatrices(hips.matrixWorld, mE);
      // dans la pince : le canon dans le prolongement de l'avant-bras, la crosse vers le creux de la pince
      const ro = (p.coltTour + p.coltRecul) * D2R;
      const mM = new THREE.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, 1), V(-1, 0, 0)).premultiply(new THREE.Matrix4().makeRotationX(-ro));
      mM.setPosition(0, -4, 6); const mMw = new THREE.Matrix4().multiplyMatrices(arms.R.grip.matrixWorld, mM);
      const pa = V(), qa = new THREE.Quaternion(), sa = V(), pb = V(), qb = new THREE.Quaternion(), sb = V();
      mEw.decompose(pa, qa, sa); mMw.decompose(pb, qb, sb);
      const k = Math.max(0, Math.min(1, p.coltMain));
      colt.position.copy(pa).lerp(pb, k); colt.quaternion.copy(qa).slerp(qb, k); colt.scale.copy(sa).lerp(sb, k).multiplyScalar(Math.max(0.001, p.colt));
      colt.updateMatrixWorld(true);
    }
    // l'éclair et la fumée au bout du canon
    const bout = colt.visible ? T.a.copy(BOUT).applyMatrix4(colt.matrixWorld) : null;
    flash.visible = !!bout && p.flash > 0.01;
    if (flash.visible) { flash.position.copy(bout); flash.position.z += 20; flash.scale.setScalar(150 * p.flash * p.s); flash.material.opacity = Math.min(1, p.flash * 1.4); }
    fumee.visible = !!bout && p.fumee > 0.01;
    if (fumee.visible) {
      fumee.position.copy(bout);
      const h = Math.min(1, p.fumee), b = p.souffle;
      fumee.scale.set(p.s * (1 + 1.6 * b), p.s * (0.25 + 0.95 * h) * (1 - 0.5 * b), p.s);
      fumee.rotation.set(0, 0, -1.25 * b);
      fumeeM.opacity = 0.55 * Math.min(1, p.fumee * 2) * (1 - b);
    }
    // la guitare
    guit.visible = p.guit > 0.001;
    if (guit.visible) {
      const t = Math.max(0, Math.min(1, p.guitT)), e = t * t * (3 - 2 * t);
      guit.position.copy(GUIT.dos.p).lerp(GUIT.jeu.p, e);
      guit.position.x += 120 * Math.sin(Math.PI * e); guit.position.y += 26 * Math.sin(Math.PI * e); // elle passe par son côté droit
      guit.quaternion.copy(GUIT.dos.q).slerp(GUIT.jeu.q, e);
      // portée à la main gauche, par le manche, la caisse en bas, la table vers l'extérieur (il arrive en marchant)
      if (p.guitMain > 0.001) {
        chest.updateMatrixWorld(true); arms.L.hand.updateMatrixWorld(true);
        const gp = chest.worldToLocal(arms.L.grip.getWorldPosition(T.a));
        const nx = V(-0.18, -0.98, 0.04).normalize(), nz = V(-0.96, 0, 0.28).normalize(), ny = V().crossVectors(nz, nx).normalize(); nz.crossVectors(nx, ny);
        const qm = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(nx, ny, nz));
        const pm = gp.clone().sub(V(-78 * GS, 0, 4).applyQuaternion(qm)); // le creux de la pince tient le manche près du talon
        const k = Math.max(0, Math.min(1, p.guitMain));
        guit.position.lerp(pm, k); guit.quaternion.slerp(qm, k);
      }
      guit.scale.setScalar(p.guit);
      guit.updateMatrix();
      // la sangle : du bout de la caisse à l'épaule gauche, puis au talon du manche
      const A = V(70 * GS, 0, -8).applyMatrix4(guit.matrix), Bm = V(-60 * GS, 0, -6).applyMatrix4(guit.matrix);
      const crv = new THREE.CatmullRomCurve3([A, V(A.x * 0.4 - 20, A.y + 40, -58), V(-50, 132, -18), V(-66, 126, 26), Bm]);
      sangle.geometry.dispose(); sangle.geometry = new THREE.TubeGeometry(crv, 40, 3.2, 6); sangle.visible = p.guit > 0.5 && p.guitMain < 0.5;
    } else sangle.visible = false;
    // la chaise
    chaise.visible = p.chaise > 0.001;
    if (chaise.visible) { chaise.position.set(0, 0, 0); chaiseIn.scale.set(p.chaise, p.chaise, p.chaise); }
    chaiseL.visible = p.chaiseL > 0.001; if (chaiseL.visible) { placerEcran(chaiseL, p.chGx, p.chGy, p.decorS, p.chYaw); chaiseLIn.scale.setScalar(p.chaiseL); }
    pied.visible = p.guitPied > 0.001; if (pied.visible) { placerEcran(pied, p.pdGx, p.pdGy, p.decorS, -18); piedIn.scale.setScalar(p.guitPied); }
    cal.visible = p.cal > 0.001;
    if (cal.visible) { placerEcran(cal, p.calGx, p.calGy, p.decorS, 14); calIn.scale.setScalar(p.cal); const n = Math.round(p.calX * 200) / 200, gr = Math.round(p.calGri * 600) / 600, cle = n + '|' + gr; if (cle !== calN) { calN = cle; dessinCal(n, gr); } }
    eta.visible = p.etabli > 0.001;
    if (eta.visible) { placerEcran(eta, p.etGx, p.etGy, p.decorS, -10); etaIn.scale.setScalar(p.etabli); { const k = cochon.userData.base; cochon.scale.set(k * p.cochon, k * p.cochon * (2 - p.cochon), k * p.cochon); } }
    // la pièce : de la pince droite jusqu'à la fente du cochon, en cloche
    piece.visible = p.piece > 0.001 && p.piece < 0.999;
    if (piece.visible) {
      eta.updateMatrixWorld(true); arms.L.hand.updateMatrixWorld(true);
      const a = arms.L.grip.getWorldPosition(T.a), b = cochon.localToWorld(T.b.set(-2, 52, 0)), f = p.piece; // de la pince gauche (l'établi est à sa gauche)
      piece.position.copy(a).lerp(b, f); piece.position.y += Math.sin(Math.PI * f) * 40 * p.s;
      piece.scale.setScalar(p.decorS); piece.rotation.set(0, 0, f * 9);
    }
    // le boulet et sa chaîne (une courbe qui pend quand elle est lâche, tendue au-delà de boL)
    boulet.visible = bracelet.visible = chaine.visible = p.boulet > 0.001;
    if (boulet.visible) {
      placerEcran(boulet, p.boGx, p.boGy, p.decorS);
      legs.L.foot.updateMatrixWorld(true);
      const A2 = legs.L.foot.localToWorld(T.a.set(0, 22, -16)), B2 = T.b.set(boulet.position.x, boulet.position.y + 30 * p.decorS, boulet.position.z);
      const d = A2.distanceTo(B2), L = p.boL * p.decorS, mou = Math.max(0, L - d);
      const M2 = A2.clone().lerp(B2, 0.5); M2.y -= mou * 0.6; M2.y = Math.max(M2.y, Math.min(A2.y, B2.y) - 40 * p.decorS);
      const crv = new THREE.QuadraticBezierCurve3(A2.clone(), M2, B2.clone());
      chaine.geometry.dispose(); chaine.geometry = new THREE.TubeGeometry(crv, 30, 1.8 * p.decorS, 6);
      maillons.forEach((m, i) => { const u = (i + 0.5) / maillons.length, q = crv.getPoint(u), tg = crv.getTangent(u); m.visible = true; m.position.copy(q); m.quaternion.setFromUnitVectors(V(0, 0, 1), tg); m.rotateZ(i % 2 ? Math.PI / 2 : 0); m.scale.setScalar(p.decorS); });
    } else for (const m of maillons) m.visible = false;
    // le lasso. v8 (Adrien : « plus grand, qu'il tourne vraiment autour de lui, visible, stylé, très réaliste ») : une grande
    // boucle (rayon 235, lassoR la resserre au lancer) qui tourne à plat au-dessus de son chapeau, inclinée vers nous pour
    // qu'on la voie en ellipse ; elle n'est pas un cercle parfait (elle ondule et se déforme en tournant, comme une vraie
    // corde) ; le nœud coulant (honda) fait le tour, et la corde va de la pince au nœud en pendant un peu
    lassoG.visible = false;
    corde.visible = boucleV.visible = honda.visible = p.lasso > 0.001;
    if (corde.visible) {
      arms.R.hand.updateMatrixWorld(true);
      const main = arms.R.grip.getWorldPosition(T.a).clone(), a = p.lassoA * D2R, s = p.s * p.lasso, R = 235 * s * (p.lassoR || 1);
      const inc = 0.44, ci = Math.cos(inc), si = Math.sin(inc); // l'inclinaison du plan de la boucle vers la caméra
      const c = V(main.x + Math.cos(a) * 30 * s, main.y + 95 * s, main.z + Math.sin(a) * 30 * s);
      const pt = (th) => {
        const r = R * (1 + 0.07 * Math.sin(2 * (th - a) + 0.6) + 0.04 * Math.sin(3 * th + a)), x = Math.cos(th) * r, z = Math.sin(th) * r;
        const y = 9 * s * Math.sin(th - a + 1.2) + 5 * s * Math.sin(2 * th); // elle ondule
        return V(c.x + x, c.y + y * ci + z * si, c.z - y * si + z * ci);
      };
      const pts = Array.from({ length: 72 }, (_, i) => pt((i / 72) * Math.PI * 2));
      boucleV.geometry.dispose(); boucleV.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 5.4 * s, 8, true);
      const h = pt(a + Math.PI * 0.92); // le nœud, un peu en retard sur la main
      honda.position.copy(h); honda.scale.setScalar(s);
      const mil = main.clone().lerp(h, 0.5); mil.y -= 18 * s;
      corde.geometry.dispose(); corde.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(main, mil, h), 24, 4.8 * s, 8);
    }
    // le souffle
    bouf.forEach((s2, i) => {
      const f = Math.max(0, Math.min(1, p.bouffee * 1.5 - i * 0.16));
      s2.visible = p.bouffee > 0.001 && f > 0 && f < 1;
      if (s2.visible) { s2.position.set(10 + 46 * f, 22 - 8 * f, 84 + 52 * f); s2.scale.setScalar(22 + 40 * f); s2.material.opacity = 0.95 * Math.sin(Math.PI * f); }
    });
  };
  o.canon = (screen) => (colt.visible ? screen(colt, BOUT) : null);
  /** Avant les bras : place le calendrier (la main gauche peut viser sa feuille). */
  o.avantBras = (p) => {
    o.calPret = p.cal > 0.001;
    if (!o.calPret) return;
    cal.visible = true; placerEcran(cal, p.calGx, p.calGy, p.decorS, 14); calIn.scale.setScalar(p.cal); cal.updateMatrixWorld(true);
  };
  /** Le point de la feuille où va la pointe de la pince : le trait en cours de la croix du jour floor(calX) + 1, levé de
      calLev (unités) quand il ne trace pas. */
  const pointeCal = (p, out) => {
    const d = Math.floor(p.calX + 1e-6) + 1, f = p.calX - (d - 1), tr = traitsCal(d);
    const j = f < 0.5 ? 0 : 1, k = Math.max(0, Math.min(1, f * 2 - j)), [[x0, y0], [x1, y1]] = tr[j];
    let x = x0 + (x1 - x0) * k, y = y0 - 6 + (y1 - y0) * k;
    if (p.calGri > 0.001) [x, y] = pointGri(p.calGri); // v10 : elle suit le bout du gribouillis
    out.set((x / 256 - 0.5) * 146, (0.5 - y / 300) * 172, 4 + p.calLev);
    return o2.feuille.localToWorld(out);
  };
  /** La main gauche va sur la feuille, au bout du trait en cours (poids p.calMain), corrigée quatre fois comme au pupitre. */
  o.viserCal = (a, p, tgt, pole, placeArm, q) => {
    const inv = T.m.copy(chest.matrixWorld).invert(), P0 = pointeCal(p, V()).applyMatrix4(inv), W0 = tgt.clone();
    for (let it = 0; it < 4; it++) { placeArm(a, q, W0, pole); a.hand.updateMatrixWorld(true); const bout = a.grip.getWorldPosition(V()).applyMatrix4(inv); W0.add(P0.clone().sub(bout)); }
    tgt.lerp(W0, Math.min(1, p.calMain)); placeArm(a, q, tgt, pole);
  };
  o.PASSE = PASSE;
  return o;
}
