// Le robot Roomz : ses poses, ses outils de mouvement et ses numéros réutilisables.
// Extrait du reel « V3 OPUS » (24/11/2026), sans rien changer aux mouvements : chaque numéro reproduit exactement
// ce que fait le robot dans ce film, ses instants étant comptés depuis son point d'ancrage (« t »).
//
//   import { A, gestes } from './gestes.js';
//   const g = gestes(ctx, { place: { gx, gy, s }, grand: { gx, gy, s } });
//   g.entree({ bot, down });          // il entre en grand en tournant, salue, puis saute à sa place
//   g.moonwalk({ mw, s2 });           // potion, moonwalk, tour, pose sur les pointes (mw : voir build.mjs, T.mw)
//   g.passage(t0, t1);                // deux pas vers l'écran suivant
//   g.lancerCable({ cal, windup, thr, plug, prise: { x, y } });
//   g.lancerCable({ …, suite: false }); // le même, sans la présentation qui suit (pour brancher plusieurs prises de suite)
//   g.deuxMains(chat);                // deux propositions posées sur ses mains, sur 4 temps
//   g.casquette(au);                  // il attrape la visière au vol, la pose ; la cigarette apparaît au coin de la bouche
//   g.casquette(au, { cigarette: false }); // la même, sans cigarette ni fumée
//   g.joie(pa);                       // saut de joie, tour complet, « ta-da »
//   g.reverence({ fin, bow, rise, tap }); // la révérence de fin, qu'il tient jusqu'au bout ({ cigarette: false } sans cigarette ;
//                                         // + mainDetendue: true : la main gauche vide, plus basse, la pince à moitié fermée)
//   g.etudier({ debut, fin, lignes }); // un pupitre d'écolier sort du sol sous lui : il recopie le site dans son cahier
//   g.camera('contre-plongee', B(16)); // la caméra arrive à cet angle sur le temps 16 (camera.js : ANGLES)
//
// ctx : { P, rt, T, B, BEAT, verrous } — fourni par jeu.js. B(n) = l'instant du temps n de la musique.
import { P0 } from './jeu.js';
import { ANGLES } from './camera.js';

