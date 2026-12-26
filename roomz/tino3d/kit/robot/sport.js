// La salle de sport (reel « LEGACY », 03/12/2026) : Tino sportif de haut niveau.
// Demande d'Adrien : « un sportif avec un Marcel, ses accessoires : des barres de muscu, une barre pour les tractions, un tapis
// roulant ; au début pas des bras trop gros, puis au fur et à mesure ». Tout est à 0 par défaut : les autres films ne voient
// aucune différence (ni objet, ni calcul).
//
// Paramètres (jeu.js, P0) :
//   marcel        le débardeur côtelé (0 absent → 1 porté)
//   bandeau       le bandeau éponge sur le front ; poignets : les deux poignets éponge
//   muscle        0 = ses bras de toujours → 1 = biceps, avant-bras de Popeye, épaules et buste gonflés
//   halt          les deux haltères posés au sol, de part et d'autre de lui (dans son repère : ils tournent avec lui) ;
//                 haltFixe = 1 : posés à l'écran, autour de (haltGx, haltGy), à la taille haltS, tournés de haltYaw (ils ne
//                 bougent plus quand il bouge : il peut tomber à côté d'eux)
//   haltL, haltR  0 = au sol → 1 = dans la pince gauche / droite (le manche entre les deux mors)
//   haltT         la taille des haltères, au sol comme en main (1 par défaut ; 1,5 dans le reel LEGACY v3, 04/12/2026)
//   esc           l'escabeau (0 absent) ; escMain : 0 = posé à l'écran en (escGx, escGy), 1 = porté sur l'épaule droite ;
//                 escOuv : 0 replié → 1 ouvert ; escYaw : son orientation ; escRz : il bascule (degrés, autour de son pied avant)
//   allonge       il se penche d'un bloc vers l'avant autour du bout de ses pieds (degrés) : la planche des pompes
//   banc          le banc de musculation (0 absent → 1), posé à l'écran en (bancGx, bancGy), taille bancS, tourné de bancYaw,
//                 reculé de bancZ dans son repère (derrière Tino) ; le dessus du coussin à 46,5 : on s'y assoit avec g.sAsseoir
//   P.L / P.R :   anc (0 → 1 : la pince va à un point fixe du monde), ax, ay (ce point, en pixels d'écran), az (sa profondeur) ;
//                 ax = -1 : « sous l'épaule », au sol (gy) — le point suit l'épaule, la main reste à plat au sol
export const ESC = {
  H: 400,           // le haut de l'escabeau (le plateau)
  M: 72,            // la hauteur d'une marche
  N: 5,             // le nombre de marches (la 5e à 360)
  X0: -110, X1: -10, // le montant avant : du pied (x0, au sol) au sommet (x1, en haut)
  XB: 104,          // le pied des montants arrière, ouvert
  Z: 44,            // la demi-largeur
  // le milieu de la marche k (1 à 5), dans le repère de l'escabeau
  marche: (k) => ({ x: -110 + (100 * k * 72) / 400 + 10, y: k * 72 }),
};

