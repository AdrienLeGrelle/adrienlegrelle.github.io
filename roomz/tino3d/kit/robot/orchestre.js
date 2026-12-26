// Le chef d'orchestre (reel « La mise en place », 03/12/2026) : Tino en frac, nœud papillon et baguette, qui place ses
// musiciens (WhatsApp, le calendrier, Mercado Pago), les relie, vérifie qu'ils sont prêts, puis les fait jouer ensemble.
// Demande d'Adrien : « il se relève habillé en nœud papillon et grand smoking, chef d'orchestre… on le voit de dos avec sa
// baguette… il se retourne, il nous salue ». Tout est à 0 par défaut : les autres films ne voient aucune différence
// (ni objet, ni calcul).
//
// Paramètres (jeu.js, P0) :
//   frac          le frac : veste noire à revers de satin, plastron blanc, manches noires et poignets blancs, deux pans
//                 (la queue-de-pie) qui pendent derrière ; fracA : les pans se soulèvent (degrés, vers l'arrière) quand il
//                 s'emporte ou saute
//   noeud         le nœud papillon noir et le col cassé blanc
//   bag           la baguette (0 absente → 1) ; bagMain : 1 = dans sa main droite (la pince « L » du modèle : vu de face,
//                 elle est à gauche de l'image ; de dos, à droite, comme un chef), 0 = libre dans l'image, en (bagGx, bagGy)
//                 pixels, bagZ (profondeur, vers nous), tournée de bagRz degrés dans le plan de l'image et de bagRx vers nous
//   pc            le pupitre de chef (0 absent → 1), posé au sol en (pcGx, pcGy) pixels, à la profondeur pcZ (négative : plus
//                 loin que Tino), taille pcS, tourné de pcYaw ; la partition ouverte dessus ; pcTape : la tablette vibre (coup
//                 de baguette)
//   mate          l'intrus : un maté (calebasse, bombilla d'argent) posé sur la tablette du pupitre ; mateMain : 0 posé → 1 dans
//                 sa main gauche (la pince « R » du modèle) ; mateS : sa taille (1 = vrai maté ; 2,2 pour qu'il se voie sur un téléphone)
//   est           l'estrade (0 absente → 1) : en (estGx, estGy) pixels, taille estS. Elle mesure ESTRADE.H de haut : poser
//                 Tino dessus avec gy = estGy - ESTRADE.H * s.
export const ESTRADE = { H: 46, L: 300, P: 230 };

export const ORCH0 = () => ({
  frac: 0, fracA: 0, noeud: 0,
  bag: 0, bagMain: 1, bagGx: 540, bagGy: 960, bagZ: 120, bagRz: 0, bagRx: 0, bagS: 1.18,
  pc: 0, pcGx: 640, pcGy: 1700, pcZ: -140, pcS: 1.18, pcYaw: 0, pcTape: 0,
  mate: 0, mateMain: 0, mateS: 1,
  est: 0, estGx: 540, estGy: 1770, estS: 1.18,
});

