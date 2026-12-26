// La caméra du kit (03/12/2026, série « Tino sur une musique ») : des angles (contre-plongée, plongée, trois-quarts,
// par-dessus l'épaule), des zooms au rythme de la musique, des secousses, des coups de fouet, une orbite autour de la scène,
// et des écrans posés dans l'espace (« le monde ») que la caméra longe ou survole.
//
// La caméra tourne autour d'un point (le pivot) qui reste au même pixel de l'image : par défaut un point de Tino (ses pieds,
// montés de camH), ou un point fixe de la scène (camFixe → 1 : camGx, camGy en pixels d'écran, camGz en profondeur).
// Elle voit la scène 3D (Tino, son sol, son ombre, ses accessoires, les objets 3D du décor, les autres Tino) et les éléments
// DOM marqués data-espace (les écrans du monde) ou data-camera (une couche de décor). Les sous-titres ne la suivent jamais.
//
// Ses paramètres sont dans P (jeu.js), tous neutres : à 0, l'image est exactement celle d'avant la caméra (au pixel près).
//   camYaw   degrés : la caméra tourne autour du pivot (> 0 : elle passe à droite de l'image)
//   camPitch degrés : > 0 plongée (vu d'au-dessus), < 0 contre-plongée (vu d'en bas)
//   camRoll  degrés : l'image penche (plan « débullé »)
//   camFoc   0 → 1 : de la longue focale du kit (24°) au grand angle (62°) ; la caméra s'approche d'autant, le plan du pivot
//                    garde sa taille, mais la perspective se creuse
//   camZoom  0 = rien, 0,5 = 1,5 fois plus grand autour du pivot (la caméra avance) ; camPunch s'y ajoute (les coups de zoom
//            au temps, g.zoomAuTemps : un paramètre à part, pour qu'ils se posent sur un plan sans le défaire)
//   camH     la hauteur du pivot au-dessus de ses pieds, en unités du robot (multipliées par s) : 0 = ses pieds, 380 = sa tête
//   camFixe  0 → 1 : du pivot sur Tino au point fixe (camGx, camGy, camGz) : on tourne autour de la scène, plus de Tino
//   camDx, camDy  pixels : la scène glisse dans l'image (un travelling : le pivot se déplace d'autant à l'écran)
//   camSecousse   0 → 1 : la caméra tremble (jeu.js en fait des petites rotations, déterministes, fonction du temps)
//   camFlou  pixels : flou de bougé (coup de fouet), sur le canevas et sur les écrans du monde
//   esp      les écrans du monde : esp[nom] = { x, y, z, rx, ry, rz, s, o } pour l'élément data-espace="nom" (g.ecran)
// Tout est une fonction du temps (gsap, comme le reste de P) : rien n'est cumulé d'une image à l'autre.
import * as THREE from '../../../lib/three/build/three.module.min.js';

const D2R = Math.PI / 180;
const FOV0 = 24, FOV1 = 62;
const CLES = ['camYaw', 'camPitch', 'camRoll', 'camFoc', 'camZoom', 'camPunch', 'camDx', 'camDy'];

/** Les angles de la série, en paramètres de caméra. `place` : où mettre Tino pour que le plan marche. */
export const ANGLES = {
  face: { cam: { camYaw: 0, camPitch: 0, camRoll: 0, camFoc: 0, camZoom: 0, camH: 0 } },
  // vu d'en bas, la caméra au ras du sol, tout près, au grand angle : les pieds grossissent, la tête domine l'image
  'contre-plongee': { cam: { camYaw: -10, camPitch: -19, camRoll: 0, camFoc: 1, camZoom: 0.22, camH: 280 } },
  // vu d'au-dessus : on voit le dessus de sa tête, son ombre au sol en entier, il paraît plus petit
  plongee: { cam: { camYaw: 6, camPitch: 38, camRoll: 0, camFoc: 0.45, camZoom: 0, camH: 200 } },
  // la caméra décalée de 38° : la scène prend du volume (côté : 1 à droite, -1 à gauche)
  'trois-quarts': { cam: { camYaw: 38, camPitch: 7, camRoll: 0, camFoc: 0.25, camZoom: 0, camH: 200 } },
  // en profil perdu, derrière son épaule : on voit l'épaule, le côté de la tête et le bord de la visière (jamais le dos entier),
  // Tino en grand dans un coin bas, l'écran au-delà. côté 1 : Tino en bas à droite, il regarde vers la gauche de l'image.
  'par-dessus-l-epaule': { cam: { camYaw: 118, camPitch: 12, camRoll: 0, camFoc: 0.5, camZoom: 0, camH: 330 }, place: { gx: 790, gy: 2010, s: 2.1 } },
};

const neutre = (q, f) => CLES.every((k) => Math.abs((q[k] || 0) * f) < 1e-6);
const mix = (a, b, k) => a + (b - a) * k;