export const A = {
  idle: { el: 9, az: 30, r: 0.98, sw: 30, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  hips: { el: 21, az: 118, r: 0.8, sw: 112, pz: -0.3, wp: 0, wr: 0, wy: 0, hold: 0 },
  vee: { el: 158, az: 12, r: 1, sw: 70, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  biceps: { el: 120, az: -4, r: 0.74, sw: 100, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  fists: { el: 62, az: 125, r: 0.62, sw: 55, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  jog: { el: 44, az: 72, r: 0.58, sw: 30, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  salute: { el: 146, az: 40, r: 0.66, sw: 115, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  heart: { el: 67, az: 135, r: 0.8, sw: 50, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  mouth: { el: 125, az: 124, r: 0.84, sw: 80, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  present: { el: 134, az: 14, r: 1, sw: 80, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  point: { el: 166, az: 36, r: 1, sw: 60, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  offer: { el: 86, az: 52, r: 1, sw: 20, pz: 0, wp: -34, wr: 0, wy: 0, hold: 0 }, // la paume ouverte vers le haut : « voilà »
  wave: { el: 140, az: 2, r: 0.88, sw: 100, pz: 0, wp: 0, wr: 0, wy: 0, hold: 0 },
  croises: { el: 76, az: 150, r: 0.97, sw: 64, pz: 0.3, wp: 0, wr: 0, wy: 0, hold: 0 }, // bras croisés sur la poitrine (24/11)
  croisesB: { el: 67, az: 152, r: 0.96, sw: 64, pz: -0.2, wp: 0, wr: 0, wy: 0, hold: 0 },
  waveLow: { el: 78, az: 46, r: 0.78, sw: 64, pz: 0, wp: -8, wr: 0, wy: 0, hold: 0 }, // un petit salut, la main à hauteur de poitrine
  hold: { el: 60, az: 100, r: 0.7, sw: 40, pz: 0, wp: 0, wr: 0, wy: 0, hold: 1 },
  back: { el: 52, az: -98, r: 0.99, sw: 80, pz: 0, wp: 0, wr: 0, wy: 0 }, // la main derrière le dos, où il range son téléphone
};

export function gestes(ctx, o = {}) {
  const { P, rt, B, BEAT } = ctx;
  const verrous = ctx.verrous || (ctx.verrous = []); // les fenêtres où la tête et l'antenne sont calmées (moonwalk)
  const to = (o, v, t, d = 0.3, ease = 'power2.inOut') => rt.to(o, { ...v, duration: d, ease }, t);
  const body = (v, t, d, e) => to(P, v, t, d, e);
  const arm = (k, v, t, d, e) => to(P[k], v, t, d, e);
  const arms = (v, t, d, e) => { arm('L', v, t, d, e); arm('R', v, t, d, e); };

  // Trois façons de bouger. MV : d'une pose à l'autre avec un petit élan inverse au départ et un dépassement à l'arrivée ;
  // la pose est atteinte à 80 % de la durée, donc mv(tb, d) donne le départ pour arriver sur le temps tb.
  const MV = 'back.inOut(1.25)', IO = 'sine.inOut', OUT = 'back.out(1.6)';
  const mv = (tb, d) => tb - 0.8 * d;
  const RB = o.place ?? { gx: 540, gy: 1770, s: 1.18 }, BIG = o.grand ?? { gx: 540, gy: 742, s: 1.4 }; // sa place en bas, et son entrée en grand
  const E = { open: 0, happy: 1, down: 2, wide: 3, closed: 4 };
  const expr = (n, t) => rt.set(P, { expr: E[n] }, t);
  const blink = (n) => { body({ blink: 1 }, B(n), 0.05, 'power1.in'); body({ blink: 0 }, B(n) + 0.06, 0.09, 'power1.out'); };
  // le regard : les yeux partent d'abord, la tête suit (pitch négatif = il lève la tête)
  const look = (yaw, pitch, t, d = 0.3) => { body({ lx: yaw * 0.4, ly: pitch * 0.45 }, t - 0.06, 0.14, 'power2.out'); body({ hYaw: yaw, hPitch: pitch }, t, d, IO); };
  const UP = -23;
  const up = (t, yaw = 0, d) => look(yaw, UP, t, d), us = (t, d) => look(0, 0, t, d);
  const nod = (n, a = 13) => { body({ hPitch: a }, B(n) - 0.1, 0.1, 'power2.in'); body({ hPitch: 0 }, B(n), 0.2, 'back.out(2.2)'); };
  // le balancement continu, calé sur le tempo
  // V3 OPUS : « il danse trop, on doit le voir mais en plus petit » : toutes les amplitudes de danse sont divisées par deux
  const DISCRET = 0.5;
  const groove = (v, t, d = 0.45) => body(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k[0] === 'g' ? x * DISCRET : x])), t, d, IO);
  const G0 = { gA: 0, gSway: 0, gArm: 0, gStep: 0, gNod: 0, gTw: 0 };
  const DANCE = { gA: 0.85, gSway: 0.9, gArm: 0.85, gStep: 1, gNod: 0.7, gTw: 0.7 };
  const SOFT = { gA: 0.45, gSway: 0.5, gArm: 0.3, gStep: 0.55, gNod: 0.4, gTw: 0.3 };
  const STILL = { gA: 0.22, gSway: 0.2, gArm: 0, gStep: 0, gNod: 0.3, gTw: 0.1 };
  // un pas : le pied se lève, se déplace, se repose
  const step = (k, v, t, d = 0.24, h = 18) => { const f = P[k]; to(f, v, t, d, IO); to(f, { y: h, pitch: 16 }, t, d * 0.45, 'power2.out'); to(f, { y: 0, pitch: 0 }, t + d * 0.5, d * 0.5, 'power2.in'); };
  // un bond : il se ramasse (on le voit), se détend, décolle à t, se regroupe en l'air, retombe à t + air, s'écrase et se redresse comme un ressort
  const hop = (t, h, air = 0.42, o = {}) => {
    const a = o.ant ?? 0.24;
    if (!o.noAnt) body({ hy: -(o.crouch ?? 34), tall: 0.93, lean: 5 }, t - a - 0.02, a, 'power2.out');
    body({ hy: 8, tall: 1.1, lean: -4 }, t - 0.07, 0.09, 'power2.in');
    body({ jump: h }, t, air * 0.5, 'power2.out'); body({ jump: 0 }, t + air * 0.5, air * 0.5, 'power2.in');
    for (const f of [P.fL, P.fR]) { to(f, { pitch: 38 }, t - 0.01, 0.08, 'power2.out'); to(f, { y: h * 0.2 + 10, pitch: 12 }, t + 0.08, air * 0.5 - 0.08, IO); to(f, { y: 0, pitch: -6 }, t + air * 0.5, air * 0.5 - 0.03, 'power2.in'); to(f, { pitch: 0 }, t + air - 0.03, 0.06, 'power1.out'); }
    body({ tall: 1, lean: 3 }, t + 0.08, air * 0.5 - 0.06, IO);
    body({ hy: -(o.squash ?? 40), tall: 0.86, lean: 6 }, t + air - 0.02, 0.08, 'power2.out');
    if (!o.noSettle) body({ hy: 0, tall: 1, lean: 0 }, t + air + 0.06, o.settle ?? 0.46, 'elastic.out(1,0.45)');
  };
  // la potion : rayons et anneau verts derrière lui, une lueur verte sur ses bords
  const boom = (t, k = 1) => {
    rt.fromTo(P, { fxS: 0.3, fxO: 1 }, { fxS: 1.3 * k, fxO: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, t - 0.03);
    rt.fromTo(P, { ringS: 0.5, ringO: 1 }, { ringS: 1.9 * k, ringO: 0, duration: 0.46, ease: 'power2.out', immediateRender: false }, t - 0.03);
    body({ tint: 1 }, t - 0.03, 0.07, 'power1.out'); body({ tint: 0 }, t + (k >= 1 ? 0.9 : 0.4), 0.55, IO);
  };
  const tweet = (t) => {
    rt.fromTo(P, { tw: 0.01 }, { tw: 1, duration: 0.32, ease: 'power2.out', immediateRender: false }, t - 0.02);
    body({ whS: 1.4 }, t - 0.02, 0.06, 'power2.out'); body({ whS: 1 }, t + 0.04, 0.2, 'back.out(3)');
  };
  const puff = (t, v = 1.1) => { body({ puff: v }, t - 0.07, 0.08, 'power2.out'); body({ puff: 1 }, t + 0.02, 0.32, 'back.out(3)'); };
  const pulse = (k, v, t, d = 0.22) => rt.fromTo(P, { [k]: v }, { [k]: k === 'ballGlow' ? 0 : 1, duration: d, ease: 'power2.out', immediateRender: false }, t);
  // le téléphone : il le prend derrière son dos, le fait passer par le côté et le lève devant lui (il le regarde à l'instant t) ; il le range de même
  // tenu devant lui, à hauteur de poitrine et bien décollé du buste, l'écran incliné vers son visage (24/11 : « mieux tenu en main »)
  const READ = { phx: 0, phy: 92, phz: 108, phTilt: -32, phFlip: 180, phRoll: 0, ph: 1.3 }, LOW = { phx: 0, phy: 70, phz: 104, phTilt: -40, phFlip: 180, phRoll: 0, ph: 1.3 };
  const HIDE = { phx: 34, phy: 52, phz: -82, phTilt: 0, phRoll: -12, phFlip: 180, ph: 1.3 }, SIDE = { phx: 122, phy: 60, phz: 6, phTilt: -6, phRoll: -24 };
  const phoneIn = (t, pos = READ, quick = false) => {
    const d0 = quick ? 0.18 : 0.28;
    arm('R', A.back, t - 0.44 - d0, d0, IO); body({ twist: -11 }, t - 0.44 - d0, d0, IO);
    rt.set(P, HIDE, t - 0.43); rt.set(P.R, { hold: 1 }, t - 0.43);
    body(SIDE, t - 0.42, 0.18, 'power2.in'); body(pos, t - 0.24, 0.26, 'power2.out');
    body({ twist: 0 }, t - 0.4, 0.36, IO);
    arm('L', A.hold, t - 0.3, 0.3, 'power2.out');
    look(0, 19, t - 0.22, 0.22); expr('down', t - 0.1);
  };
  const phoneOut = (t, after = A.idle, keepBack = false) => {
    // le téléphone part d'abord sur le côté, puis recule : la main ne traverse pas le buste
    body({ phx: SIDE.phx, phRoll: SIDE.phRoll, ph: 1.3 }, t, 0.14, 'power2.out'); body({ phy: SIDE.phy, phz: SIDE.phz, phTilt: SIDE.phTilt }, t + 0.05, 0.17, 'power2.in'); body(HIDE, t + 0.22, 0.18, 'power2.out');
    arm('R', A.back, t, 0.2, IO); arm('L', after, t + 0.02, 0.42, MV);
    body({ twist: -11 }, t + 0.06, 0.26, IO); body({ twist: 0 }, t + 0.44, 0.32, IO);
    rt.set(P.R, { hold: 0 }, t + 0.4); rt.set(P, { ph: 0 }, t + 0.4);
    if (!keepBack) arm('R', after, t + 0.41, 0.42, MV);
  };
  const typing = (from, to2, pill = true) => {
    expr('down', B(from) - 0.1); look(0, 19, B(from) - 0.1, 0.14);
    body({ thumbs: 1 }, B(from) - 0.06, 0.1, 'power1.out'); body({ thumbs: 0 }, B(to2) + 0.1, 0.1, 'power1.in');
    if (pill) { body({ pill: 1 }, B(from) - 0.1, 0.18, 'back.out(3)'); body({ pill: 0 }, B(to2) + 0.14, 0.12, 'power2.in'); }
  };

  const armsDown = (pose, t, d = 0.46) => { const { r, ...rest } = pose; for (const k of ['L', 'R']) { arm(k, rest, t, d, MV); to(P[k], { r: 0.6 }, t, d * 0.45, IO); to(P[k], { r }, t + d * 0.45, d * 0.55, IO); } };
  // il prend le sifflet pendu à son cou, siffle à l'instant t en le tenant, puis le laisse retomber
  // remarque d'Adrien (24/11) « pas très réaliste » : il va chercher le sifflet au cou, le porte à la bouche dans sa pince,
  // inspire (il se redresse, le buste gonfle), souffle un coup sec (il se penche, ferme les yeux, le sifflet vibre), puis relâche
  const whistleBy = (t, after = A.hips, d = 0.4) => {
    arm('R', A.heart, t - 0.6, 0.22, IO); look(0, 10, t - 0.6, 0.18); // la main va au sifflet, il le regarde
    arm('R', A.mouth, t - 0.38, 0.26, IO); body({ whMouth: 1 }, t - 0.38, 0.26, IO); us(t - 0.36, 0.2); // il le porte à la bouche
    body({ tall: 1.05, puff: 1.12, lean: -6, hPitch: -7 }, t - 0.24, 0.2, IO); expr('wide', t - 0.22); // il inspire
    body({ tall: 0.97, puff: 0.95, lean: 7, hPitch: 7 }, t - 0.03, 0.08, 'power2.out'); expr('closed', t - 0.02); // il souffle, d'un coup
    rt.fromTo(P, { tw: 0.01 }, { tw: 1, duration: 0.36, ease: 'power2.out', immediateRender: false }, t - 0.02);
    rt.fromTo(P, { whS: 1.12 }, { whS: 1, duration: 0.045, repeat: 6, yoyo: true, ease: 'sine.inOut', immediateRender: false }, t); // le sifflet vibre
    body({ shake: 1.6 }, t, 0.04, 'none'); body({ shake: 0 }, t + 0.3, 0.06, 'none');
    body({ tall: 1, puff: 1, lean: 0, hPitch: 0 }, t + 0.34, 0.34, 'back.out(2)'); expr('happy', t + 0.36); // il relâche, content
    body({ whMouth: 0 }, t + 0.42, 0.24, 'power2.in');
    if (after) arm('R', after, t + 0.4, d, IO);
  };

  // les mêmes, mais à un instant donné plutôt qu'à un temps de la grille
  const nodAt = (t, a = 13) => { body({ hPitch: a }, t - 0.1, 0.1, 'power2.in'); body({ hPitch: 0 }, t, 0.2, 'back.out(2.2)'); };
  const blinkAt = (t) => { body({ blink: 1 }, t, 0.05, 'power1.in'); body({ blink: 0 }, t + 0.06, 0.09, 'power1.out'); };

  /* ---------- la marche entre deux écrans ---------- */
  // un pas par croche ; le corps tourné vers la droite, les bras balancés, un petit rebond à chaque pas
  const walkSteps = (t0, t1, o = {}) => {
    let i = 0;
    for (let t = t0; t < t1 - 0.05; t += BEAT / 2, i++) {
      const f = P[i % 2 ? 'fL' : 'fR'];
      to(f, { y: o.h ?? 26, pitch: 22, z: 10 }, t - 0.15, 0.12, 'power2.out'); to(f, { y: 0, pitch: 0, z: 0 }, t - 0.03, 0.09, 'power2.in');
      body({ hy: -10 }, t - 0.03, 0.06, 'power2.in'); body({ hy: 0 }, t + 0.03, 0.16, 'power2.out');
      if (o.arms !== false) { arm('L', { el: 34, az: i % 2 ? -14 : 116, r: 0.66, sw: 30 }, t - 0.16, 0.24, IO); arm('R', { el: 34, az: i % 2 ? 116 : -14, r: 0.66, sw: 30 }, t - 0.16, 0.24, IO); }
    }
  };
  // il s'arrête sur l'écran suivant : il se tourne vers nous, se pose sur le temps et lève les yeux
  const arrive = (t1, o = {}) => {
    body({ yaw: 0, lean: 0 }, t1 - 0.18, 0.24, 'back.out(1.6)');
    body({ hy: -26, tall: 0.92 }, t1 - 0.02, 0.06, 'power2.out'); body({ hy: 0, tall: 1 }, t1 + 0.04, 0.3, 'back.out(2.4)');
    if (o.arms !== false) armsDown(A.idle, t1 - 0.06, 0.34);
    expr('open', t1); up(t1 + 0.02, 0, 0.22);
  };

  // deux pas vers l'écran suivant (il se tourne, avance un peu, la caméra le recentre, il se pose face à nous)
  const passage = (t0, t1, op = {}) => {
    look(26, 0, t0 - 0.1, 0.18); body({ yaw: 58, lean: 5 }, t0 - 0.1, 0.2, IO);
    body({ gx: RB.gx + 100 }, t0, BEAT, 'sine.in'); body({ gx: RB.gx }, t0 + BEAT, BEAT, 'power2.out');
    walkSteps(t0, t1, op);
    if (op.arrivee !== false) arrive(t1, op);
  };

  /* ---------- NUMÉRO · l'entrée : il arrive en grand en tournant, salue deux fois, poings sur les hanches, saute à sa place ---------- */
  function entree({ bot, down }) {
    rt.set(P, { vis: 0, ...BIG, s: 0.001, yaw: -220 }, 0);
    rt.set(P, { vis: 1 }, bot - 0.09);
    body({ s: BIG.s }, bot - 0.07, 0.5, 'back.out(1.9)');
    body({ yaw: 0 }, bot - 0.07, 0.72, 'back.out(1.1)');
    body({ hy: -20, tall: 0.94 }, bot + 0.26, 0.1, 'power2.out'); body({ hy: 0, tall: 1 }, bot + 0.36, 0.4, 'elastic.out(1,0.45)');
    expr('happy', (bot + (12.7 - 12) * BEAT));
    groove({ gA: 0.55, gNod: 0.4, gSway: 0.4, gStep: 0.5, gArm: 0, gTw: 0.4 }, (bot + (12.7 - 12) * BEAT), 0.5);
    // remarque d'Adrien (24/11) « il en fait trop » : un petit salut bas de la main, la tête qui s'incline à peine
    arm('R', A.waveLow, mv((bot + (13 - 12) * BEAT), 0.38), 0.38, MV);
    body({ hRoll: 5 }, mv((bot + (13 - 12) * BEAT), 0.4), 0.4, MV);
    body({ wag: 0.45 }, (bot + (13 - 12) * BEAT) - 0.02, 0.18, IO); body({ wag: 0 }, (bot + (14.5 - 12) * BEAT) - 0.12, 0.2, IO);
    arms(A.hips, mv((bot + (15.6 - 12) * BEAT), 0.44), 0.44, MV); body({ bend: 0, hRoll: 0, twist: 0 }, mv((bot + (15.6 - 12) * BEAT), 0.44), 0.44, MV);
    puff((bot + (16 - 12) * BEAT), 1.1); nodAt(bot + (16.5 - 12) * BEAT, 11); blinkAt(bot + (15.2 - 12) * BEAT);
    expr('open', (bot + (17 - 12) * BEAT));
    groove(G0, (bot + (17 - 12) * BEAT), 0.3);
    const tj = down;
    look(0, 16, tj - 0.86, 0.24); // il regarde en bas, là où il va
    body({ hy: -46, tall: 0.92, lean: 10 }, tj - 0.84, 0.3, 'power2.out');
    arms({ el: 44, az: -52, r: 0.92, sw: 40 }, tj - 0.84, 0.3, IO);
    body({ hy: 8, tall: 1.1, lean: -6 }, tj - 0.52, 0.11, 'power2.in');
    arms(A.vee, tj - 0.52, 0.3, 'power2.out');
    body({ jump: 46 }, tj - 0.42, 0.14, 'power2.out'); body({ jump: 0 }, tj - 0.28, 0.28, 'power2.in');
    for (const f of [P.fL, P.fR]) { to(f, { y: 30, pitch: 30 }, tj - 0.4, 0.16, 'power2.out'); to(f, { y: 0, pitch: 0 }, tj - 0.22, 0.2, 'power2.in'); }
    body({ gx: RB.gx, gy: RB.gy, s: RB.s }, tj - 0.4, 0.4, 'power2.in'); // il saute de sa place d'entrée à sa place en bas
    body({ yaw: 360 }, tj - 0.5, 0.48, IO); rt.set(P, { yaw: 0 }, tj - 0.015);
    body({ tall: 1, lean: 4 }, tj - 0.38, 0.2, IO);
    expr('wide', tj - 0.4);
    body({ hy: -54, tall: 0.85, lean: 8 }, tj - 0.01, 0.08, 'power2.out');
    arms({ ...A.idle, el: 34, az: 30, r: 0.86 }, tj - 0.1, 0.2, 'power2.out');
    body({ hy: 0, tall: 1, lean: 0 }, tj + 0.08, 0.55, 'elastic.out(1,0.45)');
    arms(A.idle, tj + 0.14, 0.5, MV);
    expr('happy', tj + 0.05); us(tj + 0.04, 0.2); expr('open', (bot + (20.6 - 12) * BEAT));

  }

  /* ---------- NUMÉRO · la potion (connecté) puis le moonwalk, le tour et la pose sur les pointes ---------- */
  // mw = { t0, pops: [..], t1, cam0, cam1, yaw, v, ri, ro, x0, ctot } (voir build.mjs) ; mw.L = l'instant de la potion ; s2 = la reprise
  // saut : false (par défaut depuis le 24/11, remarque d'Adrien) = la même chose, sans le premier saut : la potion éclate,
  //        il se tourne de profil sur place et part en glissant ; true = la version d'origine du reel V3 OPUS, où il jaillit
  // potion : false (reel « Hotel Quedo », 03/12/2026) = sans la potion (ni éclairs, ni éclat vert, ni biceps) : un moonwalk lent, l'air de rien
  function moonwalk({ mw, s2, saut = false, potion = true }) {
    const L = mw.L;
    verrous.push([L + 0.06, s2 + 0.48]);
    // LE SOUFFLE : connecté, la potion magique. Il jaillit de l'accroupi, se tourne de profil en l'air et retombe sur le « et », prêt pour le moonwalk.
    const MW = mw;
    body({ hy: 8, tall: potion ? 1.12 : 1.03, lean: -4, headY: 0, puff: potion ? 1.25 : 1, led: potion ? 1 : 0, hYaw: 0, lx: 0 }, L - 0.12, 0.12, 'power2.in');
    const UPd = (MW.t0 - 0.03 - L) / 2; // le saut : autant de temps pour monter que pour descendre, contact une image avant t0
    if (saut) { body({ jump: 64 }, L, UPd, 'power2.out'); body({ jump: 0 }, L + UPd, UPd, 'power2.in'); }
    body({ gx: MW.x0 }, L, MW.t0 - 0.03 - L, 'sine.inOut'); // le saut le porte vers la gauche : il a la place de glisser vers la droite
    if (potion) {
    arms({ ...A.biceps, r: 0.5 }, L - 0.1, 0.16, 'power2.out'); arms({ r: 0.72, el: 138 }, L + 0.04, 0.1, 'back.out(2.5)');
    rt.fromTo(P, { boltS: 0.6, boltO: 1 }, { boltS: 1.3, boltO: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, L - 0.03);
    boom(L); pulse('ballGlow', 1.4, L, 0.6);
    }
    body({ tint: 0 }, L + 0.04, 0.12, IO); // le vert s'éteint avant qu'il touche le sol : le moonwalk se lit sur un robot blanc
    // en l'air, tout se range avant l'atterrissage : le buste se redresse, la tête se tourne déjà vers nous
    body({ tall: 1, lean: 2, puff: 1 }, L + 0.04, 0.14, IO);
    look(20, 0, L + 0.05, 0.15);
    expr('happy', L + 0.12);
    groove({ ...G0 }, L - 0.2, 0.2);

    /* ---------- la montée : LE MOONWALK. Il glisse en arrière vers la droite, de profil ; l'écran suivant arrive sur la reprise ---------- */
    // Le vrai pas : un pied reste planté sur la pointe (talon levé, genou plié), l'autre glisse à plat vers l'arrière, jambe presque tendue,
    // et le dépasse ; au « pop » les talons s'échangent et l'autre pied glisse à son tour. Le pied planté ne bouge pas par rapport au sol,
    // le pied qui glisse va deux fois plus vite que le corps, et le corps file à vitesse constante, sans rebond ; la tête est verrouillée.
    // Le sol : la caméra est fixe jusqu'au premier pop (il glisse vers la droite de l'écran), puis le suit en douceur et le ramène au centre.
    const D2 = Math.PI / 180, MWY = MW.yaw, SY = Math.abs(Math.sin(MWY * D2)), PIT = 32, ZB = 60; // ZB : l'arête avant de la semelle, d'où pivote la pointe
    const sstep = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const mwU = (t) => { // distance glissée (unités du robot) depuis MW.t0 : départ et arrêt en douceur, vitesse constante entre les deux
      const a = MW.ri, c = MW.ro, tt = Math.max(MW.t0, Math.min(MW.t1, t)), R = (x) => x * x * x - (x * x * x * x) / 2;
      let u = a * R(Math.min(1, (tt - MW.t0) / a));
      if (tt > MW.t0 + a) u += Math.min(tt, MW.t1 - c) - (MW.t0 + a);
      if (tt > MW.t1 - c) { const x = (tt - (MW.t1 - c)) / c; u += c * (x - R(x)); }
      return MW.v * u;
    };
    const camC = (t) => MW.ctot * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (t - MW.cam0) / (MW.cam1 - MW.cam0)))));
    // les segments : entre deux « pops », un pied planté et un pied qui glisse. On commence pied gauche planté derrière.
    const cuts = [MW.t0, ...MW.pops, MW.t1], seg = [];
    {
      const half = (mwU(cuts[1]) - mwU(cuts[0])) / 2;
      let a = -half, b = half, planted = 'fR'; // ainsi le dernier pas est planté côté caméra : on le voit
      for (let k = 0; k < cuts.length - 1; k++) {
        const d = mwU(cuts[k + 1]) - mwU(cuts[k]);
        seg.push({ ta: cuts[k], tb: cuts[k + 1], ua: mwU(cuts[k]), a, b, planted, slider: planted === 'fL' ? 'fR' : 'fL' });
        [a, b] = [b - d, a + d];
        planted = planted === 'fL' ? 'fR' : 'fL';
      }
    }
    const segAt = (t) => seg.find((s) => t < s.tb) || seg[seg.length - 1];
    const FX = { fL: 4, fR: -4 }; // les pieds côte à côte, qui se frôlent sans se traverser (un pied fait 76 de large, l'axe de chaque jambe est à 44)
    const feetAt = (t) => {
      const s = segAt(t), du = mwU(t) - s.ua, out = {};
      out[s.planted] = { z: s.a + du, p: PIT };
      out[s.slider] = { z: s.b - du, p: 0 };
      // le pop : les talons s'échangent en deux images autour de chaque coupure
      for (const tp of MW.pops) {
        const w = sstep((t - (tp - 0.04)) / 0.08);
        if (w > 0 && w < 1) {
          const before = segAt(tp - 0.001);
          out[before.planted].p = PIT * (1 - w); out[before.slider].p = PIT * w;
        }
      }
      for (const k of ['fL', 'fR']) {
        const r = out[k].p * D2;
        out[k] = { x: FX[k], z: out[k].z + ZB * (1 - Math.cos(r)), y: ZB * Math.sin(r), pitch: out[k].p };
      }
      return out;
    };
    const gxAt = (t) => MW.x0 + mwU(t) * RB.s * SY; // caméra fixe pendant tout le glissé
    // il se met en place pendant le saut : de profil, pieds côte à côte, le pied gauche derrière sur la pointe
    const f0 = feetAt(MW.t0 + 0.0001);
    body({ yaw: MWY }, L - 0.01, MW.t0 - L - 0.03, 'power1.out'); // le quart de tour part dès l'appel et ralentit en arrivant
    for (const k of ['fL', 'fR']) to(P[k], { x: f0[k].x, yaw: 0, roll: 0, z: f0[k].z, y: f0[k].y, pitch: f0[k].pitch }, L + 0.03, MW.t0 - L - 0.05, 'power2.out');
    // l'atterrissage : deux images d'amorti, puis la posture du moonwalk (bassin juste assez bas pour que la jambe qui glisse reste presque tendue)
    body({ hy: -28, tall: 0.97 }, MW.t0 - 0.04, 0.06, 'power2.out'); body({ hy: -24, tall: 1 }, MW.t0 + 0.02, 0.18, 'sine.out'); // l'amorti est dans les genoux ; bassin un peu bas : le genou plié pousse vers l'avant
    const AR = (z) => ({ el: 16, az: -34 + Math.max(-16, Math.min(16, (-z / 48) * 16)), r: 0.94, sw: 30, wp: 4, hold: 0 }); // bras relâchés, un peu en arrière : la main ne cache plus le genou // mains à la hanche, jamais devant le genou // coudes pliés, mains à la hanche ; le bras va devant quand son pied part derrière
    arm('L', AR(f0.fL.z), L + 0.1, MW.t0 - L - 0.1, 'power2.inOut'); arm('R', AR(f0.fR.z), L + 0.1, MW.t0 - L - 0.1, 'power2.inOut');
    // le glissé, échantillonné 120 fois par seconde (aucun à-coup, une image = une fonction du temps)
    {
      const dt = 1 / 120, n = Math.round((MW.t1 - MW.t0) / dt), fr = { fL: [], fR: [], gx: [], L: [], R: [], hip: [] };
      for (let i = 1; i <= n; i++) {
        const t = MW.t0 + i * dt, f = feetAt(t), s = segAt(t);
        fr.fL.push(f.fL); fr.fR.push(f.fR); fr.gx.push({ gx: gxAt(t) });
        const fa = feetAt(Math.max(MW.t0, t - 0.12)); // les bras suivent les pieds avec un léger retard
        fr.L.push(AR(fa.fL.z)); fr.R.push(AR(fa.fR.z));
        let side = s.planted === 'fR' ? 1 : -1;
        for (const tp of MW.pops) { const w = sstep((t - (tp - 0.04)) / 0.08); if (w > 0 && w < 1) { const s0 = segAt(tp - 0.001).planted === 'fR' ? 1 : -1; side = s0 + (-s0 - s0) * w; } }
        fr.hip.push({ hipRoll: 0 * side });
      }
      const kf = (o, frames) => rt.to(o, { keyframes: frames.map((f) => ({ ...f, duration: dt, ease: 'none' })) }, MW.t0);
      kf(P.fL, fr.fL); kf(P.fR, fr.fR); kf(P, fr.gx); kf(P.L, fr.L); kf(P.R, fr.R); kf(P, fr.hip);
    }
    // aux pops, seule l'antenne s'allume : la tête ne hoche pas, l'accent est dans les genoux (pointe ↔ jambe tendue)
    MW.pops.forEach((tp) => pulse('ballGlow', 0.8, tp, 0.25));
    blinkAt(MW.pops[1] + 0.5 * BEAT);

    // LE TOUR : il arme dans l'autre sens, puis tourne par la face, à vitesse constante, et s'arrête net (léger dépassement) sur la reprise,
    // de trois quarts, sur les pointes
    const T1m = MW.t1, S2 = s2, YEND = -55 + 360;
    body({ gx: RB.gx }, MW.cam0, MW.cam1 - MW.cam0, 'sine.inOut'); // la caméra le recentre pendant qu'il tourne (même courbe que le décor)
    const SPN = T1m - 0.03; // le tour démarre pendant que le dernier glissé ralentit : l'élan passe de l'un à l'autre
    body({ yaw: MWY - 8 }, SPN - 0.14, 0.14, 'sine.inOut');
    body({ yaw: MWY + 22 }, SPN, 0.12, 'power2.in');
    body({ yaw: YEND + 10 }, SPN + 0.12, S2 - SPN - 0.12, 'none');
    body({ yaw: YEND }, S2, 0.1, 'power2.out');
    rt.set(P, { yaw: YEND - 360 }, S2 + 0.14); // après la fin du freinage : même angle, un tour de moins
    rt.fromTo(P, { swO: 0 }, { swO: 0.7, duration: 0.1, ease: 'power2.out', immediateRender: false }, SPN + 0.06); body({ swO: 0 }, S2 - 0.06, 0.18, IO);
    const PT = 45, zt = ZB * (1 - Math.cos(PT * D2)), yt = ZB * Math.sin(PT * D2);
    { const fl = feetAt(SPN); to(P.fR, { z: fl.fR.z * 0.4, x: -28, y: fl.fR.y, pitch: fl.fR.pitch }, SPN, 0.14, 'sine.inOut'); } // il ramène la pointe droite sous lui et pivote dessus
    to(P.fL, { z: -14, x: 4, y: 44, pitch: 34 }, SPN - 0.02, 0.16, 'power2.out'); // le pied gauche replié contre le mollet
    arms({ el: 14, az: 40, r: 0.95, sw: 20, wp: 0 }, SPN - 0.04, 0.16, 'power2.out'); // les bras serrés pour tourner vite
    body({ hy: -2, lean: 0, twist: 0, hipRoll: 0 }, SPN, 0.2, IO);
    look(14, 0, T1m + 0.1, 0.2);
    // la pose sur la reprise : sur les pointes, côte à côte, le bassin haut, les bras ouverts vers le bas, la tête inclinée vers nous
    to(P.fR, { z: zt, x: -4, y: yt, pitch: PT }, S2 - 0.1, 0.1, 'power2.in');
    to(P.fL, { z: zt, x: 4, y: yt, pitch: PT }, S2 - 0.1, 0.1, 'power2.in');
    body({ hy: 24, tall: 1.04, kneeOut: -0.25 }, S2 - 0.06, 0.08, 'power2.out');
    arms({ el: 42, az: 8, r: 1, sw: 60, wp: -22 }, S2 - 0.08, 0.12, 'back.out(2)');
    body({ hRoll: 9 }, S2 - 0.04, 0.12, 'power2.out');
    expr('happy', S2 - 0.02);
    // il redescend sur ses talons en se remettant de face, se pose, et reprend sa place
    const DNM = (s2 + (39.5 - 39) * BEAT) - 0.06; // il redescend sur 4 images en ralentissant, un seul petit rebond, et se remet de face
    body({ hy: -6, tall: 0.99, kneeOut: 0 }, DNM, 0.14, 'power2.out'); body({ hy: 0, tall: 1 }, DNM + 0.14, 0.26, 'sine.inOut');
    for (const k of ['fL', 'fR']) to(P[k], { z: 0, x: 0, y: 0, pitch: 0, yaw: 9 }, DNM, 0.14, 'power2.out');
    body({ hRoll: 0 }, DNM + 0.04, 0.3, IO);
    body({ yaw: 0 }, DNM, 0.4, 'power2.inOut');
    armsDown(A.idle, DNM + 0.06, 0.42);
    look(0, 0, (s2 + (39.5 - 39) * BEAT), 0.3);
    expr('open', (s2 + (39.9 - 39) * BEAT)); up((s2 + (39.9 - 39) * BEAT), 0, 0.22);

  }

  /* ---------- NUMÉRO · le câble : il sort la prise, arme, fouette ; elle passe par la marge et se branche dans la prise visée ---------- */
  // suite : true (par défaut) = une fois branché, il présente l'écran, la paume ouverte, l'approuve deux fois et se remet à danser
  //         (quatre temps) ; false = le numéro s'arrête quand le câble est rangé (trois quarts de temps après la prise), pour
  //         brancher plusieurs prises de suite (reel de l'équipe, 03/12/2026 : un canal après l'autre). Compter au moins un
  //         temps entre une prise et le « cal » du lancer suivant.
  function lancerCable({ cal, windup, thr, plug, prise, marge = 972, suite = true }) { // marge : le x par où la prise remonte
    const WU = windup, TH = thr, PL = plug, SOCKY = prise.y;
    rt.set(P.R, { tk: 0 }, cal - 0.1);
    rt.set(P, { cab: 1, cabO: 1, cabU: 0, pls: 1.5, plr: 180, plHand: 1 }, cal - 0.06);
    arm('L', A.idle, cal - 0.06, 0.34, MV);
    arm('R', { el: 80, az: 58, r: 0.84, sw: 30 }, cal, 0.3, OUT); // il la sort de derrière son dos et la tient devant lui
    expr('wide', cal + 0.08); up(cal + 0.08, 10, 0.18); // « Sin conectar » : il le voit, et arme aussitôt
    expr('happy', windup);
    const W2b = WU + 0.02;
    step('fR', { x: 22, z: -40, yaw: 32 }, W2b, 0.22);
    body({ hipYaw: 26, twist: 34, hy: -18, lean: 4, hx: 12, hRoll: 0 }, W2b, 0.24, IO);
    arm('R', { el: 100, az: -70, r: 0.98, sw: 70 }, W2b, 0.26, IO); // le bras armé loin derrière l'épaule
    arm('L', { el: 66, az: 86, r: 0.88, sw: 30 }, W2b, 0.26, IO);
    look(18, -12, W2b + 0.06, 0.2);
    // le fouet : les hanches partent, puis le buste, puis le bras ; il lâche, le bras continue sa course
    body({ hipYaw: -16, hx: -8 }, TH - 0.2, 0.2, 'power2.in'); body({ twist: -26, hy: 4, lean: -4 }, TH - 0.15, 0.17, 'power2.in');
    arm('R', { el: 150, az: -4, r: 1, sw: 60 }, TH - 0.14, 0.14, 'power2.in');
    arm('L', { el: 32, az: -24, r: 0.95, sw: 30 }, TH - 0.14, 0.26, 'power2.out');
    step('fR', { x: 0, z: 0, yaw: 9 }, TH + 0.04, 0.26);
    rt.set(P, { plx: RB.gx + 122, ply: RB.gy - 381 }, TH - 0.05); // la prise part de sa main
    const t0 = TH - 0.01, fly = PL - t0, SOCK = { x: prise.x, y: prise.y };
    body({ plHand: 0 }, t0, 0.1, 'power1.out'); body({ pls: 2.1 }, t0, 0.24, 'power2.out');
    // la prise reste broches en haut : à droite par la marge, elle monte jusque sous la carte, glisse dessous et remonte dans la prise
    body({ plx: marge }, t0, 0.3, 'power2.out'); body({ plx: SOCK.x }, t0 + 0.34, fly - 0.42, IO);
    body({ ply: SOCK.y }, t0, fly, 'power1.inOut');
    body({ pls: 1.9 }, t0 + 0.5, fly - 0.5, IO);
    arm('R', { el: 112, az: 40, r: 1, sw: 40 }, TH, 0.2, 'power1.out'); arm('R', { el: 84, az: 70, r: 0.96, sw: 40 }, TH + 0.2, 0.34, 'power2.out');
    body({ hipYaw: -10, twist: -14, hy: -8, lean: 6, hx: 0 }, TH + 0.02, 0.5, 'power2.out');
    look(16, -6, TH - 0.02, 0.2); look(12, UP, TH + 0.36, 0.3);
    arm('R', { el: 100, az: 44, r: 0.62, sw: 85 }, PL - 0.16, 0.12, 'power2.in'); // il tire un coup sec
    rt.set(P.R, { tk: 1 }, PL - 0.02);
    expr('happy', PL); us(PL + 0.03, 0.24);
    body({ hipYaw: 0, twist: 0 }, PL - 0.16, 0.42, IO);
    hop(PL + 0.02, 26, 0.34, { ant: 0.16, crouch: 22 }); arms(A.vee, PL - 0.03, 0.3, OUT); boom(PL, 0.6);
    rt.fromTo(P, { cabGlow: 1 }, { cabGlow: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, PL);
    body({ cabU: 1 }, PL + 0.1, 0.24, 'power2.in'); // le câble file se ranger : rien ne passe sur le sous-titre qui arrive
    body({ cabO: 0 }, PL + 0.2, 0.14, IO); rt.set(P, { cab: 0 }, PL + 0.36);
    if (!suite) return;
    // il présente le calendrier qui se remplit, la paume ouverte, et le regarde
    arm('R', A.offer, mv((plug + (60.2 - 59) * BEAT), 0.4), 0.4, MV); arm('L', A.idle, (plug + (59.8 - 59) * BEAT), 0.4, MV);
    up((plug + (60 - 59) * BEAT), 10, 0.24); body({ hRoll: 6 }, (plug + (60 - 59) * BEAT), 0.3, IO);
    [61, 62].forEach((n) => nodAt(plug + (n - 59) * BEAT, 10)); // il approuve le calendrier rempli
    armsDown(A.idle, mv((plug + (62.8 - 59) * BEAT), 0.42), 0.42); body({ hRoll: 0 }, (plug + (62.6 - 59) * BEAT), 0.3, IO);
    groove({ ...DANCE, gFlap: 0.5 }, (plug + (62.6 - 59) * BEAT), 0.4); expr('open', (plug + (62.7 - 59) * BEAT)); blinkAt(plug + (63.5 - 59) * BEAT);
  }

  /* ---------- NUMÉRO · deux mains à plat, une proposition sur chacune : l'une monte quand l'autre descend (4 temps) ---------- */
  function deuxMains(chat) {
    groove({ ...G0, gA: 0.3, gSway: 0.2 }, (chat + (66.2 - 67) * BEAT), 0.4);
    const HI = { el: 100, az: 30, r: 0.86, sw: 4, wp: -18 }, LO = { el: 46, az: 44, r: 0.72, sw: 24, wp: -18 };
    arms({ el: 72, az: 38, r: 0.78, sw: 14, wp: -18 }, mv(chat - 0.05, 0.4), 0.4, MV);
    body({ pb: 1 }, chat - 0.14, 0.34, 'back.out(2.2)');
    [67, 68, 69, 70].forEach((k) => {
      const hi = k % 2 === 1, t = mv(chat + (k - 67) * BEAT, 0.36); // relatif au départ (09/12 : B(k) le figeait aux temps 67-70 du morceau)
      arm('L', hi ? HI : LO, t, 0.36, MV); arm('R', hi ? LO : HI, t, 0.36, MV);
      body({ pbL: hi ? 6 : -2, pbR: hi ? -2 : 6, hRoll: hi ? -11 : 11, bend: hi ? 6 : -6, hx: hi ? 12 : -12, hipRoll: hi ? -4 : 4 }, t, 0.36, MV);
      look(hi ? -16 : 16, -13, t + 0.04, 0.26);
    });
    body({ pb: 0 }, (chat + (70.25 - 67) * BEAT) - 0.1, 0.28, 'back.in(1.6)'); arms(A.idle, (chat + (70.3 - 67) * BEAT), 0.2, IO); body({ hRoll: 0, bend: 0, hx: 0, hipRoll: 0 }, (chat + (70.3 - 67) * BEAT), 0.3, IO);

  }

  /* ---------- NUMÉRO · la casquette : il sursaute, l'attrape au vol, la pose sur sa tête ; le sifflet lui tombe au cou ---------- */
  // cigarette : true (par défaut, comme dans les films du 24/11) = la cigarette apparaît au coin de la bouche ; false = la
  // visière seule, sans cigarette ni fumée (demande d'Adrien du 02/12/2026 pour le reel). Avec false, la révérence se fait
  // aussi sans cigarette : g.reverence({ …, cigarette: false }).
  function casquette(au, { cigarette = true } = {}) {
    const AU = au, CP = AU + BEAT;
    groove({ ...G0, gA: 0.15 }, AU - 0.2, 0.2);
    expr('wide', AU); body({ hy: 12, tall: 1.05 }, AU, 0.1, 'power2.out'); body({ hy: 0, tall: 1 }, AU + 0.1, 0.3, 'back.out(2)');
    rt.set(P, { cap: 1, capHead: 0, capHand: 0, capLift: 0, capX: 470, capY: 330, capZ: 40, capRz: -200, capRx: 20, capRy: 0, capS: 1, capHx: 84, capHy: 40, capHz: 34, capHRx: 14, capHRy: 0, capHRz: -18 }, CP - 0.7);
    body({ capX: 156 }, CP - 0.68, 0.34, 'sine.out'); body({ capRz: -18 }, CP - 0.68, 0.34, 'power1.out');
    body({ capY: 440 }, CP - 0.68, 0.17, 'power2.out'); body({ capY: 360 }, CP - 0.51, 0.17, 'power2.in');
    look(16, -12, CP - 0.64, 0.22);
    arm('R', { el: 140, az: 20, r: 1, sw: 70 }, CP - 0.66, 0.32, OUT);
    body({ capHand: 1 }, CP - 0.35, 0.05, 'none');
    arm('R', { el: 124, r: 0.88 }, CP - 0.33, 0.08, 'power2.out'); // la main encaisse
    body({ antS: 0.001 }, CP - 0.34, 0.2, IO); // l'antenne rentre
    body({ capHand: 0, capHead: 1 }, CP - 0.24, 0.22, IO); // il la pose sur sa tête, en passant par-dessus
    body({ capLift: 72 }, CP - 0.24, 0.11, 'power2.out'); body({ capLift: 0 }, CP - 0.13, 0.11, 'power2.in'); // elle passe bien au-dessus de la tête (24/11 : « ça casse à droite »)
    arm('R', A.salute, CP - 0.24, 0.22, IO); look(0, 0, CP - 0.16, 0.14);
    body({ hy: -16, headY: -9, capSy: 0.78 }, CP - 0.01, 0.07, 'power2.out'); body({ hy: 0, headY: 0, capSy: 1 }, CP + 0.06, 0.4, 'elastic.out(1,0.45)');
    expr('open', CP + 0.05);
    arm('L', A.hips, CP + 0.06, 0.4, MV);
    // remarque d'Adrien (24/11) : plus de sifflet ici ; la visière posée, la cigarette du journaliste apparaît au coin de la bouche
    if (cigarette) body({ cig: 1 }, CP + 0.08, 0.22, 'back.out(2.2)');
  }

  /* ---------- NUMÉRO · la joie : yeux ronds, saut, un tour complet, « ta-da » ---------- */
  function joie(pa) {
    const PA = pa, J0 = PA + 0.12;
    up(PA - 0.5, 0, 0.22); expr('wide', PA - 0.3); groove(G0, PA - 0.4, 0.2);
    expr('happy', PA + 0.02); us(PA + 0.14);
    hop(J0, 110, (pa + (92 - 91) * BEAT) - J0, { crouch: 46, ant: 0.26, squash: 44, noSettle: true });
    arms({ el: 34, az: -44, r: 0.9, sw: 40 }, PA - 0.2, 0.26, IO); arms({ ...A.vee, r: 0.8 }, J0 - 0.04, 0.2, 'power2.out'); arms({ r: 1, el: 164 }, J0 + 0.16, 0.2, 'back.out(2)');
    boom(PA, 0.6);
    // le tour : il prend son élan dans l'autre sens, serre les poings, tourne en sautant (quatorze images), et finit « ta-da »
    const SP = (pa + (92 - 91) * BEAT) + 0.24;
    arms(A.fists, (pa + (92 - 91) * BEAT) + 0.02, 0.22, IO);
    body({ twist: -22, hYaw: 14, hipYaw: -10 }, (pa + (92 - 91) * BEAT) + 0.02, 0.2, IO);
    body({ yaw: 360 }, SP - 0.06, 0.64, IO); rt.set(P, { yaw: 0 }, SP + 0.585);
    body({ swO: 0.85 }, SP + 0.02, 0.12, 'power1.out'); body({ swO: 0 }, SP + 0.36, 0.24, 'power1.in');
    body({ twist: 0, hYaw: 0, hipYaw: 0 }, SP, 0.3, IO);
    hop(SP + 0.04, 34, 0.48, { noAnt: true, squash: 30, settle: 0.4 });
    arms({ ...A.present, el: 140, az: 24 }, SP + 0.42, 0.34, OUT);
    puff((pa + (94 - 91) * BEAT), 1.1); up((pa + (94 - 91) * BEAT) + 0.1, 0, 0.24);

  }

  /* ---------- NUMÉRO · la révérence de fin : il ôte sa casquette, s'incline et ne se relève pas ---------- */
  // cigarette : true (par défaut) = il la prend de la main gauche avant de saluer ; false quand il n'en a pas (sans la visière)
  // mainDetendue : avec cigarette: false, la main gauche vide se détend (bras plus bas, pince à moitié fermée) ; false par défaut
  function reverence({ fin, bow, rise, tap, cigarette = true, mainDetendue = false }) {
    groove({ ...DANCE, gArm: 0 }, (bow + (99.3 - 103) * BEAT), 0.4);
    up(fin + 0.1, 0, 0.26); us((bow + (100.3 - 103) * BEAT), 0.26); expr('open', fin);
    groove(G0, (bow + (100.4 - 103) * BEAT), 0.4);
    arm('R', A.salute, mv((bow + (101 - 103) * BEAT), 0.4), 0.4, MV); // la main à la casquette
    // il prend la cigarette dans la main gauche pour saluer (remarque d'Adrien, 24/11)
    if (cigarette) {
      const CG = bow + (101.2 - 103) * BEAT;
      arm('L', { el: 128, az: 122, r: 0.8, sw: 70, wp: 0 }, CG - 0.26, 0.24, IO); rt.set(P, { cigMain: 1 }, CG);
      arm('L', { el: 38, az: -10, r: 0.92, sw: 40, wp: 0 }, CG + 0.02, 0.3, IO);
    }
    body({ hy: 6, tall: 1.04 }, (bow + (101 - 103) * BEAT) + 0.1, 0.26, IO); body({ hy: -12, tall: 0.96 }, (bow + (102 - 103) * BEAT) - 0.12, 0.12, 'power2.in'); body({ hy: 9, tall: 1.05 }, (bow + (102 - 103) * BEAT), 0.3, 'back.out(2)');
    blinkAt(bow + (101.5 - 103) * BEAT);
    const BW = bow, DN = 0.34, RS = rise;
    // il ôte sa casquette (l'antenne ressort), recule un pied, s'incline : une main sur le cœur, la casquette écartée à bout de bras
    rt.set(P, { capHx: 0, capHy: 30, capHz: 4, capHRx: 0, capHRy: 0, capHRz: 0 }, BW - DN - 0.07);
    body({ capHead: 0, capHand: 1 }, BW - DN - 0.06, 0.2, IO);
    body({ capLift: 22 }, BW - DN - 0.06, 0.1, 'power2.out'); body({ capLift: 0 }, BW - DN + 0.04, 0.1, 'power2.in');
    body({ antS: 1 }, BW - DN + 0.06, 0.4, 'elastic.out(1,0.4)');
    step('fR', { x: 14, z: -42, yaw: 34 }, BW - DN - 0.04, 0.26);
    rt.set(P.L, { tk: 0 }, BW - DN);
    arm('R', { ...A.heart, el: 62, r: 0.78 }, BW - DN + 0.04, DN, IO);
    body({ capHRx: 66, capHRz: 8, capHy: 8, capHz: 34 }, BW - DN + 0.04, DN, IO); body({ capS: 0.86 }, BW - DN + 0.04, DN, IO);
    body({ capHx: 70 }, BW - DN - 0.06, 0.14, 'power2.out'); body({ capHx: -26 }, BW - DN + 0.1, DN - 0.06, IO); // elle s'écarte du visage avant de descendre
    arm('L', { el: 74, az: -34, r: 1, sw: 50 }, BW - DN, DN + 0.06, IO);
    body({ lean: 40, hPitch: 2, hy: -14, tall: 1, hz: -18, hipYaw: 24, twist: 14 }, BW - DN, DN + 0.02, 'power2.out');
    body({ ly: 6, lx: 0 }, BW - DN, 0.1); expr('closed', BW - 0.1);
    body({ lean: 52, hy: -24, hRoll: 5 }, (bow + (104 - 103) * BEAT) - 0.14, 0.16, 'power2.in'); body({ lean: 40, hy: -14, hRoll: 0 }, (bow + (104 - 103) * BEAT) + 0.02, 0.36, 'back.out(2)');
    // mainDetendue (sans cigarette seulement ; relecture du reel, 02/12/2026) : la main gauche n'a rien à tenir ; tendue à
    // l'horizontale, la pince ouverte semblait attendre la cigarette. Le bras descend un peu, la pince se referme à moitié.
    // Par défaut (false), rien ne change : c'est la révérence du V3 OPUS (le gabarit youtube s'en sert sans cigarette).
    if (mainDetendue && !cigarette) { arm('L', { el: 38, az: -58 }, BW + 0.12, 0.5, IO); to(P.L, { serre: 3.4 }, BW - DN, 0.24, IO); }
    else arm('L', { el: 52, az: -70 }, BW + 0.12, 0.5, IO);
    // V3 OPUS : il ne se relève pas. Sur le second coup il salue encore un peu plus bas, puis il tient la révérence jusqu'au bout,
    // en respirant à peine
    groove(G0, BW, 0.2);
    body({ lean: 47, hy: -19, capHRx: 74 }, RS - 0.1, 0.1, 'power2.in'); body({ lean: 43, hy: -16, capHRx: 68 }, RS + 0.02, 0.5, 'back.out(1.6)');
    for (let k = 106; k <= 112; k += 2) { body({ hy: -14, puff: 1.015 }, B(k), BEAT, 'sine.inOut'); body({ hy: -16, puff: 1 }, B(k + 1), BEAT, 'sine.inOut'); }
    body({ lean: 47 }, tap - 0.06, 0.08, 'power2.out'); body({ lean: 43 }, tap + 0.02, 0.4, 'back.out(1.6)');

  }

  /* ---------- NUMÉRO · la potion magique : il boit, il tremble de plus en plus, puis la force éclate (remarque d'Adrien, 24/11) ---------- */
  // t : l'instant où la force éclate. boire : false (par défaut, remarque d'Adrien du 24/11 : « juste l'effet ») = il ne boit rien,
  // la force monte en lui d'elle-même ; true = il boit d'abord une fiole (environ 1,8 s avant)
  function potionMagique(t, { boire = false } = {}) {
    groove({ ...G0 }, t - 2, 0.3);
    if (!boire) {
      // ça monte : il sent quelque chose, se fige, les yeux s'écarquillent, l'antenne s'allume
      look(0, 8, t - 1.3, 0.2); expr('wide', t - 1.2); pulse('ballGlow', 1, t - 1.2, 0.4);
      arms({ ...A.fists, r: 0.66 }, t - 1.1, 0.3, IO);
      body({ shake: 1.2 }, t - 1.0, 0.1, 'none');
    } else {
    // il sort la fiole de derrière son dos et la regarde, curieux
    arm('R', A.back, t - 1.95, 0.22, IO); rt.set(P, { fio: 0.001, fioTilt: 0, fioLiq: 1 }, t - 1.74);
    arm('R', { el: 74, az: 70, r: 0.74, sw: 40, wp: 0 }, t - 1.72, 0.28, 'back.out(1.6)'); body({ fio: 1 }, t - 1.72, 0.2, 'back.out(2)');
    look(14, 12, t - 1.6, 0.2); expr('wide', t - 1.55); pulse('ballGlow', 0.8, t - 1.5, 0.3);
    // il boit d'un trait : la fiole monte à la bouche, la tête part en arrière, les yeux se ferment, le liquide descend
    arm('R', { el: 146, az: 120, r: 0.7, sw: 80, wp: 0 }, t - 1.25, 0.22, IO); body({ fioTilt: 115 }, t - 1.2, 0.2, IO); // la fiole monte jusqu'à la bouche
    body({ hPitch: -20, lean: -6 }, t - 1.18, 0.22, IO); expr('closed', t - 1.1);
    body({ fioLiq: 0.05 }, t - 1.05, 0.42, 'none');
    [t - 1.0, t - 0.86, t - 0.72].forEach((g) => { body({ headY: -4 }, g, 0.06, 'power1.out'); body({ headY: 0 }, g + 0.06, 0.07, 'power1.in'); }); // glou, glou, glou
    // il baisse la fiole, la lâche ; ses yeux s'écarquillent : ça monte
    body({ hPitch: 0, lean: 0, fioTilt: 0 }, t - 0.6, 0.14, IO); expr('wide', t - 0.56);
    body({ fio: 0 }, t - 0.5, 0.14, 'power2.in'); arm('R', { el: 30, az: 40, r: 0.9, sw: 30 }, t - 0.5, 0.16, IO);
    }
    // il tremble de plus en plus fort, se ramasse et gonfle, le vert lui monte
    arms({ ...A.fists, r: 0.6 }, t - 0.45, 0.2, IO);
    body({ shake: 2.5 }, t - 0.5, 0.1, 'none'); body({ shake: 11 }, t - 0.08, 0.4, 'power2.in');
    body({ hy: -26, tall: 0.9, puff: 1.16, lean: 6, tint: 0.55, ballGlow: 1.2 }, t - 0.48, 0.44, 'power1.in');
    // BOUM : la force éclate, il bondit, les éclairs, bras en V ; puis les biceps
    body({ shake: 0 }, t - 0.02, 0.03, 'none');
    rt.fromTo(P, { boltS: 0.6, boltO: 1 }, { boltS: 1.3, boltO: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, t - 0.03);
    boom(t); expr('happy', t);
    hop(t + 0.02, 70, 0.44, { noAnt: true, crouch: 0, squash: 34, settle: 0.5 });
    arms(A.vee, t - 0.02, 0.16, 'power2.out');
    body({ puff: 1.08 }, t + 0.1, 0.3, IO);
    arms(A.biceps, t + 0.5, 0.26, 'back.out(2)'); puff(t + 0.78, 1.14);
    armsDown(A.idle, t + 1.35, 0.4); body({ puff: 1 }, t + 1.35, 0.4, IO); us(t + 1.3, 0.25);
  }

  /* ---------- NUMÉRO · à pas de loup : sur la pointe des pieds, le plus discret possible, comme dans les dessins animés ---------- */
  // (remarque d'Adrien, 24/11) : courbé, genoux pliés, les mains levées devant lui comme des pattes, un grand pas lent par temps,
  // le genou monte haut et le pied se repose en silence sur la pointe ; la tête tourne pour vérifier que personne ne le voit.
  // t0 → t1 : la marche ; dx : de combien il avance à l'écran (vers la droite si positif)
  function pasDeLoup(t0, t1, { dx = 90 } = {}) {
    const D2 = Math.PI / 180, PT = 30, ZB = 60, sur = (z) => ({ y: ZB * Math.sin(PT * D2), z: z + ZB * (1 - Math.cos(PT * D2)), pitch: PT });
    const PATTE = { el: 64, az: 108, r: 0.56, sw: 38, wp: 48, wr: 0, wy: 0, hold: 0 }; // le poignet tombe, comme une patte
    groove({ ...G0 }, t0 - 0.5, 0.3);
    // il se met en position : de profil, courbé, sur les pointes, les mains devant lui
    look(30, 4, t0 - 0.5, 0.25); body({ yaw: 62, lean: 12, hy: -6, tall: 0.98, hPitch: -6 }, t0 - 0.45, 0.4, IO); // à peine fléchi : sur les pointes, un bassin trop bas replie les genoux (24/11)
    arms(PATTE, t0 - 0.45, 0.4, IO); expr('wide', t0 - 0.4);
    for (const k of ['fL', 'fR']) to(P[k], { ...sur(k === 'fL' ? -14 : 14), x: 0 }, t0 - 0.4, 0.3, IO);
    body({ gx: RB.gx + dx }, t0, t1 - t0, 'sine.inOut'); // il avance tout doucement
    // un grand pas lent par temps : le genou monte, le pied se repose sur la pointe, devant l'autre
    let i = 0;
    for (let t = t0; t < t1 - 0.1; t += BEAT, i++) {
      const k = i % 2 ? 'fL' : 'fR', f = P[k], devant = 22;
      to(f, { y: 50, pitch: 46, z: 26 }, t, BEAT * 0.45, 'sine.out'); // le genou monte, la pointe tendue
      to(f, { ...sur(devant), x: 0 }, t + BEAT * 0.45, BEAT * 0.5, 'sine.in'); // il le repose en silence, sur la pointe
      to(P[k === 'fL' ? 'fR' : 'fL'], { ...sur(-devant), x: 0 }, t + BEAT * 0.2, BEAT * 0.7, 'sine.inOut'); // l'autre pied reste derrière
      body({ hy: 0, lean: 10 }, t, BEAT * 0.45, 'sine.out'); body({ hy: -6, lean: 13 }, t + BEAT * 0.45, BEAT * 0.5, 'sine.in'); // il monte et redescend avec le pas
      arm(k === 'fL' ? 'R' : 'L', { el: 72, r: 0.6 }, t, BEAT * 0.5, 'sine.inOut'); arm(k === 'fL' ? 'L' : 'R', { el: 58, r: 0.54 }, t, BEAT * 0.5, 'sine.inOut');
      if (i % 2 === 1) look(i % 4 === 1 ? -10 : 34, i % 4 === 1 ? 0 : 6, t + BEAT * 0.3, 0.3); // il regarde derrière lui, puis devant
    }
    // il s'arrête, se redresse et nous regarde, l'air de rien
    for (const k of ['fL', 'fR']) to(P[k], { x: 0, y: 0, z: 0, pitch: 0, yaw: 9 }, t1, 0.3, IO);
    body({ yaw: 0, lean: 0, hy: 0, tall: 1, hPitch: 0 }, t1, 0.35, IO); armsDown(A.idle, t1 + 0.02, 0.36);
    us(t1 + 0.05, 0.25); expr('happy', t1 + 0.1); blinkAt(t1 + 0.45);
  }

  /* ---------- NUMÉRO · la danse : cinq figures qui s'enchaînent sans à-coup (remarques d'Adrien, 24/11 : « plus évoluée et plus smooth », « une vague hip-hop ») ---------- */
  // t0 : le premier temps ; n : le nombre de temps (par paquets de deux par figure) ; ampl : l'amplitude (1 = pleine, le reel danse à 0,5)
  function danse(t0, n = 10, ampl = 0.8) {
    const ft = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k[0] === 'g' ? x * ampl : x]));
    const fig = (v, t, d = 0.6) => body(ft(v), t - d / 2, d, IO); // chaque figure arrive en fondu, à cheval sur le temps
    const FIG = [
      // 1 · le balancé : un pas de côté par temps, les hanches et les bras suivent
      () => ({ v: { gA: 0.55, gSway: 1, gStep: 1, gArm: 0.7, gNod: 0.5, gTw: 0.35, gFlap: 0, gPunch: 0 }, bras: A.jog }),
      // 2 · les épaules : bras à hauteur d'épaule, l'un monte quand l'autre descend, le buste roule
      () => ({ v: { gA: 0.45, gSway: 0.6, gStep: 0.5, gArm: 0, gNod: 0.6, gTw: 0.9, gFlap: 1, gPunch: 0 } }),
      // 3 · le poing au ciel, en alternance, sur un rebond plus franc
      () => ({ v: { gA: 0.8, gSway: 0.7, gStep: 0.7, gArm: 0.4, gNod: 0.4, gTw: 0.6, gFlap: 0, gPunch: 1 } }),
      // 4 · la vague hip-hop (remarque d'Adrien, 24/11) : une onde part de la main gauche, traverse les épaules jusqu'à la main droite,
      //     puis descend de la tête au bassin, qui finit par un coup vers l'avant
      () => ({ v: { gA: 0.25, gSway: 0.35, gStep: 0.3, gArm: 0, gNod: 0, gTw: 0, gFlap: 0, gPunch: 0 }, vague: true }),
      // 5 · le tour lent : il tourne sur lui-même en deux temps, bras ouverts vers le bas
      () => ({ v: { gA: 0.35, gSway: 0.3, gStep: 0.4, gArm: 0, gNod: 0.3, gTw: 0, gFlap: 0, gPunch: 0 }, tour: true }),
    ];
    // l'onde : chaque articulation suit la précédente avec un léger retard, aller puis retour, puis le roulé du haut vers le bas
    const vague = (t) => {
      const H = { el: 90, az: 4, r: 1, sw: 70, wp: 0 }, d = 0.075, S = 'sine.inOut';
      arms(H, t - 0.3, 0.3, IO);
      // aller : main gauche → coude gauche → épaules → coude droit → main droite
      arm('L', { wp: -38 }, t, 0.14, S); arm('L', { wp: 10 }, t + 0.14, 0.16, S);
      arm('L', { el: 104, r: 0.86 }, t + d, 0.14, S); arm('L', { el: 90, r: 1 }, t + d + 0.14, 0.16, S);
      body({ bend: -9, hRoll: 6 }, t + 2 * d, 0.14, S); body({ bend: 9, hRoll: -6 }, t + 3 * d, 0.16, S); body({ bend: 0, hRoll: 0 }, t + 3 * d + 0.16, 0.16, S);
      arm('R', { el: 104, r: 0.86 }, t + 4 * d, 0.14, S); arm('R', { el: 90, r: 1 }, t + 4 * d + 0.14, 0.16, S);
      arm('R', { wp: -38 }, t + 5 * d, 0.14, S); arm('R', { wp: 10 }, t + 5 * d + 0.14, 0.16, S);
      // le roulé du haut vers le bas, sur le deuxième temps : la tête, le buste, puis le bassin qui part vers l'avant
      const t2 = t + BEAT;
      arms({ el: 60, az: 40, r: 0.8, sw: 40, wp: 0 }, t2 - 0.12, 0.24, IO);
      body({ hPitch: 14 }, t2, 0.12, S); body({ hPitch: -6 }, t2 + 0.12, 0.14, S); body({ hPitch: 0 }, t2 + 0.26, 0.14, S);
      body({ lean: 12 }, t2 + 0.08, 0.13, S); body({ lean: -5 }, t2 + 0.21, 0.14, S); body({ lean: 0 }, t2 + 0.35, 0.14, S);
      body({ hipPitch: -14, hz: 16, hy: -10 }, t2 + 0.18, 0.13, S); body({ hipPitch: 6, hz: -4, hy: -4 }, t2 + 0.31, 0.12, S); body({ hipPitch: 0, hz: 0, hy: 0 }, t2 + 0.43, 0.2, 'back.out(2)');
      expr('happy', t2 + 0.3);
    };
    expr('happy', t0 - 0.1);
    for (let i = 0; i < n / 2; i++) {
      const t = t0 + i * 2 * BEAT, f = FIG[i % FIG.length]();
      fig(f.v, t);
      if (f.vague) vague(t);
      else if (f.bras) arms(f.bras, t - 0.25, 0.5, IO);
      else if (!f.tour) arms(A.idle, t - 0.25, 0.5, IO);
      if (f.tour) {
        arms({ el: 40, az: 10, r: 1, sw: 50, wp: -14 }, t - 0.25, 0.5, IO);
        body({ yaw: 360 }, t, 2 * BEAT, 'sine.inOut'); rt.set(P, { yaw: 0 }, t + 2 * BEAT + 0.001);
        look(0, -6, t + BEAT, 0.3);
      }
      if (i % 2 === 1) blinkAt(t + BEAT * 0.5);
    }
    const tf = t0 + n * BEAT;
    fig({ ...G0, gFlap: 0, gPunch: 0 }, tf, 0.6); arms(A.idle, tf - 0.2, 0.5, MV); us(tf, 0.3); expr('open', tf + 0.2);
  }

  /* ---------- NUMÉRO · il étudie : un pupitre d'écolier sort du sol sous lui, il recopie le site dans son cahier ---------- */
  // Demande d'Adrien (02/12/2026) : « qu'il s'assoie à une table d'écolier et qu'il étudie quand il passe sur le site, et que
  // ça parte après, pour qu'on voie qu'il apprend vraiment ».
  //   debut  : le temps où le pupitre sort du sol et atteint sa taille. Tino a sauté un demi-temps avant ; il se pose sur le
  //            banc un demi-temps après, prend son crayon debout dans l'encrier et soulève la couverture du cahier du bout
  //            du crayon (au moins un temps et demi avant la première ligne).
  //   lignes : les instants où une ligne du site s'allume (6 au plus). À chacun, il lève la tête vers le site (sur le temps),
  //            puis la recopie au crayon (une ligne s'écrit dans le cahier) ; sa boule d'antenne s'allume d'un cran.
  //            Après la dernière : il lâche son crayon sur la page, un petit oui de la tête (« j'ai compris »).
  //   fin    : le temps où il est de nouveau debout à sa place, le pupitre rentré dans le sol (il saute un temps avant ;
  //            au moins deux temps après la dernière ligne).
  //   yaw    : l'orientation du pupitre (et de Tino assis) ; plongee : de combien on le voit d'en haut, en degrés (le temps
  //            du numéro seulement, pour qu'on voie le plateau et le cahier).
  //   gx     : où sort le pupitre (par défaut à la place de Tino). Le film y amène Tino avant debut − ½ temps (en marchant,
  //            et il doit y être arrêté : le numéro ne le déplace pas, sinon ses jambes traversent le bois qui pousse) ;
  //            en repartant, il retombe à sa place.
  //   site   : { yaw, pitch } de sa tête quand il regarde le site. Par défaut, il se tourne vers l'écran, en haut : la tête
  //            part du côté où il est tourné et se lève franchement, elle ne revient pas vers la caméra.
  // Retour d'Adrien (02/12/2026) : « là il nous regarde nous et il lève les yeux, on ne sait pas trop où il regarde » ; il
  // voulait le pupitre plus à gauche, Tino tourné à 45°, et qu'on le voie lever la tête vers l'écran. D'où yaw 45 (25 avant)
  // et le regard tourné vers l'écran (avant : ramené vers la caméra, { yaw: -0.85 * yaw, pitch: UP - plongee - 8 }).
  // Pendant le numéro, le film n'ajoute ni groove() ni geste de bras : il est assis.
  const ASSIS = { hy: -29, hz: -12 }; // ses cuisses posées sur le banc (PUPITRE.YA dans modele.js)
  function etudier({ debut, fin, lignes = [], yaw = 45, plongee = 18, gx = RB.gx, site = null }) {
    const BT = BEAT, t0 = debut - 0.5 * BT, pose = debut + 0.5 * BT, T1 = fin - BT; // décollage, posé sur le banc, redécollage
    const L = lignes.slice(0, 6);
    const feet = (v, t, d, e) => { for (const f of [P.fL, P.fR]) to(f, v, t, d, e); };
    const main = (k, v, t) => rt.set(P[k], v, t);
    const ik = (k, w, t, d = 0.14, e = IO) => to(P[k], { ik: w }, t, d, e);
    // la main passe d'une cible à l'autre en douceur (modele.js : q.cibleB, q.vers)
    const versCible = (k, c, t, d = 0.16, v = {}) => { rt.set(P[k], { cibleB: c }, t); to(P[k], { vers: 1, ...v }, t, d, IO); rt.set(P[k], { cible: c, vers: 0 }, t + d + 0.001); };
    const SITE = site ?? { yaw: 0.55 * yaw, pitch: UP - plongee - 14 }, CAHIER = { yaw: 0.15 * yaw, pitch: 20 }; // où regarder : le site (en haut de l'écran), le cahier
    const SAUT = 52, MONTE = 0.46 * BT, DESC = 0.54 * BT; // le saut : sa hauteur, le temps de monter et de redescendre
    const BRAS = { el: 96, az: 74, r: 0.7, sw: 50, pz: -0.3 }; // ses bras libres quand il est assis : les mains au-dessus du plateau

    /* --- l'entrée : il se tourne, se ramasse, saute ; le pupitre sort du sol sous lui sur le temps ; il se pose sur le banc --- */
    groove(G0, t0 - 0.5, 0.25);
    look(0, 14, t0 - 0.42, 0.18); expr('wide', t0 - 0.34);
    body({ yaw }, t0 - 0.32, 0.26, IO); // il se tourne vers sa place avant de sauter
    body({ hy: -34, tall: 0.93, lean: 6 }, t0 - 0.26, 0.22, 'power2.out');
    body({ hy: 4, tall: 1.05, lean: -3 }, t0 - 0.05, 0.07, 'power2.in');
    arms({ el: 36, az: -40, r: 0.92, sw: 40 }, t0 - 0.26, 0.22, IO); arms(BRAS, t0 - 0.03, 0.22, 'power2.out');
    body({ jump: SAUT }, t0, MONTE, 'power2.out'); body({ jump: 0 }, t0 + MONTE, DESC, 'power2.in');
    // (avec gx, le film a déjà amené Tino là où sort le pupitre : le numéro ne le déplace pas, le pupitre pousse sous lui)
    body({ hy: ASSIS.hy, hz: ASSIS.hz, tall: 1, lean: 2 }, t0 + 0.03, 0.2, IO);
    body({ plongee }, t0 - 0.05, pose - t0 + 0.15, IO);
    expr('happy', t0 + 0.05);
    // en l'air, les pieds se replient sous lui : hors de l'emprise du caisson, au-dessus du banc qui pousse
    feet({ y: 6, z: -22, x: 0, pitch: 10, yaw: 4, roll: 0 }, t0 - 0.02, 0.1, 'power2.out');
    // au sommet, on les tient en hauteur vraie (ils ne suivent plus le saut) : au-dessus de l'assise, sous le caisson
    rt.set(P.fL, { air: 0, y: 6 + SAUT }, t0 + MONTE); rt.set(P.fR, { air: 0, y: 6 + SAUT }, t0 + MONTE);
    feet({ y: 52 }, t0 + MONTE, 0.25 * BT, IO);
    // le pupitre sort du sol et atteint sa taille pile sur le temps
    rt.set(P, { pup: 0.001, pupGx: gx, pupGy: RB.gy, pupS: RB.s, pupYaw: yaw, cahO: 0, cahL: 0, cray: 0, crayT: 1, crayPose: 0 }, debut - 0.19);
    body({ pup: 1 }, debut - 0.18, 0.18, 'power2.out');
    // les pieds passent sous le caisson quand il est assez bas (les tibias ne touchent pas le bois), puis se posent au sol
    feet({ z: 44, pitch: 0, yaw: 4 }, debut + 0.25 * BT, 0.17 * BT, 'sine.inOut');
    feet({ y: 0 }, debut + 0.4 * BT, pose - debut - 0.4 * BT, 'power2.in');
    // posé : le buste s'écrase un peu et rebondit ; le bassin, lui, reste sur le banc
    body({ tall: 0.93, headY: -8, lean: 7 }, pose - 0.02, 0.06, 'power2.out'); body({ tall: 1, headY: 0, lean: 6 }, pose + 0.05, 0.4, 'elastic.out(1,0.5)');
    expr('open', pose + 0.1);
    // la main gauche se pose sur le plateau, à gauche, dès qu'il est assis (hors du chemin de la couverture qui retombe)
    main('L', { cible: 0, cibleB: 0, vers: 0, ix: -84, iy: 3, iz: -6, lev: 22 }, pose - 0.1); ik('L', 1, pose - 0.08, 0.22); to(P.L, { sw: 34, pz: -0.6 }, pose - 0.08, 0.22);

    /* --- il prend son crayon dans l'encrier, soulève la couverture du bout du crayon, pose la main gauche sur le cahier --- */
    // (le temps qu'il reste avant la première ligne : k(0) = posé sur le banc, k(1) = juste avant la première ligne)
    const L0 = L.length ? L[0] : pose + 2 * BT;
    const prep = Math.max(0.5, L0 - pose - 0.1), k = (x) => pose + x * prep;
    look(CAHIER.yaw + 8, 16, pose + 0.02, 0.14); expr('down', k(0.05));
    // la pince droite va au-dessus du crayon debout dans l'encrier (mors ouverts), descend autour, serre, le tire
    body({ lean: 18 }, pose + 0.02, 0.24 * prep, IO); // il se penche pour l'attraper
    main('R', { cible: 3, cibleB: 3, vers: 0, lev: 60, serre: 0 }, pose); ik('R', 1, pose + 0.02, 0.2 * prep);
    to(P.R, { sw: 85, pz: -0.2 }, pose + 0.02, 0.2); // le coude haut : l'avant-bras arrive à plat, la pince prend le crayon debout
    to(P.R, { lev: 0 }, k(0.18), 0.14 * prep, 'power2.inOut');
    to(P.R, { serre: 1.9 }, k(0.32), 0.04); rt.set(P, { cray: 1, crayT: 1 }, k(0.33));
    to(P.R, { lev: 22 }, k(0.35), 0.13 * prep, 'power2.out'); // il le sort de l'encrier
    // du bout du crayon, il soulève la couverture par son coin ; elle retombe toute seule de l'autre côté
    versCible('R', 1, k(0.5), 0.14 * prep, { lev: 0, sw: 45, pz: -0.3 }); body({ lean: 6 }, k(0.45), 0.2 * prep, IO);
    look(CAHIER.yaw + 6, 16, k(0.5), 0.14);
    body({ cahO: 0.3 }, k(0.65), 0.15 * prep, 'power1.in'); body({ lean: 1 }, k(0.62), 0.12, IO); // il se redresse : la couverture passe devant lui
    body({ cahO: 1 }, k(0.8), 0.22, 'bounce.out');
    // la main attend à droite, plus haut, que la couverture soit tombée, puis la mine va au début de la première ligne
    rt.set(P.R, { ix: 62, iy: 30, iz: 6 }, k(0.8)); versCible('R', 0, k(0.8), 0.1, { lev: 0 });
    versCible('R', 2, L0 - 0.08, 0.2, { lev: 4 }); body({ lean: 10 }, k(0.8) + 0.12, 0.2, IO);
    // la main gauche se pose sur la page de gauche, une fois la couverture retombée (elle tient le cahier)
    const tg = Math.max(k(0.8) + 0.26, L0 - 0.06); // après les rebonds de la couverture
    to(P.L, { ix: -44, iz: 2, lev: 40, sw: 70, pz: -0.5 }, tg, 0.14, IO); to(P.L, { lev: 30 }, tg + 0.12, 0.12, 'power2.out'); // elle s'y pose d'en haut

    /* --- les lignes : il lève la tête vers le site sur le temps, puis la recopie ; l'antenne s'allume d'un cran --- */
    // la durée de l'écriture d'une ligne : ce que laisse la ligne suivante (il relève la tête un peu avant), ou, pour la
    // dernière, la fin (lâcher le crayon et dire oui avant de sauter)
    const ECRIT = 0.2; // il écrit à partir de t + ECRIT : la tête est restée levée jusque-là
    const duree = (i) => i + 1 < L.length ? Math.min(0.6, Math.max(0.15, L[i + 1] - 0.1 - L[i] - ECRIT))
      : Math.max(0.15, Math.min(0.6 * BT, T1 - 0.2 - L[i] - ECRIT)); // la dernière : au même rythme, s'il a le temps
    L.forEach((t, i) => {
      const ecr = duree(i);
      // il lève les yeux, puis la tête, vers la ligne qui s'allume : la tête arrive sur le temps et y reste un instant
      look(SITE.yaw, SITE.pitch, t - 0.1, 0.1); expr('open', t - 0.12); body({ lean: 0 }, t - 0.12, 0.12, IO);
      to(P.R, { lev: 5 }, t - 0.1, 0.08);
      // il replonge dans son cahier et recopie la ligne
      look(CAHIER.yaw, CAHIER.pitch, t + ECRIT - 0.06, 0.08); expr('down', t + ECRIT - 0.04); body({ lean: 10 }, t + ECRIT - 0.08, 0.12, IO);
      to(P.R, { lev: 0 }, t + ECRIT - 0.04, 0.04);
      rt.fromTo(P, { cahL: i }, { cahL: i + 1, duration: ecr, ease: 'none', immediateRender: false }, t + ECRIT);
      // c'est appris : l'antenne monte d'un cran et reste allumée
      const ta = t + ECRIT + ecr;
      body({ ballGlow: 0.5 * (i + 1), ballHalo: 0.28 * (i + 1) }, ta - 0.02, 0.12, 'back.out(2.5)');
      rt.fromTo(P, { ballS: 1.4 }, { ballS: 1, duration: 0.24, ease: 'power2.out', immediateRender: false }, ta);
      to(P.R, { lev: 3 }, ta, 0.05);
    });

    /* --- la fin : il lâche son crayon, oui de la tête ; il saute, le pupitre rentre dans le sol, il retombe debout --- */
    const tl = L.length ? L[L.length - 1] + ECRIT + duree(L.length - 1) : pose + prep; // fin de la dernière ligne
    const dep = Math.min(tl + 0.04, T1 - 0.16); // le crayon se couche en biais sur la page
    rt.set(P, { crayPose: 1 }, dep); to(P.R, { serre: 0 }, dep, 0.05); body({ crayT: 0 }, dep + 0.02, 0.12, 'power2.in'); rt.set(P, { cray: 0 }, dep + 0.15);
    to(P.R, { lev: 14 }, dep, 0.1, 'power2.out');
    // « j'ai compris », en nous regardant : dès qu'il lâche le crayon, la tête quitte le cahier et se relève vers la caméra,
    // les yeux ^^. Le regard est corrigé de la plongée et du trois-quarts (relecture du reel, 02/12/2026 : avec look(0, 4),
    // il gardait le nez dans le cahier et ne nous regardait qu'en sautant). Dans le reel, il saute aussitôt après : le regard
    // et les yeux disent « j'ai compris » ; s'il a le temps, un vrai oui de la tête, puis un clin d'œil.
    const NOUS = { yaw: -0.8 * yaw, pitch: -0.6 * plongee };
    const dr = Math.min(0.16, Math.max(0.08, T1 - 0.04 - dep)); // la tête est relevée avant qu'il ne décolle
    look(NOUS.yaw, NOUS.pitch, dep, dr); expr('happy', dep + 0.02);
    const oui = dep + dr + 0.1; // le menton plonge dès que la tête est relevée, et remonte avant qu'il ne décolle
    if (T1 + 0.04 - oui > 0.2) { body({ hPitch: NOUS.pitch + 14 }, oui - 0.1, 0.1, 'power2.in'); body({ hPitch: NOUS.pitch }, oui, 0.2, 'back.out(2.2)'); }
    if (T1 - oui > 0.36) blinkAt(oui + 0.26); // s'il reste un moment avant de sauter : un clin d'œil, content
    ik('R', 0, dep + 0.12, 0.16); ik('L', 0, dep + 0.12, 0.16); // les mains reviennent au-dessus du plateau (BRAS)
    // il pousse sur ses bras et saute
    body({ lean: 4, tall: 0.97 }, T1 - 0.14, 0.12, 'power2.out');
    body({ jump: SAUT }, T1, MONTE, 'power2.out'); body({ jump: 0 }, T1 + MONTE, DESC, 'power2.in');
    if (gx !== RB.gx) body({ gx: RB.gx }, T1 + 0.5 * BT, 0.5 * BT, 'sine.in'); // il retombe à sa place : il ne part de côté qu'au sommet du saut, quand le pupitre rentre dans le sol
    body({ hy: 0, hz: 0, lean: 0, tall: 1.04 }, T1 + 0.04, 0.2, IO);
    arms({ el: 84, az: 30, r: 0.86, sw: 50, pz: 0 }, T1, 0.2, 'power2.out');
    // les pieds (en hauteur vraie) : ils se lèvent sous le caisson, repassent au-dessus du banc, se replient sous lui, puis
    // redescendent avec lui
    feet({ y: 54 }, T1, 0.25 * BT, 'power2.out');
    feet({ z: -22, pitch: 10, yaw: 4 }, T1 + 0.12 * BT, 0.22 * BT, IO);
    feet({ y: 58 }, T1 + 0.25 * BT, 0.3 * BT, IO);
    body({ yaw: 0, pupYaw: 0, plongee: 0 }, T1 + 0.02, BT - 0.1, IO); // le pupitre tourne avec lui en rentrant
    body({ hYaw: 0, hPitch: 0, lx: 0, ly: 0 }, T1 + 0.02, BT - 0.1, IO); // sa tête suit : il continue de nous regarder
    // le pupitre rentre dans le sol pendant qu'il est en l'air : il a disparu un quart de temps avant qu'il retombe
    body({ pup: 0 }, fin - 0.25 * BT - 0.2, 0.2, 'power2.in'); rt.set(P, { pup: 0, cahO: 0, cahL: 0 }, fin - 0.25 * BT + 0.01);
    body({ ballGlow: 0, ballHalo: 0 }, T1 + 0.1, BT, IO);
    // il retombe debout à sa place, sur le temps
    feet({ y: 0, z: 0, pitch: 0, yaw: 9 }, fin - 0.33 * BT, 0.31 * BT, 'power2.in');
    rt.set(P.fL, { air: 1 }, fin + 0.04); rt.set(P.fR, { air: 1 }, fin + 0.04);
    body({ hy: -24, tall: 0.92 }, fin - 0.02, 0.07, 'power2.out'); body({ hy: 0, tall: 1 }, fin + 0.06, 0.4, 'elastic.out(1,0.45)');
    armsDown(A.idle, fin - 0.04, 0.36); us(fin, 0.22); expr('open', fin + 0.05);
  }

  /* ====================================================================== */
  /* LE FAR WEST (reel « Hotel Quedo », 03/12/2026, demande d'Adrien) : un Tino cow-boy, lent, qui sait ce qu'il veut.
     Les accessoires sont dans modele.js (makeFarWest) ; leurs paramètres dans jeu.js (chap, gav, ceint, colt, bottes, guit,
     chaise, bascule, sepia…). Les bras se posent par des points du buste (vers) : épaules en (±84, 98, 0), bras de 104. */
  const DEG = 180 / Math.PI, SH = { L: [-84, 98, 0], R: [84, 98, 0] };
  /** La pose d'un bras qui va toucher un point du buste [x, y, z] (hors de portée : bras tendu dans sa direction). */
  const vers = (k, [x, y, z], extra = {}) => {
    const s = k === 'L' ? -1 : 1, [sx, sy, sz] = SH[k], dx = x - sx, dy = y - sy, dz = z - sz, d = Math.hypot(dx, dy, dz) || 1;
    return { el: Math.acos(Math.max(-1, Math.min(1, -dy / d))) * DEG, az: Math.atan2(dz, s * dx) * DEG, r: Math.min(1, d / 104), ...extra };
  };
  // ASSIS (plus haut, numéro « il étudie ») : les cuisses sur l'assise ; la chaise a la hauteur du banc du pupitre
  const PIEDS_ASSIS = { x: 0, y: 0, z: 44, pitch: 0, yaw: 4, roll: 0 };
  const PIEDS_DEBOUT = { x: 0, y: 0, z: 0, pitch: 0, yaw: 9, roll: 0 };
  // la guitare en position de jeu : la main gauche sur le manche, la droite devant les cordes (repère du buste).
  // v8 (Adrien : « son bras casse dans la guitare ») : pose calculée pour que rien ne traverse la caisse : le coude droit levé
  // au-dessus du bord (sw 50, pz 2,17), la pince à 20 au-dessus des cordes ; la gratte suit l'axe des cordes (GRATTE), de +24
  // à −22 au plus. Le manche part vers le haut à gauche et avance vers nous (MANCHE_AXE : vers la tête du manche).
  const MANCHE = [-18.5, 130.9, 115.7], ROSACE = [88.45, 62.12, 67.12];
  const GRATTE = [0.483, 0.682, -0.549], MANCHE_AXE = [-0.676, 0.689, 0.261];
  const MD = { sw: 50.2, pz: 2.17, wp: 0, wr: 0, wy: 0, tk: 0 }, MG = { sw: 70, pz: 0, wp: 0, wr: 0, wy: 0, tk: 0 };
  const le = (P0, ax, k) => P0.map((x, i) => x + ax[i] * k);
  const mainsGuitare = (t, d = 0.3, e = IO) => { arm('L', vers('L', MANCHE, MG), t, d, e); arm('R', vers('R', ROSACE, MD), t, d, e); };
  /** Un coup de guitare à l'instant t : la main droite descend le long des cordes (vite), puis remonte (lentement). */
  const gratte = (t, amp = 1) => {
    const a = Math.min(1, amp);
    arm('R', vers('R', le(ROSACE, GRATTE, 24 * a), MD), t - 0.2, 0.17, 'power2.inOut');
    arm('R', vers('R', le(ROSACE, GRATTE, -22 * a), MD), t - 0.03, 0.09, 'power3.in');
    arm('R', vers('R', ROSACE, MD), t + 0.08, 0.36, 'sine.out');
  };

  /** Il est assis sur sa chaise (d'un coup à l'instant t, ou en s'asseyant sur d secondes). las : épuisé, tout tombe. */
  function sAsseoir(t, { d = 0, las = false, libre = false } = {}) {
    if (!libre) rt.set(P, { chaise: 1 }, Math.max(0, t - d - 0.01));
    const v = { ...ASSIS, tall: 1, lean: las ? 22 : 4, puff: 1 };
    if (d) { body({ hy: -40, lean: las ? 30 : 10, tall: 0.94 }, t - d, d * 0.8, 'power2.in'); body(v, t - d * 0.2, d * 0.5, 'back.out(1.6)'); }
    else rt.set(P, v, t);
    for (const f of [P.fL, P.fR]) d ? to(f, PIEDS_ASSIS, t - d, d, IO) : rt.set(f, PIEDS_ASSIS, t);
    if (las) {
      look(0, 30, t - d * 0.5, Math.max(0.2, d)); expr('down', t);
      const pend = { el: 6, az: 60, r: 1, sw: 20, wp: 0, hold: 0 };
      d ? arms(pend, t - d * 0.6, d * 0.8, IO) : (rt.set(P.L, pend, t), rt.set(P.R, pend, t));
    }
  }
  /** Il se lève de sa chaise (arrive debout à l'instant t). */
  function seLever(t, { d = 0.6, las = false } = {}) {
    body({ lean: las ? 26 : 16, hy: ASSIS.hy - 6 }, t - d, d * 0.4, IO);
    body({ hy: 0, hz: 0, lean: las ? 8 : 0, tall: 1 }, t - d * 0.6, d * 0.6, las ? 'sine.inOut' : 'back.out(1.4)');
    for (const f of [P.fL, P.fR]) to(f, PIEDS_DEBOUT, t - d * 0.7, d * 0.6, IO);
  }
  /** Assis, il joue de la guitare (tenue en position de jeu) : un coup à chaque instant de grattes ; la tête dodeline sur les
      temps, le pied droit bat la mesure. cache : le chapeau rabattu sur les yeux (on ne voit pas son visage). */
  function guitare({ debut, fin, grattes = [], cache = true, pied = true }) {
    rt.set(P, { guit: 1, guitT: 1 }, debut);
    mainsGuitare(debut, 0.01);
    if (cache) rt.set(P, { chapBas: 1 }, debut);
    grattes.forEach((t, i) => gratte(t, i % 4 === 0 ? 1.15 : 0.85));
    for (let t = debut + BEAT; t < fin - 0.1; t += BEAT) {
      body({ hPitch: (cache ? 8 : 4) + 6, hRoll: 3 }, t - 0.18, 0.18, 'sine.in'); body({ hPitch: cache ? 6 : 2, hRoll: -2 }, t, BEAT * 0.7, 'sine.out');
      if (pied) { to(P.fR, { pitch: -16, y: 2 }, t - 0.14, 0.12, 'power2.out'); to(P.fR, { pitch: 0, y: 0 }, t, 0.1, 'power2.in'); }
    }
    // l'accord change avec la mesure : la main gauche glisse sur le manche
    for (let t = debut + 4 * BEAT, k = 0; t < fin - 0.1; t += 4 * BEAT, k++) {
      arm('L', vers('L', le(MANCHE, MANCHE_AXE, k % 2 ? 0 : -12), MG), t - 0.12, 0.16, IO);
    }
  }
  /** La guitare passe du dos à devant lui (arrive en position de jeu à l'instant t) : il l'attrape par le manche et la fait
      basculer par son côté droit. */
  function basculerGuitare(t, { d = 0.5 } = {}) {
    rt.set(P, { guit: 1 }, t - d - 0.05);
    arm('R', { el: 150, az: 30, r: 0.8, sw: 90, tk: 0 }, t - d, d * 0.35, IO); // il va chercher le manche au-dessus de son épaule
    body({ guitT: 1 }, t - d * 0.7, d * 0.7, 'power2.inOut');
    body({ twist: -14 }, t - d * 0.7, d * 0.35, IO); body({ twist: 0 }, t - d * 0.35, d * 0.35, IO);
    mainsGuitare(t - d * 0.4, d * 0.4, 'power2.out');
  }
  /** Comme sur scène : debout, penché en avant, trois coups appuyés (ou plus), la tête qui plonge à chaque coup. */
  function concert(coups, { tenir = true } = {}) {
    coups.forEach((t, i) => {
      // le chapeau ne doit pas avaler la tête : le buste plonge, la tête reste presque droite
      body({ lean: 14, hy: -14, hPitch: 2, twist: i % 2 ? 8 : -8 }, t - 0.1, 0.12, 'power2.out');
      body({ lean: 9, hy: -8, hPitch: -6 }, t + 0.06, 0.3, 'sine.out');
      to(P.fR, { z: 22, pitch: 0 }, t - 0.3, 0.2, IO);
      gratte(t, 1.3); expr(i === coups.length - 1 ? 'happy' : 'closed', t);
      pulse('ballGlow', 1, t, 0.3);
    });
    if (!tenir) body({ lean: 0, hy: 0, hPitch: 0, twist: 0 }, coups[coups.length - 1] + 0.5, 0.4, IO);
  }
  /** Le chapeau de cow-boy tombe du ciel et se pose sur sa tête à l'instant t, rabattu sur les yeux (bas : 0 à 1) ;
      la casquette d'ouvrier, s'il la porte, s'envole juste avant. Le ceinturon, le colt et les bottes viennent avec. */
  function chapeauTombe(t, { bas = 0.55, tenue = true } = {}) {
    rt.set(P, { chap: 1, chapY: 900, chapTour: 300, chapBas: bas, antUp: 0 }, t - 0.62);
    body({ gavY: 520, gavX: 260, gavRz: -140 }, t - 0.5, 0.42, 'power2.in'); rt.set(P, { gav: 0 }, t - 0.07);
    body({ chapY: 0 }, t - 0.6, 0.6, 'power2.in'); body({ chapTour: 0 }, t - 0.6, 0.6, 'power1.out');
    body({ antUp: 36 }, t - 0.02, 0.2, 'back.out(2)');
    body({ hy: -16, headY: -10 }, t - 0.01, 0.07, 'power2.out'); body({ hy: 0, headY: 0 }, t + 0.06, 0.45, 'elastic.out(1,0.45)');
    if (tenue) rt.set(P, { ceint: 1, colt: 1, coltMain: 0, bottes: 1 }, t);
    expr('closed', t - 0.02); expr('open', t + 0.25);
  }
  /** Il dégaine (la main part à l'étui à l'instant t) et tire sur chaque cible { t, x, y } (un point de l'écran) : le bras
      vise, l'éclair, le recul. Après le dernier coup, la fumée sort du canon. */
  // genou : true (v3, demande d'Adrien) = il se tourne vers les applis et pose un genou à terre pour viser, puis se relève
  function degainer({ t, cibles = [], place = RB, genou = false }) {
    if (genou) {
      body({ hy: -58, lean: 8, tall: 0.98, kneeOut: 0.2 }, t + 0.05, 0.3, 'power2.out');
      to(P.fL, { z: -64, y: 2, pitch: 74, x: 10 }, t + 0.05, 0.3, IO); to(P.fR, { z: 42, y: 0, pitch: 0, x: -6 }, t + 0.05, 0.3, IO);
      const tf0 = cibles.length ? cibles[cibles.length - 1].t : t + 0.3;
      body({ hy: 0, lean: 0, tall: 1, kneeOut: 0 }, tf0 + 0.45, 0.4, 'back.out(1.4)');
      for (const f of [P.fL, P.fR]) to(f, PIEDS_DEBOUT, tf0 + 0.45, 0.4, IO);
    }
    const yawNow = P.yaw;
    arm('R', vers('R', [70, 0, -10], { sw: 40, wp: 0, tk: 0 }), t, 0.2, 'power2.in'); // la main à la crosse
    body({ coltMain: 1 }, t + 0.2, 0.16, 'power2.out');
    expr('open', t);
    // le point visé, en direction depuis son épaule droite (repère du buste, sans compter sa rotation)
    // il se tourne vers la cible (tout le corps) et tend le bras droit vers elle, en l'air : un tireur qui vise des
    // pigeons d'argile (les cibles sont haut dans le ciel : bras tendu, jamais la main devant le visage)
    const viser = (c) => {
      const sx = place.gx + place.s * 84, sy = place.gy - place.s * (113 + 18 + 98);
      const dx = c.x - sx, dy = sy - c.y, n = Math.hypot(dx, dy) || 1, lat = dx / n;
      // ses bras sont courts : levé haut, la main finit à côté du chapeau. Le bras reste donc presque à l'horizontale,
      // tendu, et c'est le poignet qui relève le canon vers la cible
      return { yaw: Math.max(-34, Math.min(34, 40 * lat)), arm: { el: 112, az: 50 - 30 * lat, r: 1, sw: 30, wp: -48, wy: 0, tk: 0 } };
    };
    cibles.forEach((c, i) => {
      const v = viser(c), a = v.arm, ta = i ? c.t - 0.16 : t + 0.3, d = i ? 0.13 : Math.max(0.15, c.t - 0.06 - ta);
      arm('R', a, ta, d, 'power2.out'); body({ yaw: v.yaw, twist: v.yaw * 0.3 }, ta, d, 'power2.out');
      const lk = Math.max(-26, Math.min(26, (c.x - place.gx) / 14)), lp = Math.max(-30, Math.min(10, (c.y - (place.gy - 420)) / 14));
      look(lk, lp, (i ? c.t - 0.2 : t + 0.3), 0.14);
      rt.fromTo(P, { flash: 1 }, { flash: 0, duration: 0.12, ease: 'power2.out', immediateRender: false }, c.t);
      rt.fromTo(P, { coltRecul: -34 }, { coltRecul: 0, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, c.t);
      arm('R', { el: a.el + 12 }, c.t, 0.06, 'power2.out'); arm('R', { el: a.el }, c.t + 0.07, 0.2, 'power2.out');
      body({ lean: -4, hy: 4 }, c.t, 0.06, 'power2.out'); body({ lean: 0, hy: 0 }, c.t + 0.07, 0.22, 'sine.out');
      expr(i % 2 ? 'closed' : 'open', c.t + 0.02);
    });
    const tf = cibles.length ? cibles[cibles.length - 1].t : t + 0.3;
    body({ yaw: 0, twist: 0 }, tf + 0.35, 0.4, IO);
    rt.fromTo(P, { fumee: 0 }, { fumee: 1, duration: 1.4, ease: 'power1.out', immediateRender: false }, tf + 0.04);
    expr('happy', tf + 0.2);
    if (yawNow) {}
  }
  /** Il souffle sur le canon : le colt remonte devant sa bouche, canon en l'air, il souffle à l'instant t, la fumée se couche. */
  function souffler(t) {
    // v3 : le colt bien devant lui, un peu à droite, le canon qui monte devant la bouche (jamais dans la tête) ; il baisse
    // la tête vers lui et on voit son souffle sortir
    arm('R', vers('R', [40, 104, 96], { sw: 40, wp: -62, wy: -20, tk: 0 }), t - 0.5, 0.34, IO);
    look(-8, 16, t - 0.4, 0.2); body({ lean: 4, chapBas: -0.3 }, t - 0.45, 0.3, IO); body({ chapBas: 0.2 }, t + 0.7, 0.4, IO);
    rt.fromTo(P, { bouffee: 0 }, { bouffee: 1, duration: 0.55, ease: 'power1.out', immediateRender: false }, t - 0.02); rt.set(P, { bouffee: 0 }, t + 0.58);
    body({ lean: 0 }, t + 0.5, 0.3, IO);
    body({ puff: 1.12, tall: 1.03 }, t - 0.24, 0.2, IO); expr('wide', t - 0.24);
    body({ puff: 0.94, tall: 0.99 }, t - 0.03, 0.1, 'power2.out'); expr('closed', t);
    body({ souffle: 1 }, t, 0.5, 'power2.out'); rt.set(P, { fumee: 0, souffle: 0 }, t + 0.52);
    body({ puff: 1, tall: 1 }, t + 0.2, 0.3, IO); expr('happy', t + 0.3);
  }
  /** Le colt tourne autour de son doigt (de t0 à t1 − 0,3 s), puis retourne dans l'étui, à l'instant t1. */
  function tournerColt(t0, t1, { tours = 3 } = {}) {
    arm('R', vers('R', [96, 30, 70], { sw: 30, wp: 0, tk: 0 }), t0 - 0.2, 0.22, IO);
    look(14, 14, t0 - 0.1, 0.2);
    body({ coltTour: -360 * tours }, t0, t1 - 0.3 - t0, 'power1.inOut');
    arm('R', vers('R', [70, 0, -10], { sw: 40, wp: 0, tk: 0 }), t1 - 0.3, 0.24, 'power2.inOut');
    body({ coltMain: 0 }, t1 - 0.14, 0.14, 'power2.in'); rt.set(P, { coltTour: 0 }, t1 + 0.01);
    arm('R', A.hips, t1 + 0.05, 0.35, MV); us(t1, 0.25); expr('happy', t1);
  }
  /** La sieste : déjà assis, il bascule sa chaise sur les deux pieds arrière, allonge les jambes, croise les mains derrière la
      tête, le chapeau descend sur ses yeux ; il se balance doucement sur les temps jusqu'à fin. */
  function sieste({ debut, fin, angle = 14 }) {
    body({ bascule: angle }, debut, 0.6, 'back.out(1.5)');
    for (const [k, s] of [['fL', -1], ['fR', 1]]) to(P[k], { z: 64, y: 8, pitch: -24, x: -s * 6, yaw: s * 8 }, debut + 0.05, 0.5, IO);
    for (const k of ['L', 'R']) arm(k, vers(k, [k === 'L' ? -56 : 56, 186, -34], { sw: 120, wp: 40, tk: 0 }), debut + 0.1, 0.5, IO);
    body({ lean: -6, hPitch: -6 }, debut + 0.1, 0.5, IO);
    body({ chapBas: 1 }, debut + 0.6, 0.5, 'power2.inOut'); expr('closed', debut + 0.9);
    for (let t = debut + BEAT * 1.5, i = 0; t < fin - BEAT * 0.5; t += BEAT, i++) body({ bascule: angle + (i % 2 ? 2.5 : -2.5) }, t - BEAT * 0.5, BEAT, 'sine.inOut');
  }
  /** Le réveil : il relève le bord du chapeau du bout du doigt (à l'instant t), la chaise retombe sur ses quatre pieds. */
  function reveil(t) {
    arm('R', vers('R', [30, 232, 90], { sw: 80, wp: -20, tk: 0 }), t - 0.3, 0.26, IO);
    body({ chapBas: 0.1 }, t - 0.04, 0.18, 'power2.out'); expr('open', t); blinkAt(t + 0.25);
    body({ bascule: 0 }, t + 0.1, 0.24, 'power2.in');
    body({ hy: ASSIS.hy - 6 }, t + 0.32, 0.06, 'power2.out'); body({ hy: ASSIS.hy, lean: 4, hPitch: 0 }, t + 0.38, 0.3, 'back.out(2)');
    for (const f of [P.fL, P.fR]) to(f, PIEDS_ASSIS, t + 0.1, 0.3, IO);
    arm('L', A.idle, t + 0.1, 0.3, IO);
  }
  /** Il présente, le bras droit qui balaie vers le haut (à l'instant t), la main gauche sur la boucle du ceinturon. */
  function presenter(t) {
    arm('R', { ...A.present, el: 120, az: 20 }, mv(t, 0.5), 0.5, MV);
    arm('L', vers('L', [-20, 6, 48], { sw: 40, tk: 0 }), t - 0.3, 0.4, IO);
    body({ twist: -10, hRoll: 6 }, t - 0.3, 0.4, IO); look(16, -10, t - 0.2, 0.3); expr('happy', t);
  }
  /** L'ouvrier s'essuie le front d'un revers de main (la main passe devant le front à l'instant t), puis souffle. */
  function essuyer(t, k = 'L') {
    arm(k, { ...A.salute, az: 20 }, t - 0.35, 0.3, IO);
    arm(k, { ...A.salute, az: 110 }, t - 0.05, 0.3, 'sine.inOut');
    arm(k, A.idle, t + 0.3, 0.4, IO);
    look(0, -6, t - 0.3, 0.3); expr('closed', t); body({ puff: 1.08 }, t + 0.2, 0.2, IO); body({ puff: 1 }, t + 0.4, 0.3, IO); expr('down', t + 0.5);
  }

  /* ---------- v3 (reel « Hotel Quedo ») ---------- */
  /** Il arrive en marchant de x0 à x1 (écran), la guitare à la main gauche, le chapeau baissé ; il s'arrête à t1. */
  function marcheGuitare(t0, t1, { x0 = -200, x1 = RB.gx } = {}) {
    rt.set(P, { guit: 1, guitT: 1, guitMain: 1, gx: x0, yaw: 62 }, Math.max(0, t0 - 0.02));
    rt.set(P.L, { el: 22, az: 34, r: 0.9, sw: 30, wp: 0, tk: 0, hold: 0 }, Math.max(0, t0 - 0.02));
    const fin = t1 - 0.45;
    body({ gx: x1 - (x1 - x0) * 0.06 }, t0, fin - t0, 'none'); body({ gx: x1 }, fin, 0.45, 'power2.out');
    walkSteps(t0, t1, { arms: false, h: 22 });
    let i = 0; for (let t = t0; t < t1 - 0.05; t += BEAT / 2, i++) arm('R', { el: 30, az: i % 2 ? 116 : -10, r: 0.66, sw: 30 }, t - 0.16, 0.26, IO);
    body({ lean: 4 }, t0, 0.3, IO); look(14, 6, t0, 0.3);
  }
  /** Il pose le doigt sur la date du calendrier mural (à sa gauche) et la barre d'une croix : la croix apparaît à t. */
  /** v7 : il barre vraiment la case. Tourné vers le calendrier, la pointe de sa pince gauche vient sur la case, trace le
      premier trait, se lève, trace le second : la croix se dessine sous la pince (calX passe de n − 1 à n). La croix est
      finie à t + d. */
  function barrer(t, n, { d = 0.7 } = {}) {
    look(-20, -16, t - 0.45, 0.25); body({ twist: -10, yaw: -42, lean: 6 }, t - 0.5, 0.35, IO); expr('down', t - 0.3);
    rt.set(P, { calX: n - 1, calLev: 14 }, t - 0.45);
    arm('L', { hold: 0, tk: 0 }, t - 0.45, 0.05);
    body({ calMain: 1 }, t - 0.42, 0.3, IO); body({ calLev: 0 }, t - 0.1, 0.1, 'power2.in');
    rt.fromTo(P, { calX: n - 1 }, { calX: n - 0.5, duration: d * 0.42, ease: 'sine.inOut', immediateRender: false }, t);
    rt.fromTo(P, { calLev: 0 }, { calLev: 10, duration: d * 0.08, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, t + d * 0.42);
    rt.fromTo(P, { calX: n - 0.5 }, { calX: n, duration: d * 0.42, ease: 'sine.inOut', immediateRender: false }, t + d * 0.58);
    body({ calLev: 18 }, t + d, 0.12, 'power2.out'); body({ calMain: 0 }, t + d + 0.08, 0.3, IO);
    expr('happy', t + d); nodAt(t + d + 0.1, 8);
    arm('L', A.idle, t + d + 0.1, 0.35, IO); body({ twist: 0, yaw: 0, lean: 0 }, t + d + 0.15, 0.35, IO);
  }
  /** v10 (reel « Hotel Quedor », 09/12/2026) : il n'en peut plus et gribouille rageusement tout le calendrier mural, de t0
      à t1. La pointe de la pince suit le trait (calGri : 0 → 1, de plus en plus vite), le corps tremble, la tête suit les
      zigzags ; n : les jours déjà barrés. À la fin il souffle, vidé. */
  function griffonner(t0, t1, { n = 0 } = {}) {
    look(-20, -16, t0 - 0.35, 0.2); body({ twist: -10, yaw: -42, lean: 8 }, t0 - 0.4, 0.3, IO); expr('wide', t0 - 0.3);
    rt.set(P, { calX: n, calGri: 0, calLev: 12 }, t0 - 0.42);
    arm('L', { hold: 0, tk: 0 }, t0 - 0.4, 0.05);
    body({ calMain: 1 }, t0 - 0.36, 0.26, IO); body({ calLev: 0 }, t0 - 0.08, 0.08, 'power2.in');
    rt.fromTo(P, { calGri: 0 }, { calGri: 1, duration: t1 - t0, ease: 'power1.in', immediateRender: false }, t0);
    body({ shake: 2.4 }, t0, 0.2, 'none'); body({ shake: 0 }, t1, 0.08, 'none');
    for (let t = t0, i = 0; t < t1 - 0.05; t += 0.12, i++) look(-20 + (i % 2 ? 7 : -7), -14 + (i % 3) * 3, t, 0.11);
    body({ calLev: 16 }, t1, 0.12, 'power2.out'); body({ calMain: 0 }, t1 + 0.06, 0.26, IO);
    expr('closed', t1 + 0.05); body({ puff: 1.08 }, t1 + 0.1, 0.2, IO); body({ puff: 1 }, t1 + 0.35, 0.3, IO);
    arm('L', A.idle, t1 + 0.1, 0.3, IO); body({ twist: 0, yaw: 0, lean: 0 }, t1 + 0.12, 0.3, IO);
  }
  /** Le lasso : il fait tourner la boucle du câble au-dessus de sa tête de t0 à t1 (tours : combien), puis la lance ; le
      câble part se brancher dans la prise (x, y) à l'instant plug (lancerCable sans présentation). */
  function lasso(t0, t1, { tours = 3, plug, prise, marge = 972 }) {
    rt.set(P, { lasso: 0.001, lassoA: 0, lassoR: 1 }, t0 - 0.3);
    body({ lasso: 1 }, t0 - 0.28, 0.25, 'back.out(2)');
    arm('R', { el: 168, az: 30, r: 0.92, sw: 90, tk: 0, hold: 0 }, t0 - 0.3, 0.28, IO); // le bras levé au-dessus de la tête
    rt.fromTo(P, { lassoA: 0 }, { lassoA: 360 * tours, duration: t1 - t0, ease: 'power1.in', immediateRender: false }, t0);
    // le poignet tourne avec la boucle ; le corps suit un peu ; il regarde la prise
    for (let t = t0, i = 0; t < t1; t += (t1 - t0) / (tours * 2), i++) arm('R', { az: i % 2 ? 50 : 10, wy: i % 2 ? 20 : -20 }, t, (t1 - t0) / (tours * 2), 'sine.inOut');
    body({ hRoll: 6, lean: -4 }, t0, 0.3, IO); look(prise.x > RB.gx ? 14 : -14, -16, t0, 0.3); expr('happy', t0);
    // il lance : la boucle se resserre et disparaît, la prise part de sa main
    body({ lassoR: 0.2 }, t1 - 0.08, 0.12, 'power2.in'); rt.set(P, { lasso: 0 }, t1 + 0.05);
    lancerCable({ cal: t1 - 0.18, windup: t1 - 0.12, thr: t1 + 0.04, plug, prise, marge, suite: false });
    body({ hRoll: 0, lean: 0 }, plug + 0.3, 0.3, IO);
  }
  function cocher(t, n) {
    look(-14, -22, t - 0.5, 0.2); body({ twist: -10, yaw: -40 }, t - 0.5, 0.3, IO);
    arm('L', { el: 146, az: 40, r: 1, sw: 70, tk: 0, hold: 0 }, t - 0.45, 0.3, IO);
    arm('L', { el: 132, az: 22, wy: 26 }, t - 0.12, 0.1, 'power2.in'); arm('L', { el: 146, az: 4, wy: -26 }, t, 0.1, 'power2.out'); // deux traits
    rt.set(P, { calX: n }, t + 0.02);
    arm('L', A.idle, t + 0.3, 0.3, IO); body({ twist: 0, yaw: 0 }, t + 0.3, 0.3, IO); us(t + 0.3, 0.2);
  }
  /** Il glisse une pièce dans la tirelire (sur l'établi, à sa gauche) : la pièce y tombe à t, le cochon sursaute. */
  function tirelire(t) {
    look(-14, 20, t - 0.55, 0.2); body({ twist: -8, lean: 8, yaw: -44 }, t - 0.55, 0.3, IO);
    arm('L', vers('L', [-60, 96, 70], { sw: 40, wp: 20, tk: 0, hold: 0 }), t - 0.5, 0.3, IO);
    rt.fromTo(P, { piece: 0.001 }, { piece: 0.999, duration: 0.36, ease: 'power1.in', immediateRender: false }, t - 0.36); rt.set(P, { piece: 0 }, t);
    rt.fromTo(P, { cochon: 1.14 }, { cochon: 1, duration: 0.3, ease: 'back.out(3)', immediateRender: false }, t);
    expr('happy', t); arm('L', A.idle, t + 0.15, 0.3, IO); body({ twist: 0, lean: 0, yaw: 0 }, t + 0.2, 0.3, IO);
  }
  /** Il note dans le cahier (sur l'établi) de t0 à t1 : la pince gratte la page. */
  function ecrire(t0, t1) {
    look(-14, 24, t0 - 0.2, 0.2); body({ twist: -10, lean: 12, yaw: -44 }, t0 - 0.25, 0.25, IO);
    arm('L', vers('L', [-90, 50, 70], { sw: 40, wp: 30, tk: 0, hold: 0 }), t0 - 0.25, 0.25, IO);
    for (let t = t0, i = 0; t < t1; t += BEAT / 4, i++) arm('L', { wy: i % 2 ? 18 : -14, wp: i % 2 ? 36 : 24 }, t, BEAT / 4, 'sine.inOut');
    arm('L', A.idle, t1, 0.3, IO); body({ twist: 0, lean: 0 }, t1, 0.3, IO);
  }
  /** Il tend le bras vers sa guitare (sur son trépied, à droite) ; à rappel, la chaîne du boulet se tend et le ramène en arrière. */
  /** v7 : il ne bouge pas : il tend le bras vers sa guitare, en tremblant, de t à rappel ; puis il revient à son téléphone. */
  function bras(t, rappel) {
    look(34, -2, t - 0.2, 0.3); expr('wide', t - 0.1);
    body({ yaw: 28, bend: -6 }, t - 0.1, 0.4, IO);
    arm('R', { el: 98, az: 12, r: 1, sw: 30, tk: 0, hold: 0 }, t, 0.6, 'sine.out');
    body({ shake: 1.2 }, t + 0.2, 0.2, 'none'); body({ shake: 3.2 }, rappel - 0.6, 0.5, 'power1.in'); body({ shake: 0 }, rappel, 0.05, 'none');
    arm('R', A.idle, rappel, 0.3, 'power2.out'); body({ yaw: 0, bend: 0 }, rappel, 0.3, IO); expr('down', rappel + 0.1); us(rappel, 0.25);
  }
  function tendreGuitare(t, rappel, { x0 = RB.gx, pas = 150 } = {}) { // x0 : là où il est (écran) ; jamais de valeur relative (« += ») : le film se lit dans le désordre
    look(30, -4, t - 0.2, 0.25); expr('happy', t - 0.1);
    body({ yaw: 40 }, t - 0.1, 0.3, IO);
    walkSteps(t, rappel - 0.2, { arms: false, h: 20 });
    body({ gx: x0 + pas, bend: -10, lean: 8 }, t, rappel - t - 0.1, 'sine.inOut');
    arm('R', { el: 96, az: 20, r: 1, sw: 30, tk: 0, hold: 0 }, t + 0.1, 0.4, IO); arm('L', { el: 40, az: -30, r: 0.9, tk: 0, hold: 0 }, t + 0.1, 0.4, IO);
    // la chaîne le rappelle : il est tiré en arrière par la cheville, comme un bagnard
    body({ gx: x0 - 30, lean: -14, bend: 6, hRoll: -8 }, rappel, 0.24, 'power3.out'); expr('wide', rappel);
    to(P.fL, { z: -40, y: 18, pitch: -20 }, rappel, 0.12, 'power2.out'); to(P.fL, { z: 0, y: 0, pitch: 0 }, rappel + 0.2, 0.25, IO);
    arms({ el: 70, az: 10, r: 0.9, sw: 60 }, rappel, 0.2, 'power2.out');
    body({ gx: x0, lean: 0, bend: 0, hRoll: 0, yaw: 0 }, rappel + 0.3, 0.4, 'back.out(1.6)'); expr('down', rappel + 0.4);
    armsDown(A.idle, rappel + 0.35, 0.35); us(rappel + 0.35, 0.25);
  }
  /** Le penseur : tourné d'environ 45°, il lève les yeux vers ce qui flotte derrière lui, la pince sous le menton, et
      acquiesce doucement à chaque temps, de t0 à t1. */
  function penseur(t0, t1, { yaw = 45 } = {}) {
    body({ yaw, twist: 0 }, t0 - 0.3, 0.4, IO); look(-10, -18, t0 - 0.2, 0.3);
    arm('R', vers('R', [22, 168, 74], { sw: 95, wp: 62, tk: 0, hold: 0 }), t0 - 0.25, 0.4, IO); // la pince sous le menton
    arm('L', vers('L', [36, 70, 54], { sw: 40, wp: 0, tk: 0, hold: 0 }), t0 - 0.25, 0.4, IO); // le bras gauche soutient le coude
    for (let t = t0 + BEAT * 0.5; t < t1 - 0.2; t += BEAT) { body({ hPitch: -6 }, t - 0.2, 0.25, 'sine.inOut'); body({ hPitch: -18 }, t + 0.08, 0.4, 'sine.inOut'); }
    body({ yaw: 0 }, t1, 0.35, IO); armsDown(A.idle, t1, 0.35); us(t1, 0.3);
  }

  /**
   * La caméra (camera.js) : l'angle est atteint sur le temps `t`, en glissant pendant `d` secondes avant (un temps par défaut).
   *   angle : 'face' | 'contre-plongee' | 'plongee' | 'trois-quarts' | 'par-dessus-l-epaule', ou des paramètres { camYaw, … }
   *   cote  : 1 ou -1 (miroir : la caméra passe de l'autre côté ; pour l'épaule, Tino passe dans l'autre coin)
   *   place : true = la place que l'angle demande (seule l'épaule en a une : Tino en grand dans un coin bas, reel 1080 × 1920),
   *           false = Tino ne bouge pas, 'kit' = sa place du kit, ou { gx, gy, s }
   *   coupe : true = coupe franche sur `t`, sans glissé
   *   ease  : la courbe du glissé ('sine.inOut' par défaut : il démarre et s'arrête en douceur)
   *   autour: 'tino' (par défaut) ou { gx, gy, gz } : le point autour duquel elle tourne (un point de la scène)
   *   …     : tout paramètre de caméra donné en plus remplace celui de l'angle (ex. { camYaw: 30 })
   * Ne pas bouger la caméra pendant le glissé du moonwalk (l'illusion s'inverse).
   */
  function camera(angle, t, { d = BEAT, cote = 1, place = true, coupe = false, ease = 'sine.inOut', autour = 'tino', ...plus } = {}) {
    const def = typeof angle === 'string' ? ANGLES[angle] : { cam: angle };
    if (!def) throw new Error(`g.camera : angle inconnu « ${angle} » (${Object.keys(ANGLES).join(', ')})`);
    // autour : 'tino' (par défaut) ou { gx, gy, gz } : un point de la scène (voir g.orbite) ; un angle remet la scène en place (camDx, camDy)
    const fixe = autour === 'tino' ? { camFixe: 0 } : { camFixe: 1, camGx: autour.gx ?? 540, camGy: autour.gy ?? 960, camGz: autour.gz ?? 0 };
    const v = typeof angle === 'string' ? { camDx: 0, camDy: 0, ...fixe, ...def.cam, ...plus } : { ...def.cam, ...plus };
    if (v.camYaw != null) v.camYaw *= cote;
    if (v.camRoll != null) v.camRoll *= cote;
    let pl = place === true ? def.place : place === 'kit' ? RB : place || null;
    if (pl && place === true && cote === -1) pl = { ...pl, gx: 2 * RB.gx - pl.gx };
    if (pl) Object.assign(v, { gx: pl.gx, gy: pl.gy, s: pl.s });
    if (coupe) rt.set(P, v, t); else body(v, t - d, d, ease);
  }

  /* ---------- le rythme de la caméra et le monde (camera.js) ---------- */
  // Tout se pose sur les temps de la musique (B(n)) ; aucune valeur n'est relative à la précédente (le film se lit dans le désordre).

  /**
   * Les coups de zoom au temps, de B(de) à B(a), un tous les `chaque` temps (0,5 = sur les croches) :
   *   mode 'pompe'    : il rentre d'un coup sur le temps et ressort en douceur (le « beat zoom » classique)
   *   mode 'escalier' : il rentre d'une marche à chaque temps, sur `marches` temps, puis repart de zéro
   *   mode 'alterne'  : il rentre, il sort, il rentre, il sort (tenu entre deux temps)
   * force : la taille du coup (0,12 = 12 % plus grand) ; secousse (0 → 1) et flou (pixels) : sur chaque coup en plus.
   * Le dernier coup retombe à zéro au temps `a`. camPunch s'ajoute à camZoom : on peut taper sur n'importe quel angle.
   */
  function zoomAuTemps({ de, a, chaque = 1, force = 0.12, mode = 'pompe', marches = 4, secousse = 0, flou = 0, attaque = 0.06 }) {
    let i = 0;
    for (let n = de; n < a - 1e-6; n += chaque, i++) {
      const t = B(n), pas = chaque * BEAT;
      if (mode === 'escalier') body({ camPunch: force * ((i % marches) + 1) }, t - attaque, attaque, 'expo.out');
      else if (mode === 'alterne') body({ camPunch: i % 2 ? -force * 0.6 : force }, t - attaque, attaque, 'expo.out');
      else { body({ camPunch: force }, t - attaque, attaque, 'power2.in'); body({ camPunch: 0 }, t, Math.min(0.7 * pas, 0.5), 'power2.out'); }
      if (secousse) { rt.set(P, { camSecousse: secousse }, t); body({ camSecousse: 0 }, t + 0.02, Math.min(0.6 * pas, 0.4), 'power2.out'); }
      if (flou) { body({ camFlou: flou }, t - attaque, attaque, 'power2.in'); body({ camFlou: 0 }, t, 0.12, 'power2.out'); }
    }
    body({ camPunch: 0 }, B(a) - attaque, attaque, 'expo.out');
  }
  /** La caméra tremble sur `t` : force 0 → 1, retombe en `d` secondes (un impact, un pas lourd, une basse). */
  function secousse(t, force = 0.6, d = 0.45) { rt.set(P, { camSecousse: force }, t); body({ camSecousse: 0 }, t + 0.02, d, 'power2.out'); }
  /**
   * Le coup de fouet : la caméra file vers un autre angle en un éclair, floue au milieu du trajet, et se pose sur `t`.
   * angle : comme g.camera ; d : la durée du trajet (0,3 s) ; flou : pixels au plus fort ; les autres options de g.camera.
   */
  function fouet(angle, t, { d = 0.3, flou = 18, ...opt } = {}) {
    camera(angle, t, { d, ease: 'expo.inOut', ...opt });
    body({ camFlou: flou }, t - d, d * 0.5, 'power2.in'); body({ camFlou: 0 }, t - d * 0.5, d * 0.5, 'power2.out');
  }
  /**
   * L'orbite : de t0 à t1, la caméra tourne de `de` à `a` degrés autour de Tino (autour: 'tino') ou d'un point de la scène
   * (autour: { gx, gy, gz }, en pixels, gz en profondeur : le centre des écrans du monde, par exemple).
   * pitch, zoom, foc : où elle se tient pendant ce temps (atteints en même temps). ease : 'sine.inOut' (ou 'none').
   * Pas au-delà de ±120° autour de Tino : il ne se montre jamais de dos.
   */
  function orbite(t0, t1, { de = -30, a = 30, autour = 'tino', pitch, zoom, foc, ease = 'sine.inOut' } = {}) {
    const fixe = autour === 'tino' ? { camFixe: 0 } : { camFixe: 1, camGx: autour.gx ?? 540, camGy: autour.gy ?? 960, camGz: autour.gz ?? 0 };
    rt.set(P, { ...fixe, camYaw: de }, t0);
    const v = { camYaw: a }; if (pitch != null) v.camPitch = pitch; if (zoom != null) v.camZoom = zoom; if (foc != null) v.camFoc = foc;
    body(v, t0, t1 - t0, ease);
  }
  /** Le travelling : de t0 à t1, la scène glisse de (dx0, dy0) à (dx1, dy1) pixels dans l'image (la caméra longe le monde). */
  function travelling(t0, t1, { dx0 = 0, dy0 = 0, dx1 = 0, dy1 = 0, ease = 'sine.inOut' } = {}) {
    rt.set(P, { camDx: dx0, camDy: dy0 }, t0); body({ camDx: dx1, camDy: dy1 }, t0, t1 - t0, ease);
  }
  /**
   * Un écran du monde (l'élément data-espace="nom") : à `t`, il est à cette place dans l'espace, atteinte en `d` secondes
   * (ou d'un coup avec coupe: true). x, y : pixels (y vers le bas) ; z : vers nous (négatif = au fond) ; rx, ry, rz : degrés
   * (ry > 0 : il tourne comme une porte, son bord droit vers le fond) ; s : taille ; o : opacité. Ce qui n'est pas donné
   * garde sa valeur. Sans appel, l'écran reste à plat à sa place de mise en page.
   */
  const ESP0 = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1 };
  function ecran(nom, v, t, { d = BEAT, ease = 'power3.inOut', coupe = false } = {}) {
    if (!P.esp[nom]) { P.esp[nom] = { ...ESP0 }; rt.set(P.esp[nom], { ...ESP0 }, 0); }
    if (coupe || d <= 0) rt.set(P.esp[nom], v, t); else to(P.esp[nom], v, t - d, d, ease);
  }
  /**
   * Une liste de plans, en une fois : [[B(0), 'face'], [B(8), 'contre-plongee', { mouvement: 'fouet' }], …]
   * mouvement : 'glisse' (g.camera, par défaut), 'coupe' (coupe franche), 'fouet' (g.fouet) ; le reste : options de g.camera.
   */
  function plans(liste) {
    for (const [t, angle, { mouvement = 'glisse', ...opt } = {}] of liste) {
      if (mouvement === 'fouet') fouet(angle, t, opt);
      else camera(angle, t, { ...opt, coupe: mouvement === 'coupe' || opt.coupe });
    }
  }

  return {
    camera, zoomAuTemps, secousse, fouet, orbite, travelling, ecran, plans,
    A, P, RB, BIG, MV, IO, OUT, E, UP, G0, DANCE, SOFT, STILL, READ, LOW,
    marcheGuitare, cocher, barrer, griffonner, lasso, bras, tirelire, ecrire, tendreGuitare, penseur,
    vers, ASSIS, PIEDS_ASSIS, PIEDS_DEBOUT, mainsGuitare, gratte,
    sAsseoir, seLever, guitare, basculerGuitare, concert, chapeauTombe, degainer, souffler, tournerColt, sieste, reveil, presenter, essuyer,
    to, body, arm, arms, mv, expr, blink, blinkAt, look, up, us, nod, nodAt, groove, step, hop, boom, tweet, puff, pulse,
    phoneIn, phoneOut, typing, armsDown, whistleBy, walkSteps, arrive, passage,
    entree, moonwalk, lancerCable, deuxMains, casquette, joie, reverence, danse, pasDeLoup, potionMagique, etudier,
  };
}

/* Planche d'essai : une pose par seconde, pour régler le modèle. */
export function planche({ P, rt }) {
  const base = P0(); delete base.L; delete base.R; delete base.fL; delete base.fR;
  const poses = [
    () => {},
    (b) => b({ yaw: 38 }),
    (b) => b({ yaw: -90 }),
    (b, a) => { a('L', A.hips); a('R', A.hips); },
    (b, a) => { a('L', A.vee); a('R', A.vee); b({ expr: 1 }); },
    (b, a) => { a('L', A.biceps); a('R', A.biceps); },
    (b, a) => { a('L', A.hold); a('R', A.hold); b({ ph: 1, hPitch: 18, expr: 2, ly: 8 }); },
    (b, a) => { a('L', A.hold); a('R', A.hold); b({ ph: 1.9, phFlip: 0, phTilt: 0, phz: 96, phy: 58, lean: 8 }); },
    (b, a) => { a('R', A.salute); a('L', A.hips); b({ cap: 1, capHead: 1, antS: 0.001, wh: 1 }); },
    (b, a) => { a('L', A.palm); a('R', A.palm); b({ pb: 1 }); },
    (b, a) => { a('L', A.fists); a('R', A.fists); b({ hy: -34, expr: 3, lean: 6 }); },
    (b, a) => { a('L', A.vee); a('R', A.vee); b({ jump: 120, expr: 1, tint: 1, fxO: 0.8, ringO: 0.8, boltO: 1 }); },
    (b, a) => { a('L', A.heart); a('R', { ...A.idle, el: 60, az: 10 }); b({ lean: 55, hPitch: 30, hy: -10, expr: 4, cap: 1, capHand: 1, wh: 1, whMouth: 0 }); },
    (b) => b({ gx: 540, gy: 760, s: 1.75 }),
    (b, a) => { a('R', A.wave); b({ yaw: 20, hYaw: -20, hRoll: 8, expr: 1 }); },
    (b, a) => { a('L', A.present); a('R', A.hips); b({ yaw: -25, hYaw: 20, pill: 1, badge: 1, ph: 1 }); },
  ];
  poses.forEach((f, i) => {
    const t = i + 0.5;
    rt.set(P, base, t); rt.set(P.L, A.idle, t); rt.set(P.R, A.idle, t);
    f((v) => rt.set(P, v, t + 0.01), (k, v) => rt.set(P[k], v, t + 0.01));
  });
}