export function makeOrchestre(stage, bot, h) {
  const { THREE, mk, rbox, grp, col, V, canvasTex, plate, D2R, ecran } = h;
  const { scene } = stage, { root, chest, torso, arms } = bot;
  const tous = [];
  const g0 = (parent, x = 0, y = 0, z = 0) => { const g = grp(parent, x, y, z); g.visible = false; tous.push(g); return g; };
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.7, ...o });
  const M = {
    // la v2 du frac (03/12/2026, reel « Le chef d'orchestre » v2) : drap nuit d'adobe, revers de satin, gilet et plastron crème
    drap: new THREE.MeshPhysicalMaterial({ color: col('#1E1A24'), roughness: 0.6, sheen: 0.7, sheenColor: col('#5A4E66'), sheenRoughness: 0.45 }),
    satin: new THREE.MeshPhysicalMaterial({ color: col('#0E0B12'), roughness: 0.18, clearcoat: 0.9, clearcoatRoughness: 0.14 }),
    // les revers : un satin plus clair et brillant, pour qu'ils se lisent sur le drap
    revers: new THREE.MeshPhysicalMaterial({ color: col('#3B3346'), roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.8, sheenColor: col('#8C7FA0') }),
    chemise: mat('#FBF7F1', { roughness: 0.5 }),
    gilet: mat('#F3ECDF', { roughness: 0.7 }),
    pli: mat('#E4DCCD', { roughness: 0.6 }),
    bouton: mat('#E8E0D2', { roughness: 0.25, metalness: 0.3 }),
    or: mat('#E2B65A', { roughness: 0.28, metalness: 0.8 }),
    fleur: mat('#C2402A', { roughness: 0.6 }), tige: mat('#3F6B2E', { roughness: 0.7 }),
    ivoire: mat('#F6F1E4', { roughness: 0.35 }),
    liege: mat('#B9875A', { roughness: 0.85 }),
    metal: mat('#2B2A31', { roughness: 0.35, metalness: 0.75 }),
    papier: mat('#FBF5E6', { roughness: 0.9 }),
    calebasse: mat('#7A4A24', { roughness: 0.55 }), cuir: mat('#4B2814', { roughness: 0.6 }),
    argent: mat('#D6D9DE', { roughness: 0.2, metalness: 0.95 }), yerba: mat('#6E8B3D', { roughness: 1 }),
    bois: mat('#8A5A33', { roughness: 0.55 }), boisF: mat('#6A4226', { roughness: 0.6 }),
    tapis: mat('#8E1E22', { roughness: 0.95 }), galon: mat('#D9B45A', { roughness: 0.35, metalness: 0.6 }),
  };
  // une pièce de tissu découpée : un contour (x, y dans le plan du buste), épaisse de ep vers +z, bords arrondis
  const plaque = (pts, ep, m, parent, x = 0, y = 0, z = 0, bev = 1.8) => {
    const sh = new THREE.Shape();
    pts.forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b)));
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: ep, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 8 });
    return mk(geo, m, parent, x, y, z);
  };
  const miroir = (pts) => pts.map(([a, b]) => [-a, b]).reverse();

  /* --- le frac, sur le buste (repère du buste : il va de y 0 à 120, l'avant vers +z jusqu'à 41, le dos jusqu'à z -64).
     Les codes du chef : la veste coupée net à la taille devant, deux longues basques qui finissent en pointe derrière,
     des revers en pointe de satin, le gilet blanc à pointes qui dépasse sous la veste, le plastron, le col cassé, le
     nœud papillon, une fleur à la boutonnière ; des épaules larges et rembourrées (il a l'air plus costaud). --- */
  const frac = g0(torso);
  {
    rbox(148, 112, 92, 28, M.drap, frac, 0, 64, -22);                // le dos et les flancs (jusqu'à z 24)
    rbox(166, 22, 100, 10, M.drap, frac, 0, 112, -14);               // la carrure, plus large que le buste
    // les deux devants : de l'épaule à la taille, coupés net à la taille (y 46), ouverts sur le gilet
    const devant = [[22, 122], [76, 122], [78, 46], [40, 46], [30, 72]];
    for (const pts of [devant, miroir(devant)]) plaque(pts, 22, M.drap, frac, 0, 0, 32);
    // le gilet crème, croisé de deux rangs de boutons, qui finit en deux pointes sous la veste
    const gil = [[-44, 98], [-44, 18], [-26, -6], [0, 10], [26, -6], [44, 18], [44, 98], [20, 98], [0, 62], [-20, 98]];
    plaque(gil, 4, M.gilet, frac, 0, 0, 50);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) mk(new THREE.SphereGeometry(2.8, 12, 8), M.bouton, frac, s * 12, 50 - k * 14, 56.5);
    // le plastron de la chemise dans l'encolure du gilet, ses trois boutons de nacre
    plaque([[-20, 100], [0, 60], [20, 100], [22, 122], [-22, 122]], 3, M.chemise, frac, 0, 0, 52);
    for (let k = 0; k < 2; k++) mk(new THREE.SphereGeometry(2.4, 12, 8), M.or, frac, 0, 92 - k * 12, 57.5);
    // les revers en pointe, en satin : du col à la taille, la pointe qui remonte vers l'épaule
    const revers = [[20, 120], [24, 112], [34, 108], [58, 116], [46, 96], [36, 74], [30, 62], [24, 84]];
    for (const pts of [revers, miroir(revers)]) plaque(pts, 3, M.revers, frac, 0, 0, 55.5, 1.4);
    // la fleur à la boutonnière, sur le revers gauche (à droite de l'image quand il nous fait face)
    const fl = grp(frac, 46, 98, 61); fl.scale.setScalar(1.45);
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; mk(new THREE.SphereGeometry(4.6, 12, 8), M.fleur, fl, Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0).scale.set(1, 1, 0.7); }
    mk(new THREE.SphereGeometry(4.2, 12, 8), M.fleur, fl, 0, 0, 2.5);
    const tg = mk(new THREE.CylinderGeometry(1, 1, 12, 6), M.tige, fl, -3, -8, -1); tg.rotation.z = 0.4;
    // deux boutons de satin sur chaque devant, à la taille
    for (const s of [-1, 1]) mk(new THREE.SphereGeometry(3.4, 12, 8), M.satin, frac, s * 66, 56, 56);
  }
  // les deux basques de la queue-de-pie : longues, en pointe, fendues au milieu ; attachées à la taille, elles s'envolent
  // (fracA, en degrés) et flottent un peu en arrière au repos
  const pans = [];
  for (const s of [-1, 1]) {
    const piv = g0(torso, s * 4, 30, -70); pans.push(piv);
    const pan = [[0, 0], [s * 62, 0], [s * 62, -50], [s * 54, -110], [s * 40, -176], [s * 26, -120], [s * 8, -44]];
    const p = plaque(s > 0 ? pan : pan.slice().reverse(), 5, M.drap, piv, 0, 0, -3);
    p.rotation.x = 0.1;
    // un liseré de satin en haut de chaque basque, et deux boutons au creux des reins
    rbox(58, 6, 8, 2, M.satin, piv, s * 32, -2, 0);
    mk(new THREE.SphereGeometry(3.4, 12, 8), M.satin, piv, s * 14, 4, 4);
  }
  // les manches : noires, plus larges que le bras ; au bout, un poignet de chemise blanc et un bouton de manchette d'or
  const manches = [];
  for (const k of ['L', 'R']) {
    const a = arms[k];
    const up = g0(a.up); rbox(42, 64, 44, 16, M.drap, up, 0, -27, 0); manches.push(up);
    const fo = g0(a.fore); rbox(44, 48, 46, 16, M.drap, fo, 0, -18, 0); rbox(41, 12, 43, 5, M.chemise, fo, 0, -46, 0);
    mk(new THREE.SphereGeometry(3, 10, 8), M.or, fo, 0, -46, 22.5); manches.push(fo);
    const ep = g0(chest, a.s * 76, 102, -4); const sph = mk(new THREE.SphereGeometry(29, 28, 20), M.drap, ep); sph.scale.set(1.05, 0.82, 1.05); manches.push(ep);
  }
  /* --- le nœud papillon (grand, en satin) et le col cassé, au cou --- */
  const noeud = g0(chest, 0, 112, 0);
  {
    const col0 = mk(new THREE.CylinderGeometry(29, 30.5, 14, 32, 1, true), M.chemise, noeud, 0, 2, 0); col0.material = M.chemise.clone(); col0.material.side = THREE.DoubleSide;
    for (const s of [-1, 1]) { const w = rbox(15, 10, 3, 2, M.chemise, noeud, s * 10, -4, 30); w.rotation.z = s * -0.55; } // les pointes cassées
    const n = grp(noeud, 0, 2, 58); n.scale.setScalar(1.35);
    rbox(11, 12, 8, 3, M.satin, n, 0, 0, 1);
    const aile = [[4, 0], [30, 15], [36, 10], [33, 0], [36, -10], [30, -15]];
    for (const s of [-1, 1]) { const w = plaque(s > 0 ? aile : miroir(aile), 5, M.satin, n, 0, 0, -3, 2); w.scale.set(1, 1, 1); }
  }
  /* --- la baguette : origine au creux de la pince ; le manche de liège dans la pince, la tige vers -y (dans le
     prolongement de l'avant-bras) --- */
  const bag = g0(scene), bagIn = grp(bag);
  {
    const poire = mk(new THREE.SphereGeometry(8, 16, 12), M.liege, bagIn, 0, 6, 0); poire.scale.set(1, 1.5, 1);
    mk(new THREE.CylinderGeometry(4.2, 5.6, 22, 12), M.liege, bagIn, 0, -8, 0);
    mk(new THREE.CylinderGeometry(1.2, 2.6, 118, 10), M.ivoire, bagIn, 0, -78, 0);
  }
  /* --- le pupitre de chef : origine au sol, sous le pied ; la tablette regarde +z (vers celui qui dirige) --- */
  const pc = g0(scene), pcIn = grp(pc), tablette = grp(pcIn, 0, 168, 0);
  const mate = g0(scene), mateIn = grp(mate);
  {
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + Math.PI / 2, pied = mk(new THREE.CylinderGeometry(2.4, 2.4, 70, 8), M.metal, pcIn, Math.cos(a) * 26, 14, Math.sin(a) * 26); pied.rotation.set(Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05); }
    mk(new THREE.CylinderGeometry(3.4, 3.4, 150, 10), M.metal, pcIn, 0, 92, 0);
    const pl = rbox(118, 80, 4, 3, M.metal, tablette, 0, 0, 0); pl.rotation.x = -0.5;
    const rebord = rbox(122, 5, 16, 2, M.metal, tablette, 0, -36, 12); rebord.rotation.x = -0.5;
    // la partition ouverte : deux pages, des portées et quelques notes
    const partition = canvasTex(256, 160, (g) => {
      g.fillStyle = '#FBF5E6'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#d8ccb4'; g.fillRect(127, 0, 2, 160);
      g.strokeStyle = '#3a3128'; g.lineWidth = 1;
      for (const x0 of [10, 138]) for (let s = 0; s < 4; s++) { for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(x0, 22 + s * 34 + l * 4); g.lineTo(x0 + 108, 22 + s * 34 + l * 4); g.stroke(); } for (let n = 0; n < 7; n++) { g.fillStyle = '#2b231c'; g.beginPath(); g.ellipse(x0 + 10 + n * 14, 22 + s * 34 + ((n * 5 + s * 3) % 9) * 2, 2.6, 2, -0.4, 0, Math.PI * 2); g.fill(); g.fillRect(x0 + 12 + n * 14, 22 + s * 34 + ((n * 5 + s * 3) % 9) * 2 - 12, 1, 12); } }
    });
    const feuille = new THREE.Mesh(new THREE.PlaneGeometry(112, 70), new THREE.MeshStandardMaterial({ map: partition, roughness: 0.9 }));
    feuille.position.set(0, 2, 2.6); feuille.rotation.x = -0.5; feuille.castShadow = true; tablette.add(feuille);
    // le maté : la calebasse, son cerclage d'argent, la yerba, la bombilla
    mk(new THREE.SphereGeometry(13, 24, 18), M.calebasse, mateIn, 0, 12, 0).scale.set(1, 1.05, 1);
    mk(new THREE.CylinderGeometry(9.5, 9.5, 4, 24), M.argent, mateIn, 0, 24, 0);
    mk(new THREE.CylinderGeometry(9, 9, 1.5, 24), M.yerba, mateIn, 0, 25, 0);
    mk(new THREE.CylinderGeometry(7, 7, 4, 20), M.cuir, mateIn, 0, 1.5, 0);
    const bb = mk(new THREE.CylinderGeometry(1.4, 1.4, 34, 8), M.argent, mateIn, 4, 36, 0); bb.rotation.z = -0.32;
    mk(new THREE.CylinderGeometry(2.2, 1.6, 4, 10), M.argent, mateIn, 9.2, 52, 0).rotation.z = -0.32;
  }
  const MATE_PUPITRE = V(-44, 136, 18); // le maté sur le pupitre, au coin de la tablette (repère du pupitre)
  /* --- l'estrade : origine au sol, au milieu ; un plateau de bois, un tapis rouge, un galon doré --- */
  const est = g0(scene), estIn = grp(est);
  {
    rbox(ESTRADE.L, ESTRADE.H - 6, ESTRADE.P, 8, M.bois, estIn, 0, (ESTRADE.H - 6) / 2, 0);
    rbox(ESTRADE.L - 20, 6, ESTRADE.P - 20, 3, M.tapis, estIn, 0, ESTRADE.H - 3, 0);
    rbox(ESTRADE.L + 2, 4, ESTRADE.P + 2, 2, M.galon, estIn, 0, ESTRADE.H - 10, 0);
    for (const s of [-1, 1]) rbox(ESTRADE.L - 30, 3, 2, 1, M.boisF, estIn, 0, 14, s * (ESTRADE.P / 2 + 0.5));
  }

  const T = { a: V(), b: V(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), m: new THREE.Matrix4(), m2: new THREE.Matrix4(), s: V(), s2: V(), p: V(), e: new THREE.Euler() };
  const pa = V(), qa = new THREE.Quaternion(), sa = V(), pb = V(), qb = new THREE.Quaternion(), sb = V();
  const o = {};
  o.actif = (p) => (p.frac || 0) > 0.001 || (p.noeud || 0) > 0.001 || (p.bag || 0) > 0.001 || (p.pc || 0) > 0.001 || (p.mate || 0) > 0.001 || (p.est || 0) > 0.001;
  o.cacher = () => { for (const g of tous) g.visible = false; o.vu = false; };
  // un objet posé à l'écran (x, y pixels, z profondeur en unités du robot × s), taille s, tourné de yaw
  const poser = (m, x, y, z, s, yaw) => m.compose(T.p.copy(ecran(x, y)).setZ(z * s), T.q.setFromEuler(T.e.set(0, yaw * D2R, 0)), T.s.set(s, s, s));
  // place g entre la matrice A (k = 0) et la matrice B (k = 1)
  const entre = (g, A, B, k, taille) => {
    A.decompose(pa, qa, sa); B.decompose(pb, qb, sb);
    g.position.copy(pa).lerp(pb, k); g.quaternion.copy(qa).slerp(qb, k); g.scale.copy(sa).lerp(sb, k).multiplyScalar(Math.max(0.0001, taille));
  };

  o.placer = (p) => {
    o.vu = true;
    const f = p.frac > 0.5;
    frac.visible = f; for (const g of manches) g.visible = f;
    for (const [i, g] of pans.entries()) { g.visible = f; if (f) g.rotation.set(-(p.fracA || 0) * D2R * (i ? 1 : 0.92), 0, 0); }
    noeud.visible = p.noeud > 0.5;
    root.updateMatrixWorld(true);
    // le pupitre
    pc.visible = p.pc > 0.001;
    if (pc.visible) {
      poser(T.m, p.pcGx, p.pcGy, p.pcZ, p.pcS, p.pcYaw); T.m.decompose(pc.position, pc.quaternion, pc.scale);
      pcIn.scale.setScalar(p.pc); tablette.rotation.x = (p.pcTape || 0) * 0.08; tablette.position.y = 168 - (p.pcTape || 0) * 2;
    }
    // la baguette : dans la pince droite, ou libre dans l'image
    bag.visible = p.bag > 0.001;
    if (bag.visible) {
      const k = Math.max(0, Math.min(1, p.bagMain));
      arms.L.grip.updateMatrixWorld(true);
      T.m2.compose(T.p.set(0, 4, 0), T.q2.identity(), T.s2.set(1, 1, 1)).premultiply(arms.L.grip.matrixWorld);
      T.m.compose(T.a.copy(ecran(p.bagGx, p.bagGy)).setZ(p.bagZ), T.q.setFromEuler(T.e.set(p.bagRx * D2R, 0, -p.bagRz * D2R)), T.s.set(p.bagS, p.bagS, p.bagS));
      entre(bag, T.m, T.m2, k, p.bag);
    }
    // le maté : sur le pupitre, ou dans la pince gauche
    mate.visible = p.mate > 0.001;
    if (mate.visible) {
      const k = Math.max(0, Math.min(1, p.mateMain));
      poser(T.m, p.pcGx, p.pcGy, p.pcZ, p.pcS, p.pcYaw); T.m.multiply(T.m2.makeTranslation(MATE_PUPITRE.x, MATE_PUPITRE.y, MATE_PUPITRE.z));
      arms.R.grip.updateMatrixWorld(true);
      const mainM = new THREE.Matrix4().compose(T.p.set(0, -10, 6), T.q2.setFromEuler(T.e.set(0, 0, Math.PI)), T.s2.set(1, 1, 1)).premultiply(arms.R.grip.matrixWorld);
      entre(mate, T.m, mainM, k, p.mate);
      mateIn.scale.setScalar(p.mateS || 1);
    }
    // l'estrade
    est.visible = p.est > 0.001;
    if (est.visible) { poser(T.m, p.estGx, p.estGy, 0, p.estS, 0); T.m.decompose(est.position, est.quaternion, est.scale); estIn.scale.setScalar(p.est); }
  };
  return o;
}