/** Pose une caméra pour les paramètres q (f : quelle part du mouvement on prend, 1 = tout). */
function poser(cam, base, W, H, q, f) {
  const yaw = (q.camYaw || 0) * f * D2R, pitch = (q.camPitch || 0) * f * D2R, roll = (q.camRoll || 0) * f * D2R;
  const foc = Math.max(0, Math.min(1, (q.camFoc || 0) * f)), z = Math.max(0.05, 1 + ((q.camZoom || 0) + (q.camPunch || 0)) * f);
  const fov = FOV0 + (FOV1 - FOV0) * foc, D = H / 2 / Math.tan((fov / 2) * D2R);
  // le pivot, dans le monde (1 unité = 1 pixel dans le plan z = 0) : sur Tino, ou un point fixe de la scène
  const k = Math.max(0, Math.min(1, q.camFixe || 0));
  const px = mix(q.gx - W / 2, (q.camGx ?? W / 2) - W / 2, k), py = mix(H / 2 - q.gy + (q.camH || 0) * q.s, H / 2 - (q.camGy ?? H / 2), k);
  const pz = k * (q.camGz || 0);
  // la caméra d'origine regarde droit devant depuis (0, 0, D0). Le vecteur du pivot vers elle : ses composantes latérales
  // gardent le pivot au même pixel (décalé de camDx, camDy), sa profondeur suit la focale, le tout raccourci par le zoom ;
  // puis il tourne autour du pivot. À 0, on retombe exactement sur la caméra d'origine.
  const R = new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, yaw, roll, 'YXZ'));
  const tx = px + (q.camDx || 0) * f, ty = py - (q.camDy || 0) * f;
  const v = new THREE.Vector3(-tx / z, -ty / z, (D - pz) / z).applyQuaternion(R);
  cam.position.set(px + v.x, py + v.y, pz + v.z);
  cam.quaternion.copy(R);
  cam.fov = fov; cam.near = base.near * ((D - pz) / z) / base.dist; cam.far = Math.max(base.far, ((D - pz) / z) * 2.5 + 2000);
  cam.zoom = 1; cam.aspect = W / H;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}

/** Place la caméra de la scène pour les paramètres de Tino (après bot.apply, avant le rendu). */
export function placerCamera(stage, q) {
  const cam = stage.camera, W = stage.renderer.domElement.width, H = stage.renderer.domElement.height;
  const base = stage.cam0 || (stage.cam0 = { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov, near: cam.near, far: cam.far, dist: stage.dist });
  if (neutre(q, 1)) {
    if (stage.camBouge) { // revenir exactement à la caméra d'origine
      cam.position.copy(base.pos); cam.quaternion.copy(base.quat); cam.fov = base.fov; cam.near = base.near; cam.far = base.far; cam.zoom = 1;
      cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      stage.rigL.rotation.y = 0; stage.blob2.visible = true; stage.camBouge = false;
    }
    return;
  }
  poser(cam, base, W, H, q, 1);
  stage.camBouge = true;
  // la lumière suit la caméra autour de lui : Tino reste éclairé comme dans le kit, son ombre part du même côté de l'image
  stage.rigL.rotation.y = (q.camYaw || 0) * D2R;
  // l'ombre de contact (un ovale debout derrière ses pieds) n'a de sens que vue de face : elle s'efface quand on monte ou descend
  stage.blob2.visible = Math.abs(q.camPitch || 0) < 20;
  if (stage.blob2.visible) stage.blob2.material.opacity *= 1 - Math.abs(q.camPitch || 0) / 20;
}

/* ---------- le DOM vu par la caméra ---------- */
const _cam = new THREE.PerspectiveCamera();
const _m = { A: new THREE.Matrix4(), S: new THREE.Matrix4(), M: new THREE.Matrix4(), L: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Vector4(), n: new THREE.Vector3(), p2: new THREE.Vector3(), p3: new THREE.Vector3() };
const css = (M) => { const e = M.elements; e[2] = 0; e[6] = 0; e[10] = 1; e[14] = 0; return `matrix3d(${e.map((x) => +x.toFixed(9)).join(',')})`; }; // z ressort tel quel : la matrice reste inversible

/** Pixel (u, v) d'un élément posé à (ox, oy) → image, à travers la caméra et un placement 3D (L, en unités du monde). */
function matrice(cam, W, H, ox, oy, L) {
  _m.A.set(1, 0, 0, ox - W / 2, 0, -1, 0, H / 2 - oy, 0, 0, 1, 0, 0, 0, 0, 1);
  _m.S.set(W / 2, 0, 0, W / 2, 0, -H / 2, 0, H / 2, 0, 0, 1, 0, 0, 0, 0, 1);
  _m.M.copy(_m.S).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  if (L) _m.M.multiply(L);
  return _m.M.multiply(_m.A);
}

/**
 * La transformation CSS d'une couche de décor DOM qui suit la caméra (le plan de l'image, z = 0, vu par la caméra) :
 * `<div data-camera="0.4" style="position:absolute;left:0;top:0;width:1080px;height:1920px">` — la couche doit couvrir
 * l'image depuis son coin haut gauche. La valeur dit quelle part du mouvement elle prend (1 = collée au sol de Tino,
 * 0,3 = un fond lointain qui bouge moins). Jamais sur les sous-titres. Renvoie '' quand la caméra est neutre.
 */
