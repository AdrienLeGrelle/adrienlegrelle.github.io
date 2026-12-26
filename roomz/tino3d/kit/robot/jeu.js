// Le jeu du robot : ses paramètres dans le temps.
// Trois couches : (1) des poses posées sur les temps de la musique, (2) un balancement continu calé sur le tempo,
// qui se propage du bassin vers la tête et les bras avec un léger retard, (3) des ressorts (antenne, sifflet) simulés une fois au départ.
import { ORCH0 } from './orchestre.js';

const ARM = () => ({ el: 9, az: 30, r: 0.98, sw: 30, pz: 0, wp: 0, wr: 0, wy: 0, hs: 1.24, hold: 0, tk: 1, tap: 0,
  serre: 0, ik: 0, cible: 0, cibleB: 0, vers: 0, ix: 0, iy: 0, iz: 0, lev: 0,
  anc: 0, ax: -1, ay: 0, az: 0 }); // anc… : la pince va à un point fixe du monde (sport.js : barre de traction, sol des pompes) // serre : la pince se ferme ; ik… : la main va à un objet du pupitre (modele.js, makePupitre)
const FOOT = () => ({ x: 0, y: 0, z: 0, pitch: 0, yaw: 9, roll: 0, air: 1 });
export const P0 = () => ({
  vis: 1, gx: 540, gy: 1770, s: 1.18, yaw: 0, jump: 0,
  hx: 0, hy: 0, hz: 0, hipPitch: 0, hipYaw: 0, hipRoll: 0, kneeOut: 0,
  lean: 0, twist: 0, bend: 0, puff: 1, tall: 1,
  headY: 0, headZ: 0, hPitch: 0, hYaw: 0, hRoll: 0, headS: 1, headSy: 1,
  antUp: 0, antX: 0, antZ: 0, antS: 1, ballS: 1, ballGlow: 0, ballHalo: 0, tint: 0, led: 0, // ballHalo : le halo de la boule (il apprend)
  expr: 0, lx: 0, ly: 0, blink: 0,
  L: ARM(), R: ARM(), fL: FOOT(), fR: FOOT(),
  ph: 0, phx: 0, phy: 66, phz: 74, phTilt: -24, phFlip: 180, phRoll: 0, phGlow: 0,
  cap: 0, capX: 0, capY: 0, capZ: 0, capRx: 0, capRy: 0, capRz: 0, capHead: 0, capHand: 0, capS: 1, capSy: 1, capLift: 0, capHx: 0, capHy: 0, capHz: 0, capHRx: 0, capHRy: 0, capHRz: 0,
  wh: 0, whMouth: 0, whS: 1, whSw: 0, whFall: 0, tw: 0,
  cig: 0, // la cigarette du mode automatique, avec la visière (remarque d'Adrien, 24/11)
  cigMain: 0, // 1 = la cigarette passe dans la pince gauche
  fio: 0, fioTilt: 0, fioLiq: 1, // la fiole de potion dans la pince droite : taille, inclinaison pour boire, niveau du liquide
  // le pupitre d'écolier (numéro « il étudie ») : sa pousse (0 = absent), sa place au sol (écran), sa taille, son orientation ;
  // le cahier (ouverture, lignes écrites), le crayon (cray : 1 = dans la pince droite ; crayT : 1 = tenu, 0 = à sa place ;
  // crayPose : 0 = debout dans l'encrier, 1 = couché sur la page) ;
  // la plongée (Tino, son sol et le pupitre vus d'un peu plus haut, en degrés)
  pup: 0, pupGx: 540, pupGy: 1770, pupS: 1.18, pupYaw: 0, cahO: 0, cahL: 0, cray: 0, crayT: 1, crayPose: 0, plongee: 0,
  // le Far West (reel « Hotel Quedo », 03/12/2026 ; modele.js, makeFarWest) : chapeau de cow-boy, casquette d'ouvrier,
  // ceinturon, colt, éclair, fumée, bottes, guitare, chaise et sa bascule ; sepia : le canevas vire au sépia (vieux film)
  chap: 0, chapBas: 0, chapY: 0, chapRz: 0, chapTour: 0, gav: 0, gavX: 0, gavY: 0, gavRz: 0,
  ceint: 0, colt: 0, coltMain: 0, coltTour: 0, coltRecul: 0, flash: 0, fumee: 0, souffle: 0, bottes: 0,
  guit: 0, guitT: 0, chaise: 0, chaiseS: 1, bascule: 0, sepia: 0,
  // v3 : la guitare portée à la main gauche ; le décor de l'atelier (en coordonnées d'écran, taille decorS) : la chaise posée,
  // la guitare sur son trépied, le calendrier (calX : jours barrés), l'établi et la tirelire (piece : 0 → 1, la pièce y tombe ;
  // cochon : 1 = au repos), le boulet du bagnard (boL : longueur de la chaîne) ; bouffee : il souffle (0 → 1)
  guitMain: 0, decorS: 1.18, chaiseL: 0, chGx: 540, chGy: 1770, chYaw: 0, guitPied: 0, pdGx: 940, pdGy: 1770,
  cal: 0, calGx: 245, calGy: 1683, calX: 0, calGri: 0, etabli: 0, etGx: 290, etGy: 1770, cochon: 1, piece: 0,
  boulet: 0, boGx: 520, boGy: 1800, boL: 200, bouffee: 0,
  // v7 : la main gauche sur le calendrier (calMain : poids ; calLev : levée au-dessus de la feuille) ; le lasso (lassoA : angle)
  calMain: 0, calLev: 0, lasso: 0, lassoA: 0, lassoR: 1,
  // le chef d'orchestre (reel « La mise en place », 03/12/2026 ; orchestre.js, où chaque paramètre est décrit) : le frac et ses
  // pans (fracA), le nœud papillon, la baguette (dans la pince ou libre), le pupitre de chef, le maté, l'estrade
  ...ORCH0(),
  // la salle de sport (reel « LEGACY », 03/12/2026 ; sport.js) : le marcel, le bandeau et les poignets éponge, les muscles,
  // les haltères (au sol, ou dans une pince), l'escabeau (posé à l'écran ou porté), la planche des pompes ; gris : l'image
  // se désature (le canevas, main.js), comme le sépia
  marcel: 0, bandeau: 0, poignets: 0, muscle: 0, halt: 0, haltL: 0, haltR: 0, haltFixe: 0, haltGx: 540, haltGy: 1770, haltS: 1.18, haltYaw: 0, haltT: 1,
  esc: 0, escMain: 0, escOuv: 1, escGx: 760, escGy: 1770, escS: 1.18, escYaw: 0, escRz: 0, allonge: 0, gris: 0,
  // v2 du reel LEGACY : le banc (sport.js) ; phLum : l'écran du téléphone éclaire son visage (modele.js)
  banc: 0, bancGx: 540, bancGy: 1770, bancS: 1.18, bancYaw: 0, bancZ: -96, phLum: 0,
  // la caméra (03/12/2026, camera.js) : elle tourne autour de lui (camYaw), monte ou descend (camPitch : plongée > 0,
  // contre-plongée < 0), penche (camRoll), passe au grand angle (camFoc 0 → 1), avance (camZoom) ; camH : la hauteur du point
  // autour duquel elle tourne, au-dessus de ses pieds. Tous à 0 : l'image est celle d'avant, au pixel près.
  camYaw: 0, camPitch: 0, camRoll: 0, camFoc: 0, camZoom: 0, camH: 0,
  // le rythme et le monde (camera.js) : camPunch (coups de zoom au temps, en plus de camZoom), camSecousse (0 → 1, elle
  // tremble), camFlou (pixels, coup de fouet) ; camFixe (0 → 1) : elle tourne autour d'un point fixe de la scène (camGx,
  // camGy en pixels, camGz en profondeur) au lieu de Tino ; camDx, camDy : la scène glisse (travelling) ; esp : les écrans
  // du monde (data-espace), un objet { x, y, z, rx, ry, rz, s, o } par écran, posé par g.ecran
  camPunch: 0, camSecousse: 0, camFlou: 0, camFixe: 0, camGx: 540, camGy: 960, camGz: 0, camDx: 0, camDy: 0, esp: {},
  pb: 0, pbL: 0, pbR: 0, pill: 0, dot0: 0, dot1: 0, dot2: 0, badge: 0,
  fxO: 0, fxS: 1, ringO: 0, ringS: 1, boltO: 0, boltS: 1, swO: 0,
  cab: 0, plx: 540, ply: 1500, plr: 180, pls: 1, plHand: 0, cabGlow: 0, cabO: 1, cabU: 0,
  // le balancement : amplitude du rebond, du déhanché, du balancé des bras, des pas, du hochement, de la torsion
  gA: 0, gSway: 0, gArm: 0, gStep: 0, gNod: 0, gTw: 0, gFlap: 0, gPunch: 0,
  shake: 0, thumbs: 0, wag: 0,
});