/* ====================================================================== */
/* Les gestes du chef. ctx : le contexte du film (jeu.js) ; g : les gestes du kit (gestes(ctx, …)).
   La baguette est dans sa main droite : la pince « L » du modèle (à gauche de l'image quand il nous fait face, à droite
   quand il est de dos, face à l'orchestre, yaw 180). Sa main libre est la pince « R ». De dos (yaw 180), la droite de
   l'image est son côté -x : les gestes qui visent un côté de l'image prennent `cote` (1 = droite de l'image, -1 = gauche).
   const o = gestesOrchestre(ctx, g);
   o.costume(t)                       frac, nœud, baguette en main, d'un coup à l'instant t
   o.recroqueville(t, d)              débordé : accroupi, les bras sur la tête
   o.sursaut(t, { cote })             un coup tombe de ce côté de l'image : il tourne la tête d'un coup, sursaute
   o.heros(t)                         il se dresse d'un bond, baguette au ciel (le chef entre en scène)
   o.taper(ts)                        un coup de baguette sur le pupitre à chaque instant de ts (« toc, toc, toc »)
   o.designer(t, { yaw, haut })       il désigne une place, le bras tendu (yaw : où il se tourne ; haut : bras plus levé)
   o.tracer(t0, t1, { de, a, haut })  la baguette trace un trait dans l'air, d'une place à l'autre (yaw de → a)
   o.demander(t, { cote })            de dos, il se penche vers un musicien : « ¿listo? » (à gauche : la main en cornet)
   o.droit(t)                         il se redresse, face à l'orchestre
   o.lever(t0, t)                     les deux bras montent, la baguette en l'air, figé jusqu'au temps fort t
   o.diriger(t0, t1, { force })       il bat la mesure à quatre temps (de plus en plus ample et fort avec force, 0 → 1)
   o.envol(t, { x0, y0, x1, y1 })      la baguette lui échappe et file en tournant (de sa main en (x0, y0) jusqu'à (x1, y1))
   o.retombe(t, { x0, y0 })           elle retombe du ciel dans sa main, à l'instant t
   o.boire(t0, t1)                    il prend le maté sur le pupitre, boit, le repose
   o.saluer(t, { tour })              il se retourne vers nous (tour : depuis yaw 180) et salue, la baguette sur le cœur ;
                                      il ne se relève pas */