export function cssCamera(stage, q, f = 1) {
  const W = stage.renderer.domElement.width, H = stage.renderer.domElement.height;
  if (neutre(q, f)) return '';
  poser(_cam, stage.cam0 || { near: stage.camera.near, far: stage.camera.far, dist: stage.dist }, W, H, q, f);
  return css(matrice(_cam, W, H, 0, 0, null));
}

/** Où est l'élément dans l'image, sans ses transformations (la somme des offsetLeft/Top jusqu'au cadre du film). */
function origine(el, cadre) {
  let x = 0, y = 0;
  for (let e = el; e && e !== cadre && e !== document.body; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  return { x, y, l: el.offsetWidth, h: el.offsetHeight };
}

/**
 * Les éléments DOM de la caméra, à chaque image (main.js) :
 *  - [data-camera="f"] : une couche de décor plein cadre, collée au plan de l'image (cssCamera) ;
 *  - [data-espace="nom"] : un écran du monde. À sa place de mise en page, il est dans le plan de l'image ; q.esp[nom]
 *    le déplace dans l'espace autour de son centre : x, y (pixels, y vers le bas), z (vers nous), rx, ry, rz (degrés),
 *    s (taille), o (opacité). La caméra le voit comme elle voit Tino. Les écrans du monde sont rangés entre eux du plus loin
 *    au plus proche ; ils restent derrière le canevas de Tino (le DOM ne passe pas entre ses pièces). Vu de dos, un écran se
 *    cache (data-deux-faces pour le garder, lu à l'envers) : pour le montrer par-dessus l'épaule, le tourner vers la caméra.
 *    Ne pas animer avec gsap la transformation de l'élément data-espace lui-même : animer ce qu'il contient.
 */
export function domCamera(stage, q) {
  const W = stage.renderer.domElement.width, H = stage.renderer.domElement.height;
  const flou = q.camFlou > 0.05 ? `blur(${q.camFlou.toFixed(2)}px)` : '';
  for (const el of document.querySelectorAll('[data-camera]')) {
    const tr = cssCamera(stage, q, el.dataset.camera === '' ? 1 : +el.dataset.camera);
    if (el.style.transform !== tr) { el.style.transformOrigin = '0 0'; el.style.transform = tr; }
    if (el.style.filter !== flou) el.style.filter = flou;
  }
  const ecrans = document.querySelectorAll('[data-espace]');
  if (!ecrans.length) return;
  const cam = stage.camera, cadre = stage.renderer.domElement.offsetParent, prof = [];
  for (const el of ecrans) {
    const e = (q.esp && q.esp[el.dataset.espace]) || {}, o = origine(el, cadre);
    const cx = o.x + o.l / 2 - W / 2, cy = H / 2 - (o.y + o.h / 2);
    // le placement autour de son centre : centre → (déplacé) · rotation · taille · centre⁻¹
    _m.q.setFromEuler(_m.e.set(-(e.rx || 0) * D2R, (e.ry || 0) * D2R, -(e.rz || 0) * D2R, 'YXZ'));
    const s = e.s ?? 1;
    _m.L.compose(_m.p.set(cx + (e.x || 0), cy - (e.y || 0), e.z || 0), _m.q, _m.s.set(s, s, s));
    _m.L.multiply(new THREE.Matrix4().makeTranslation(-cx, -cy, 0));
    // vu de dos (la caméra derrière son plan), un écran se cache, sauf data-deux-faces (il se lirait à l'envers)
    _m.n.set(0, 0, 1).applyQuaternion(_m.q); _m.p2.set(cx + (e.x || 0), cy - (e.y || 0), e.z || 0);
    const deFace = el.hasAttribute('data-deux-faces') || _m.n.dot(_m.p3.copy(cam.position).sub(_m.p2)) > 0;
    const M = matrice(cam, W, H, o.x, o.y, _m.L);
    // la profondeur de son centre, vue de la caméra (pour les ranger, et le cacher s'il passe derrière elle)
    _m.c.set(o.l / 2, o.h / 2, 0, 1).applyMatrix4(M);
    const w = _m.c.w;
    const tr = css(M);
    if (el.style.transform !== tr) { el.style.transformOrigin = '0 0'; el.style.transform = tr; }
    const vis = w > 1 && deFace ? '' : 'hidden';
    if (el.style.visibility !== vis) el.style.visibility = vis;
    const op = e.o ?? 1, ops = op >= 0.999 ? '' : op.toFixed(3);
    if (el.style.opacity !== ops) el.style.opacity = ops;
    if (el.style.filter !== flou) el.style.filter = flou;
    prof.push([w, el]);
  }
  prof.sort((a, b) => b[0] - a[0]).forEach(([, el], i) => { const z = String(10 + i); if (el.style.zIndex !== z) el.style.zIndex = z; });
}
// l'ancien nom (03/12, première version) : les couches data-camera seules
export const decorCamera = domCamera;