export function makeSport(stage, bot, h) {
  const { THREE, mk, rbox, grp, col, V, canvasTex, D2R, ecran } = h;
  const { scene } = stage, { root, chest, torso, skull, arms, legs } = bot;
  const tous = [];
  const g0 = (parent, x = 0, y = 0, z = 0) => { const g = grp(parent, x, y, z); g.visible = false; tous.push(g); return g; };
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.7, ...o });

  // le côtelé du marcel : des côtes verticales, fines, en léger relief (la texture sert aussi de rugosité)
  const cotes = canvasTex(256, 64, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 64); for (let x = 0; x < 256; x += 8) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x, 0, 3, 64); } });
  cotes.wrapS = cotes.wrapT = THREE.RepeatWrapping; cotes.repeat.set(3, 2);
  const M = {
    marcel: mat('#3A3431', { map: cotes, roughness: 0.95 }),           // anthracite chiné
    liseret: mat('#2A2522', { roughness: 0.9 }),
    eponge: mat('#D9482B', { roughness: 1 }),                          // le rouge des bandeaux éponge
    rayure: mat('#F7F1E8', { roughness: 1 }),
    fonte: mat('#2B2724', { roughness: 0.45, metalness: 0.55 }),       // les disques des haltères
    chrome: mat('#D8D4CE', { roughness: 0.22, metalness: 0.9 }),
    alu: mat('#BFC2C4', { roughness: 0.35, metalness: 0.8 }),          // l'escabeau
    patin: mat('#2B2724', { roughness: 0.8 }),
    marche: mat('#8E9194', { roughness: 0.5, metalness: 0.6 }),
  };

  /* --- le marcel : le buste côtelé, deux bretelles sur les épaules, les emmanchures larges (on voit ses épaules) --- */
  const marcel = g0(torso);
  {
    rbox(138, 94, 94, 30, M.marcel, marcel, 0, 47, -4);
    for (const s of [-1, 1]) {
      rbox(28, 14, 96, 6, M.marcel, marcel, s * 36, 116, -4); // la bretelle, sur le dessus de l'épaule
      rbox(28, 22, 8, 4, M.marcel, marcel, s * 36, 104, 42); rbox(28, 22, 8, 4, M.marcel, marcel, s * 36, 104, -50);
    }
    rbox(142, 8, 98, 4, M.liseret, marcel, 0, 3, -4); // l'ourlet
    // un petit « R » de la marque, en maïs, sur la poitrine
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = '#FFDC82'; g.font = '900 52px Outfit, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('R', 32, 35); }), transparent: true, toneMapped: false }));
    lg.position.set(-30, 72, 43.5); marcel.add(lg);
  }
  /* --- le bandeau éponge, sur le front, au-dessus de l'écran du visage --- */
  const bandeau = g0(skull, 0, 132, 0);
  {
    const anneau = (w, d, r, ep, haut, m, y) => {
      const rr = (W, D, R, sh, dir) => { const a = W / 2, b = D / 2; sh.moveTo(-a + R, -b); sh.lineTo(a - R, -b); sh.quadraticCurveTo(a, -b, a, -b + R); sh.lineTo(a, b - R); sh.quadraticCurveTo(a, b, a - R, b); sh.lineTo(-a + R, b); sh.quadraticCurveTo(-a, b, -a, b - R); sh.lineTo(-a, -b + R); sh.quadraticCurveTo(-a, -b, -a + R, -b); return sh; };
      const out = rr(w, d, r, new THREE.Shape()); const hole = rr(w - ep * 2, d - ep * 2, r - ep, new THREE.Path()); out.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(out, { depth: haut, bevelEnabled: true, bevelThickness: 2, bevelSize: 2, bevelSegments: 2, curveSegments: 12 });
      geo.rotateX(-Math.PI / 2); geo.translate(0, -haut / 2, 0);
      return mk(geo, m, bandeau, 0, y, 0);
    };
    anneau(164, 128, 40, 9, 22, M.eponge, 0);
    anneau(166, 130, 41, 6, 5, M.rayure, 0); // la rayure blanche au milieu
  }
  /* --- les poignets éponge, sur l'avant-bras, près de la pince --- */
  const poignets = ['L', 'R'].map((k) => { const g = g0(arms[k].fore); rbox(44, 16, 46, 8, M.eponge, g, 0, -42, 0); rbox(45, 4, 47, 2, M.rayure, g, 0, -42, 0); return g; });

  /* --- les muscles : un biceps sur chaque bras, de gros avant-bras (le côté qui se plie : +z dans le repère de l'os) --- */
  const biceps = ['L', 'R'].map((k) => { const g = g0(arms[k].up); const m = mk(new THREE.SphereGeometry(21, 28, 20), arms[k].up.children[0].material, g, 0, -27, 9); m.scale.set(1, 1.35, 1); return g; });
  const avantBras = ['L', 'R'].map((k) => { const g = g0(arms[k].fore); const m = mk(new THREE.SphereGeometry(22, 28, 20), arms[k].fore.children[0].material, g, 0, -20, 0); m.scale.set(1, 1.25, 1); return g; });

  /* --- un haltère : origine au milieu du manche, le manche le long de z --- */
  const faireHaltere = (parent) => {
    const g = grp(parent);
    const manche = mk(new THREE.CylinderGeometry(5.5, 5.5, 64, 16), M.chrome, g); manche.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) {
      // des disques hexagonaux en fonte, comme dans les salles
      const d = mk(new THREE.CylinderGeometry(25, 25, 20, 6), M.fonte, g, 0, 0, s * 38); d.rotation.x = Math.PI / 2; d.rotation.y = Math.PI / 6;
      const c = mk(new THREE.CylinderGeometry(9, 9, 4, 16), M.chrome, g, 0, 0, s * 49); c.rotation.x = Math.PI / 2;
    }
    return g;
  };
  // au sol, dans le repère de Tino : un de chaque côté, couchés, un peu devant lui
  const SOL = { L: { p: V(-178, 25, 60), r: new THREE.Euler(0, 0.35, 0) }, R: { p: V(178, 25, 60), r: new THREE.Euler(0, -0.35, 0) } };
  const halt = { L: faireHaltere(scene), R: faireHaltere(scene) };
  for (const k of ['L', 'R']) { halt[k].visible = false; tous.push(halt[k]); }

  /* --- l'escabeau : origine au sol, sous le milieu ; le montant avant en x < 0 (les marches), l'arrière en x > 0 --- */
  const esc = g0(scene), escIn = grp(esc), arriere = grp(escIn, ESC.X1 + 10, ESC.H, 0);
  {
    const L = Math.hypot(ESC.X1 - ESC.X0, ESC.H), a = Math.atan2(ESC.X1 - ESC.X0, ESC.H);
    for (const s of [-1, 1]) {
      const m = rbox(10, L, 7, 3, M.alu, escIn, (ESC.X0 + ESC.X1) / 2, ESC.H / 2, s * ESC.Z); m.rotation.z = -a; // le montant avant
      rbox(16, 8, 12, 3, M.patin, escIn, ESC.X0, 4, s * ESC.Z);
      const b = rbox(10, L, 7, 3, M.alu, arriere, 0, -ESC.H / 2, s * (ESC.Z - 4)); b.userData.L = L; // le montant arrière (il pivote au sommet)
      rbox(16, 8, 12, 3, M.patin, arriere, 0, -ESC.H + 4, s * (ESC.Z - 4));
    }
    for (let k = 1; k <= ESC.N; k++) { const q = ESC.marche(k); rbox(30, 6, ESC.Z * 2 + 6, 2, M.marche, escIn, q.x, q.y, 0); }
    rbox(44, 12, ESC.Z * 2 + 14, 4, M.patin, escIn, ESC.X1 + 6, ESC.H + 2, 0); // le plateau du haut
  }

  /* --- le banc de musculation (v2 du reel LEGACY, 03/12/2026) : posé à l'écran en (bancGx, bancGy), à la taille bancS, reculé
     de bancZ (dans son repère : il est derrière Tino) ; le dessus du coussin à la hauteur d'une assise (46,5), long en x --- */
  const banc = g0(scene), bancIn = grp(banc);
  {
    const cuir = mat('#1E1B1A', { roughness: 0.55 }), acier = mat('#3E434C', { roughness: 0.35, metalness: 0.75 });
    rbox(300, 15, 84, 7, cuir, bancIn, 0, 39, 0);                         // le coussin
    rbox(304, 4, 88, 2, mat('#2C2826', { roughness: 0.6 }), bancIn, 0, 31, 0); // la planche sous le coussin
    for (const x of [-112, 112]) {
      rbox(12, 30, 12, 3, acier, bancIn, x, 15, 0);                        // le pied
      rbox(16, 8, 78, 3, acier, bancIn, x, 4, 0);                          // le patin, en T
    }
    rbox(236, 8, 10, 3, acier, bancIn, 0, 22, 0);                          // la traverse
  }

  const T = { a: V(), b: V(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), m: new THREE.Matrix4(), m2: new THREE.Matrix4(), s: V(), s2: V(), p: V(), p2: V(), e: new THREE.Euler() };
  const o = {};
  o.actif = (p) => p.marcel > 0.001 || p.bandeau > 0.001 || p.poignets > 0.001 || p.muscle > 0.001 || p.halt > 0.001 || p.esc > 0.001 || p.banc > 0.001;
  o.cacher = () => { for (const g of tous) g.visible = false; o.vu = false; };

  // la planche : Tino bascule d'un bloc vers l'avant autour du bout de ses pieds (comme fw.basculer, autour d'un autre pivot)
  o.allonger = (p) => {
    const s = p.s, q0 = T.q.copy(root.quaternion), qb = T.q2.setFromAxisAngle(V(1, 0, 0), p.allonge * D2R);
    const piv = V(0, 0, 66);
    const p0 = piv.clone().applyQuaternion(q0).multiplyScalar(s);
    root.quaternion.multiply(qb);
    const p1 = piv.clone().applyQuaternion(root.quaternion).multiplyScalar(s);
    root.position.add(p0.sub(p1));
  };

  // la pince va à un point fixe du monde (une barre, le sol) : la cible du bras est déplacée vers ce point, dans le repère du buste
  o.ancrer = (a, q, tgt, p) => {
    chest.updateMatrixWorld(true);
    if (q.ax < 0) { // sous l'épaule, au sol
      T.a.copy(a.S).applyMatrix4(chest.matrixWorld);
      T.b.set(T.a.x, ecran(0, p.gy).y + 8 * p.s, T.a.z + q.az);
    } else T.b.copy(ecran(q.ax, q.ay)).setZ(q.az);
    T.m.copy(chest.matrixWorld).invert(); T.b.applyMatrix4(T.m);
    tgt.lerp(T.b, Math.max(0, Math.min(1, q.anc)));
  };

  o.placer = (p) => {
    o.vu = true;
    marcel.visible = p.marcel > 0.5;
    bandeau.visible = p.bandeau > 0.001; if (bandeau.visible) bandeau.scale.setScalar(p.bandeau);
    for (const g of poignets) g.visible = p.poignets > 0.5;
    // les muscles : le biceps et l'avant-bras gonflent, les bras s'épaississent, les épaules et le buste aussi
    const m = Math.max(0, p.muscle);
    for (const k of ['L', 'R']) {
      const a = arms[k], i = k === 'L' ? 0 : 1;
      a.up.children[0].scale.set(1 + 0.18 * m, 1, 1 + 0.18 * m);
      a.fore.children[0].scale.set(1 + 0.3 * m, 1, 1 + 0.3 * m);
      if (a.epaule) a.epaule.scale.setScalar(1 + 0.35 * m);
      biceps[i].visible = avantBras[i].visible = m > 0.02;
      if (biceps[i].visible) { biceps[i].scale.setScalar(0.55 + 0.75 * m); avantBras[i].scale.setScalar(0.7 + 0.6 * m); }
    }
    if (m > 0.001) torso.scale.multiply(T.s.set(1 + 0.1 * m, 1, 1 + 0.08 * m));
    // les haltères : au sol (dans son repère) ou dans sa pince
    for (const k of ['L', 'R']) {
      const g = halt[k], main = Math.max(0, Math.min(1, p['halt' + k]));
      g.visible = p.halt > 0.001;
      if (!g.visible) continue;
      root.updateMatrixWorld(true);
      if (p.haltFixe > 0.5) T.m2.compose(ecran(p.haltGx, p.haltGy), T.q2.setFromEuler(T.e.set(0, p.haltYaw * D2R, 0)), T.s2.setScalar(p.haltS));
      T.m.compose(SOL[k].p, T.q.setFromEuler(SOL[k].r), T.s.set(1, 1, 1)).premultiply(p.haltFixe > 0.5 ? T.m2 : root.matrixWorld);
      if (main > 0.001) {
        arms[k].grip.updateMatrixWorld(true);
        T.m2.compose(T.p.set(0, 2, 0), T.q2.identity(), T.s2.set(1, 1, 1)).premultiply(arms[k].grip.matrixWorld);
        const pa = V(), qa = new THREE.Quaternion(), sa = V(), pb = V(), qb = new THREE.Quaternion(), sb = V();
        T.m.decompose(pa, qa, sa); T.m2.decompose(pb, qb, sb);
        g.position.copy(pa).lerp(pb, main); g.quaternion.copy(qa).slerp(qb, main); g.scale.copy(sa).lerp(sb, main).multiplyScalar(p.halt * p.haltT);
      } else { T.m.decompose(g.position, g.quaternion, g.scale); g.scale.multiplyScalar(p.halt * p.haltT); }
    }
    // le banc : posé à l'écran, reculé de bancZ
    banc.visible = p.banc > 0.001;
    if (banc.visible) {
      T.m.compose(ecran(p.bancGx, p.bancGy), T.q.setFromEuler(T.e.set(0, p.bancYaw * D2R, 0)), T.s.setScalar(p.bancS));
      T.m.multiply(T.m2.makeTranslation(0, 0, p.bancZ)); T.m.decompose(banc.position, banc.quaternion, banc.scale);
      bancIn.scale.setScalar(p.banc);
    }
    // l'escabeau : posé à l'écran, ou porté sur l'épaule droite, replié
    esc.visible = p.esc > 0.001;
    if (esc.visible) {
      const ouv = Math.max(0, Math.min(1, p.escOuv));
      arriere.rotation.z = -(Math.atan2(ESC.XB - ESC.X1, ESC.H) + Math.atan2(ESC.X1 - ESC.X0, ESC.H)) * ouv + 0 * (1 - ouv);
      // posé : son pied avant reste au sol quand il bascule (escRz)
      T.p.copy(ecran(p.escGx, p.escGy));
      T.m.compose(T.p, T.q.setFromEuler(T.e.set(0, p.escYaw * D2R, 0)), T.s.set(p.escS, p.escS, p.escS));
      T.m.multiply(T.m2.makeTranslation(ESC.X0, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(-p.escRz * D2R)).multiply(new THREE.Matrix4().makeTranslation(-ESC.X0, 0, 0));
      const k = Math.max(0, Math.min(1, p.escMain));
      if (k > 0.001) {
        chest.updateMatrixWorld(true);
        // sur l'épaule : couché, ses marches vers l'avant de Tino, son milieu sur l'épaule droite
        const mE = new THREE.Matrix4().makeRotationX(Math.PI / 2).premultiply(new THREE.Matrix4().makeRotationY(0));
        mE.multiply(new THREE.Matrix4().makeTranslation(0, -ESC.H * 0.55, 0));
        mE.premultiply(new THREE.Matrix4().makeTranslation(92, 150, 0));
        mE.premultiply(chest.matrixWorld);
        const pa = V(), qa = new THREE.Quaternion(), sa = V(), pb = V(), qb = new THREE.Quaternion(), sb = V();
        T.m.decompose(pa, qa, sa); mE.decompose(pb, qb, sb);
        esc.position.copy(pa).lerp(pb, k); esc.quaternion.copy(qa).slerp(qb, k); esc.scale.copy(sa).lerp(sb, k);
      } else T.m.decompose(esc.position, esc.quaternion, esc.scale);
      escIn.scale.setScalar(p.esc);
    }
  };
  return o;
}