export function gestesOrchestre(ctx, g) {
  const { P, rt, BEAT } = ctx;
  if (P.frac === undefined) Object.assign(P, ORCH0()); // au cas où jeu.js serait plus ancien que ce fichier
  const { body, arm, look, expr, puff, vers, A, IO, MV } = g;
  const B = 'L', F = 'R'; // la main de la baguette, la main libre
  const BAG = (extra = {}) => ({ sw: 40, wp: 0, wy: 0, tk: 0, ...extra });

  function costume(t) {
    rt.set(P, { frac: 1, noeud: 1, bag: 1, bagMain: 1, fracA: 0 }, t);
  }
  function recroqueville(t, d = 0.5) {
    body({ hy: -54, lean: 26, tall: 0.94, kneeOut: 0.3, hPitch: 18 }, t, d, IO);
    arm('L', vers('L', [-40, 250, 60], { sw: 80, tk: 0 }), t, d, IO);
    arm('R', vers('R', [40, 250, 60], { sw: 80, tk: 0 }), t, d, IO);
    expr('down', t);
  }
  // face à nous (yaw 0) : la gauche de l'image est son côté -x ; hYaw > 0 tourne la tête vers +x (la droite de l'image)
  function sursaut(t, { cote = -1, force = 1, bas = -54 } = {}) {
    look(cote * 46, -6, t - 0.04, 0.1); expr('wide', t - 0.04);
    body({ hy: bas - 10 * force, hx: -cote * 14 * force, bend: cote * 6 * force }, t - 0.02, 0.07, 'power2.out');
    body({ hy: bas, hx: 0, bend: 0 }, t + 0.08, 0.4, 'back.out(1.8)');
    puff(t + 0.02, 1.08);
    look(cote * 24, 10, t + 0.5, 0.4);
  }
  function heros(t) {
    body({ hy: -64, lean: 18 }, t - 0.32, 0.16, 'power2.in');
    body({ hy: 0, lean: -6, tall: 1.03, kneeOut: 0, hPitch: -10, hx: 0, bend: 0 }, t - 0.16, 0.2, 'back.out(2)');
    g.hop(t - 0.1, 46, 0.3);
    arm(B, { el: 168, az: 40, r: 1, ...BAG({ wp: -20 }) }, t - 0.2, 0.22, 'back.out(1.6)');
    arm(F, A.hips, t - 0.2, 0.3, MV);
    body({ fracA: 34 }, t - 0.16, 0.14, 'power2.out'); body({ fracA: 0 }, t + 0.05, 0.6, 'elastic.out(1,0.4)');
    expr('happy', t); look(0, -8, t, 0.3);
  }
  function taper(ts) {
    ts.forEach((t) => {
      arm(B, vers(B, [-40, 130, 118], BAG({ wp: -40 })), t - 0.2, 0.14, 'power2.out');
      arm(B, vers(B, [-40, 92, 130], BAG({ wp: -74 })), t - 0.05, 0.05, 'power3.in');
      rt.fromTo(P, { pcTape: 1 }, { pcTape: 0, duration: 0.18, ease: 'power2.out', immediateRender: false }, t);
      body({ hPitch: 10 }, t - 0.06, 0.06, 'power2.in'); body({ hPitch: 2 }, t + 0.02, 0.2, 'sine.out');
    });
  }
  function designer(t, { yaw = 180, haut = 0, d = 0.32 } = {}) {
    body({ yaw, twist: 0, bend: 0, hx: 0 }, t - d, d, IO);
    arm(B, { el: 104 + haut, az: 74, r: 1, ...BAG({ wp: -14 }) }, t - d * 0.8, d * 0.8, 'back.out(1.4)');
    arm(B, { el: 98 + haut }, t, 0.08, 'power2.out'); arm(B, { el: 104 + haut }, t + 0.08, 0.22, 'sine.out');
  }
  function tracer(t0, t1, { de = 160, a = 200, haut = 10, haut1 = haut } = {}) {
    body({ yaw: de }, t0 - 0.2, 0.2, IO);
    arm(B, { el: 112 + haut, az: 70, r: 1, ...BAG({ wp: -18 }) }, t0 - 0.2, 0.2, IO);
    body({ yaw: a }, t0, t1 - t0, 'sine.inOut');
    arm(B, { el: 112 + haut1 }, t0, t1 - t0, 'sine.inOut');
  }
  function demander(t, { cote = 1, d = 0.4 } = {}) {
    body({ bend: cote * 16, hx: -cote * 26, lean: 10, yaw: 180 - cote * 24 }, t - d, d, IO);
    if (cote < 0) {
      arm(F, vers(F, [110, 210, 20], { sw: 90, tk: 0, wp: 20 }), t - d, d, IO); // la main libre en cornet à l'oreille
      arm(B, { el: 60, az: 50, r: 0.9, ...BAG({ wp: -30 }) }, t - d, d, IO);
    } else {
      arm(B, { el: 100, az: 66, r: 1, ...BAG({ wp: -30 }) }, t - d, d, IO); // la baguette tendue vers lui
      arm(F, A.idle, t - d, d, IO);
    }
    look(-cote * 20, 4, t - d * 0.6, 0.3); body({ hRoll: cote * 12 }, t - d * 0.6, 0.3, IO);
  }
  function droit(t, d = 0.3) {
    body({ bend: 0, hx: 0, lean: 0, yaw: 180, hRoll: 0 }, t, d, IO);
    arm(F, A.idle, t, d, IO); look(0, -8, t, d);
  }
  function lever(t0, t) {
    body({ bend: 0, hx: 0, lean: -4, yaw: 180, hRoll: 0, tall: 1.03 }, t0, 0.3, IO);
    arm(B, { el: 150, az: 44, r: 0.95, ...BAG({ wp: -30 }) }, t0, t - t0 - 0.1, 'sine.inOut');
    arm(F, { el: 140, az: 30, r: 0.9, sw: 70, tk: 0 }, t0, t - t0 - 0.1, 'sine.inOut');
    look(0, -16, t0, 0.4);
    body({ hy: 8, antUp: 10 }, t0, t - t0 - 0.05, 'sine.in');
  }
  // la battue à quatre temps, dans son repère (sa main droite est côté -x) : 1 en bas, 2 vers l'intérieur (+x),
  // 3 vers l'extérieur (-x), 4 en haut
  const BATTUE = [[-40, 52, 96], [24, 92, 100], [-122, 92, 92], [-52, 176, 92]];
  function diriger(t0, t1, { force = 0.6, gauche = true, n0 = 0 } = {}) {
    const k0 = Math.round((t0 - ctx.B(0)) / BEAT);
    for (let t = t0, i = 0; t < t1 - 0.01; t += BEAT, i++) {
      const f = typeof force === 'function' ? force(i) : force;
      const pos = (k0 + i + n0) % 4, [x, y, z] = BATTUE[pos], c = [-44, 110, 96];
      const pt = [c[0] + (x - c[0]) * (0.6 + 0.6 * f), c[1] + (y - c[1]) * (0.6 + 0.6 * f), z];
      arm(B, vers(B, pt, BAG({ wp: pos === 0 ? -40 : -20 })), t - BEAT * 0.62, BEAT * 0.62, 'power2.in');
      arm(B, vers(B, [pt[0], pt[1] + 14 + 18 * f, pt[2]], BAG({ wp: -10 })), t + 0.02, BEAT * 0.3, 'power2.out');
      body({ hy: -6 - 10 * f, lean: 4 + 6 * f }, t - 0.08, 0.08, 'power2.in'); body({ hy: 0, lean: 2 + 3 * f }, t, BEAT * 0.6, 'sine.out');
      if (f > 0.5) { body({ fracA: 10 + 30 * f * (pos === 0 ? 1 : 0.5) }, t - 0.05, 0.06, 'power2.out'); body({ fracA: 0 }, t + 0.05, BEAT * 0.8, 'sine.out'); }
      if (gauche && pos === 0) {
        arm(F, { el: 96 + 30 * f, az: 40, r: 0.9, sw: 70, tk: 0, wp: -30 }, t - 0.2, 0.2, 'power2.out');
        arm(F, { el: 70 + 20 * f, az: 50, r: 0.85, sw: 60 }, t + 0.1, BEAT * 3 - 0.3, 'sine.inOut');
      }
      body({ hPitch: pos === 0 ? 8 : 2, hRoll: pos === 2 ? 4 : pos === 1 ? -4 : 0 }, t - 0.06, 0.1, 'power2.out');
    }
  }
  function envol(t, { x0, y0, x1, y1, tours = 3, d = 0.9 }) {
    rt.set(P, { bagMain: 0, bagGx: x0, bagGy: y0, bagRz: 180, bagZ: 140 }, t);
    body({ bagGx: x1 }, t, d, 'power1.out'); body({ bagGy: y1 }, t, d, 'power2.out');
    body({ bagRz: 180 + 360 * tours }, t, d, 'none');
    arm(B, { el: 150, az: 40, r: 1, ...BAG({ wp: -50 }) }, t - 0.05, 0.1, 'power2.out'); // sa main reste en l'air, vide
  }
  function retombe(t, { x0, y0, d = 0.7 }) {
    rt.set(P, { bagMain: 0, bagGx: x0, bagGy: -200, bagRz: 0 }, t - d);
    body({ bagGy: y0 }, t - d, d, 'power2.in'); body({ bagRz: -540 }, t - d, d, 'none');
    body({ bagMain: 1 }, t - 0.06, 0.06, 'power2.in');
    arm(B, { el: 150, az: 40, r: 1, ...BAG({ wp: -20 }) }, t - 0.3, 0.2, IO);
    body({ hy: -8 }, t, 0.06, 'power2.out'); body({ hy: 0 }, t + 0.06, 0.3, 'back.out(2)');
  }
  function boire(t0, t1) {
    // sa main libre va chercher le maté au coin du pupitre, le porte à la bouche (la bombilla sous l'écran du visage), il boit
    arm(F, vers(F, [10, 120, 150], { sw: 50, tk: 0 }), t0, 0.3, IO);
    body({ mateMain: 1 }, t0 + 0.3, 0.12, IO);
    arm(F, vers(F, [18, 150, 96], { sw: 60, tk: 0, wp: 10 }), t0 + 0.45, 0.35, IO);
    body({ hPitch: 10 }, t0 + 0.6, 0.3, IO); expr('closed', t0 + 0.8);
    body({ puff: 0.95 }, t0 + 0.85, 0.5, 'sine.inOut'); body({ puff: 1 }, t1 - 0.55, 0.2, 'sine.out');
    expr('happy', t1 - 0.5); body({ hPitch: 0 }, t1 - 0.5, 0.25, IO);
    arm(F, vers(F, [10, 120, 150], { sw: 50, tk: 0 }), t1 - 0.4, 0.3, IO);
    body({ mateMain: 0 }, t1 - 0.12, 0.12, IO);
    arm(F, A.idle, t1, 0.3, IO);
  }
  function saluer(t, { tour = true, d = 0.55 } = {}) {
    // il se retourne vers nous d'un petit saut, présente l'orchestre de sa main libre, puis s'incline, la baguette sur le cœur
    if (tour) { body({ yaw: 360, bend: 0, hx: 0, hRoll: 0 }, t - d, d, 'power2.inOut'); g.hop(t - d * 0.6, 24, 0.34); rt.set(P, { yaw: 0 }, t + 0.01); }
    arm(F, { ...A.present, el: 110, az: 10 }, t - 0.2, 0.3, MV);
    arm(B, { el: 34, az: 40, r: 0.9, sw: 40, tk: 0, wp: 70 }, t - 0.2, 0.3, IO); // la baguette tenue pointe vers le haut, pas dans l'estrade
    expr('happy', t); look(0, 0, t, 0.3);
    const b = t + 2 * BEAT;
    arm(B, { ...A.heart, el: 62, r: 0.78, tk: 0, wp: -70 }, b - 0.3, 0.3, IO);
    arm(F, { el: 74, az: -34, r: 1, sw: 50 }, b - 0.3, 0.32, IO);
    g.step('fL', { x: -14, z: -42, yaw: -34 }, b - 0.32, 0.26);
    body({ lean: 42, hPitch: 2, hy: -14, hz: -18, hipYaw: -24, twist: -14 }, b - 0.3, 0.32, 'power2.out');
    body({ fracA: 40 }, b - 0.1, 0.12, 'power2.out'); body({ fracA: 18 }, b + 0.05, 0.6, 'back.out(2)');
    expr('closed', b - 0.1);
  }
  // v2 (03/12/2026) : il lit ce qu'une appli lui montre (vu de dos) : la tête levée qui balaie la carte, ligne à ligne,
  // la baguette baissée, la main libre sur la hanche ; yaw : vers où il regarde (180 = droit devant, de dos)
  function lire(t0, t1, { yaw = 180, haut = -22 } = {}) {
    body({ yaw, bend: 0, hx: 0, lean: -4, hRoll: 0 }, t0 - 0.25, 0.25, IO);
    arm(B, { el: 30, az: 40, r: 0.95, ...BAG({ wp: -40 }) }, t0 - 0.25, 0.3, IO);
    arm(F, A.hips, t0 - 0.25, 0.3, IO);
    let i = 0;
    for (let t = t0; t < t1 - 0.1; t += BEAT, i++) {
      const c = i % 2 ? 1 : -1;
      look(c * 16, haut + (i % 4 < 2 ? 0 : 6), t, BEAT * 0.8);
      body({ hRoll: c * 6 }, t, BEAT * 0.8, 'sine.inOut');
    }
  }
  // « ok, d'accord » : deux hochements francs sur le temps, le pouce levé de la main libre
  function ok(t, { pouce = true } = {}) {
    look(0, -14, t - 0.15, 0.12);
    body({ hRoll: 0 }, t - 0.15, 0.12, IO);
    g.nodAt(t, 16); g.nodAt(t + BEAT * 0.5, 12);
    if (pouce) {
      arm(F, { el: 96, az: -20, r: 0.72, sw: 100, tk: 0, wp: 0 }, t - 0.2, 0.2, 'back.out(1.8)');
      arm(F, A.idle, t + BEAT * 2, 0.35, IO);
    }
    expr('happy', t);
  }
  // « ah ! » : il recule d'un coup, la tête en arrière, la main libre levée, puis se penche pour mieux voir
  function ah(t) {
    body({ lean: -14, hy: 10, hPitch: -24, tall: 1.04 }, t - 0.06, 0.08, 'power2.out');
    arm(F, { el: 120, az: 30, r: 0.8, sw: 80, tk: 0, wp: 20 }, t - 0.06, 0.1, 'power2.out');
    expr('wide', t - 0.06); puff(t, 1.12);
    body({ lean: 8, hy: 0, hPitch: -10, tall: 1 }, t + 0.25, 0.35, IO);
    arm(F, A.hips, t + 0.3, 0.35, IO);
  }
  // le sursaut v2, en grand dans l'intro : il se recroqueville vers le côté opposé au coup, les bras levés en bouclier
  function peur(t, { cote = -1, force = 1 } = {}) {
    sursaut(t, { cote, force, bas: -50 });
    arm(cote < 0 ? 'R' : 'L', vers(cote < 0 ? 'R' : 'L', [cote * -10, 270, 90], { sw: 80, tk: 0 }), t - 0.04, 0.08, 'power2.out');
    arm(cote < 0 ? 'L' : 'R', vers(cote < 0 ? 'L' : 'R', [cote * 70, 230, 110], { sw: 90, tk: 0, wp: 30 }), t - 0.04, 0.1, 'power2.out');
  }
  return { costume, recroqueville, sursaut, heros, taper, designer, tracer, demander, droit, lever, diriger, envol, retombe, boire, saluer, lire, ok, ah, peur, BATTUE };
}