const frac = (x) => x - Math.floor(x);
/** 1 sur le temps, 0 entre deux temps : descente arrondie juste avant, remontée arrondie juste après. */
const bounce = (ph) => { ph = frac(ph); return ph < 0.42 ? Math.cos((Math.PI / 2) * (ph / 0.42)) ** 2 : ph > 0.72 ? Math.sin((Math.PI / 2) * ((ph - 0.72) / 0.28)) ** 2 : 0; };

export function makeJeu(cfg, gsap, film) {
  const { T } = cfg, BEAT = T.BEAT, B0 = T.beats[0];
  const P = P0();
  const rt = gsap.timeline({ paused: true });
  const verrous = []; // fenêtres [début, fin] où la tête et l'antenne restent calmes (le moonwalk en ajoute une)
  film({ P, rt, T, cfg, B: (n) => B0 + n * BEAT, BEAT, verrous });
  rt.set({}, {}, T.DUR + 0.5);

  const copy = (p) => ({ ...p, L: { ...p.L }, R: { ...p.R }, fL: { ...p.fL }, fR: { ...p.fR }, esp: Object.fromEntries(Object.entries(p.esp).map(([k, v]) => [k, { ...v }])) });
  /** Les paramètres à l'instant t, balancement compris. */
  // V3 OPUS : la fenêtre du moonwalk (du saut au début du tour), avec des bords adoucis
  const mwLock = (t) => { const s = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)); let w = 0; for (const [a, z] of verrous) w = Math.max(w, Math.min(s((t - a) / 0.08), 1 - s((t - z) / 0.1))); return w; };
  function at(t) {
    // l'instant d'avant, pour le suivi : ce qui est au bout (tête, poignets) part et arrive un peu après ce qui le porte
    const clampT = (x) => Math.max(0, Math.min(T.DUR + 0.4, x)), LAG = 0.07;
    rt.time(clampT(t - LAG), true);
    const o = { twist: P.twist, lean: P.lean, bend: P.bend, yaw: P.yaw, y: P.hy + P.jump, Lel: P.L.el, Laz: P.L.az, Rel: P.R.el, Raz: P.R.az, hold: Math.max(P.L.hold, P.R.hold) };
    rt.time(clampT(t), true);
    const q = copy(P), bp = (t - B0) / BEAT;
    {
      const lim = (x, m) => Math.max(-m, Math.min(m, x)), dy = lim(q.hy + q.jump - o.y, 40), dyaw = Math.abs(q.yaw - o.yaw) > 90 ? 0 : q.yaw - o.yaw;
      // V3 OPUS : pendant le moonwalk la tête est verrouillée sur le buste (pas de retard qui la ferait claquer à l'atterrissage)
      const hk = 1 - mwLock(t);
      q.hYaw -= hk * lim(0.4 * (q.twist - o.twist) + 0.22 * dyaw, 14);
      q.hRoll -= hk * lim(0.45 * (q.bend - o.bend), 8);
      q.hPitch += hk * lim(-0.3 * (q.lean - o.lean) + 0.3 * dy, 13); q.headY -= hk * lim(0.3 * dy, 9);
      const free = 1 - Math.max(q.L.hold, q.R.hold, o.hold);
      q.L.wp += free * lim(0.9 * (q.L.el - o.Lel) - 0.5 * dy, 34); q.L.wy += free * lim(0.6 * (q.L.az - o.Laz), 28);
      q.R.wp += free * lim(0.9 * (q.R.el - o.Rel) - 0.5 * dy, 34); q.R.wy += free * lim(0.6 * (q.R.az - o.Raz), 28);
      q.L.el -= free * lim(0.22 * dy, 10); q.R.el -= free * lim(0.22 * dy, 10); // les bras traînent quand le corps monte ou descend vite
      for (const [a, del, daz] of [[q.L, q.L.el - o.Lel, q.L.az - o.Laz], [q.R, q.R.el - o.Rel, q.R.az - o.Raz]]) {
        const sp = Math.hypot(del, daz * Math.sin((a.el * Math.PI) / 180)) / LAG, k = free * Math.min(1, sp / 340) * (a.hold > 0.5 ? 0 : 1) * a.tk;
        a.r *= 1 - 0.46 * k; a.az += (78 - a.az) * 0.5 * k; a.sw += 28 * k;
      }
    }
    const g = (dt) => bounce(bp - dt / BEAT), sw = (dt) => Math.cos(Math.PI * (bp - dt / BEAT));
    if (q.gA > 0.001 || q.gSway > 0.001) {
      const A = q.gA, S = q.gSway;
      q.hy -= A * 32 * g(0);
      q.lean += A * 5 * g(0.05);
      q.tall *= 1 - A * 0.035 * g(0.03);
      q.hPitch += q.gNod * 7 * g(0.1);
      q.headY -= A * 3 * g(0.08);
      q.hx += S * 38 * sw(0);
      q.hipRoll += S * -9 * sw(0.03);
      q.bend += S * 12 * sw(0.07);
      q.hRoll += S * -8.5 * sw(0.13) + q.gNod * 3 * sw(0.13);
      q.twist += q.gTw * 22 * sw(0.05);
      q.hipYaw += q.gTw * -11 * sw(0.02);
      q.hYaw += q.gTw * -9 * sw(0.14);
      for (const [k, s] of [['L', 1], ['R', -1]]) {
        const a = q[k];
        a.el += q.gArm * (12 * g(0.12) + 6);
        a.az += q.gArm * s * 30 * sw(0.09);
        a.r -= q.gArm * (0.17 * g(0.1) + 0.05 + 0.2 * Math.max(0, s * sw(0.09)));
        a.el += q.gFlap * (48 + 30 * s * sw(0.1)); a.az -= q.gFlap * 22; a.r -= q.gFlap * (0.2 + 0.1 * s * sw(0.1)); a.sw += q.gFlap * 40; // les bras à hauteur d'épaule, coudes pliés, l'un monte quand l'autre descend
        const pu = Math.max(0, s * sw(0.05)) ** 0.6 * q.gPunch; a.el += pu * 128; a.r += pu * 0.44; a.az -= pu * 60; // un poing tendu vers le ciel, en alternance
      }
      // le pied du côté qui ne porte pas se soulève entre deux temps
      const n = Math.floor(bp), up = Math.sin(Math.PI * frac(bp)) ** 2 * q.gStep, f = n % 2 === 0 ? q.fL : q.fR;
      f.y += up * 42; f.pitch += up * 30; f.z += up * 10;
    }
    // il tremble (la montée) ; ses pouces tapent sur les doubles croches ; les trois points de « il écrit » sautent
    if (q.shake > 0.001) { const w = t * 2 * Math.PI * 14; q.hx += q.shake * Math.sin(w); q.hRoll += q.shake * 0.3 * Math.sin(w + 1); q.bend += q.shake * 0.22 * Math.sin(w + 2); q.L.el += q.shake * 0.5 * Math.sin(w * 1.3); q.R.el += q.shake * 0.5 * Math.sin(w * 1.3 + 2); }
    // il écrit (remarque d'Adrien, 24/11 : « pas du tout réaliste ») : le téléphone reste stable, les pinces tapent tour à tour
    // vers le milieu de l'écran (le bout de la pince plonge et pivote vers l'intérieur), l'écran s'allume un peu à chaque frappe
    if (q.thumbs > 0.001) {
      const k = Math.sin(Math.PI * 4 * bp), gL = Math.max(0, k) ** 0.7, gR = Math.max(0, -k) ** 0.7;
      q.L.wp += q.thumbs * 34 * gL; q.R.wp += q.thumbs * 34 * gR; q.L.wy += q.thumbs * 20 * gL; q.R.wy -= q.thumbs * 20 * gR;
      q.L.tap = q.thumbs * 9 * gL; q.R.tap = q.thumbs * 9 * gR;
      q.phRoll += q.thumbs * 1.2 * k; q.phy -= q.thumbs * 1 * Math.abs(k);
      q.hPitch += q.thumbs * 1.6 * Math.abs(k); q.phGlow = Math.max(q.phGlow, q.thumbs * 0.35 * (gL + gR));
    }
    // la caméra tremble (camSecousse) : des petites rotations et glissés sur des fréquences sans multiple commun, fonction du temps seul
    if (q.camSecousse > 0.001) {
      const A = q.camSecousse, w = 2 * Math.PI * t;
      q.camYaw += A * 1.8 * Math.sin(w * 7.3); q.camPitch += A * 1.4 * Math.sin(w * 9.1 + 1.1); q.camRoll += A * 2.2 * Math.sin(w * 6.2 + 2.3);
      q.camDx += A * 9 * Math.sin(w * 11.7 + 0.4); q.camDy += A * 9 * Math.sin(w * 13.3 + 2.9);
    }
    if (q.pill > 0.01) for (let i = 0; i < 3; i++) q['dot' + i] = 8 * Math.max(0, Math.sin(Math.PI * 4 * bp - i * 0.9)) ** 2;
    if (q.wag > 0.001) { const k = Math.sin(Math.PI * 2 * bp); q.R.el += q.wag * 24 * k; q.R.wy += q.wag * 30 * k; q.R.az += q.wag * 8 * k; q.hRoll += q.wag * 3 * k; }
    { const br = Math.sin(t * 2 * Math.PI * 0.62), br2 = Math.sin(t * 2 * Math.PI * 0.41 + 1.3); q.tall *= 1 + 0.012 * br; q.L.el += 1.6 * br; q.R.el += 1.6 * br; q.hRoll += 1.1 * br2; q.hPitch += 0.9 * br; q.bend += 0.7 * br2; }
    if (spring) { const i = Math.max(0, Math.min(spring.n - 1, Math.round(t * spring.hz))); q.antZ += spring.az[i]; q.antX += spring.ax[i]; q.whSw += spring.wh[i]; }
    return q;
  }
  // les ressorts : l'antenne et le sifflet pendu suivent les secousses de la tête et du buste, simulés une fois d'un bout à l'autre du film
  let spring = null;
  {
    const hz = 120, n = Math.ceil((T.DUR + 0.5) * hz), az = new Float32Array(n), ax = new Float32Array(n), wh = new Float32Array(n), dt = 1 / hz;
    const sig = (q) => [q.hRoll + q.bend + q.hipRoll + q.hx * 0.7 + (q.gx - 540) * 0.05 + (q.hy + q.jump + q.headY) * 0.35 + q.hYaw * 0.5 + q.twist * 0.3 + q.yaw * 0.12, q.hPitch + q.lean + (q.hy + q.jump) * 0.7 + q.yaw * 0.25 + q.hYaw * 0.4];
    let p1 = sig(at(0)), p2 = p1, a = [0, 0, 0], v = [0, 0, 0];
    const W0 = [24, 24, 13], Z = [0.12, 0.12, 0.1], G = [1.15, 1.15, 2.2];
    for (let i = 0; i < n; i++) {
      const s0 = sig(at(i * dt)), acc = [(s0[0] - 2 * p1[0] + p2[0]) / (dt * dt), (s0[1] - 2 * p1[1] + p2[1]) / (dt * dt), 0]; acc[2] = acc[0];
      for (let k = 0; k < 3; k++) { const c = Math.max(-9000, Math.min(9000, acc[k])); const zk = Z[k] + (0.4 - Z[k]) * mwLock(i * dt); v[k] += (-W0[k] * W0[k] * a[k] - 2 * zk * W0[k] * v[k] - G[k] * c) * dt; /* antenne amortie pendant le moonwalk */ a[k] += v[k] * dt; a[k] = Math.max(-44, Math.min(44, a[k])); }
      az[i] = a[0]; ax[i] = a[1]; wh[i] = a[2]; p2 = p1; p1 = s0;
    }
    spring = { hz, n, az, ax, wh };
  }
  return { P, rt, at };
}
