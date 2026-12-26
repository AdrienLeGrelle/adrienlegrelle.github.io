// Touche vraiment chaque bouton de chaque écran et vérifie les règles métier.
import { serveur, chrome, attendre } from '../../outils/chrome.mjs'
const v=process.argv[2], srv=await serveur(), nav=await chrome({largeur:390,hauteur:844}); await nav.taille(390,844)
await nav.aller(srv.url(`quatre-idees/app.html?v=${v}`)); await attendre(500)
const r=await nav.js(`(async()=>{
 const w=ms=>new Promise(r=>setTimeout(r,ms)), pb=[]; document.startViewTransition=undefined
 // stock jamais dépassé
 for(let d=1;d<32;d++)for(const t of TYPES)if(occ(d,t.id).length>t.n)pb.push('surbooking '+d+t.id)
 // tous les boutons de tous les écrans
 let n=0; const S0=[['home'],['msgs'],['cal'],['hotel'],['agent'],['equipe'],['membre','mateo'],['stats'],['chambres'],['site'],['ask'],['resa','torres'],['resa','bk1'],['resa','carla'],...CONVS().map(c=>['chat',c.id]),...Array.from({length:9},(_,i)=>['ob',i])]
 for(const [s,a] of S0){ const mk=()=>{S=neuf();if(s==='ob'){S.ob=a;S.pile=[{s:'home'},{s:'ob'}]}else S.pile=[{s:'home'},{s,a}];peindre()}; mk(); const k=el.querySelectorAll('[data-a]').length
  for(let i=0;i<k;i++){ mk(); const b=el.querySelectorAll('[data-a]')[i]; if(!b||b.disabled)continue; const [f,...x]=b.dataset.a.split(' '); if(!A[f]){pb.push('action inconnue '+f);continue} try{A[f](x.join(' '));n++; if(!el.innerHTML||/undefined|NaN|\\[object/.test(el.innerText))pb.push(s+':'+a+' '+b.dataset.a+' → texte cassé')}catch(e){pb.push(s+':'+a+' '+b.dataset.a+' → '+e.message)} } }
 await w(4500)
 // parcours : retenue, en attente, puis confirmée au paiement seulement
 S=neuf(); S.pile=[{s:'home'},{s:'chat',a:'martina'}]; peindre(); const e=[]
 A.send('martina'); e.push(resa('martina')?.st||'rien'); await w(2600); A.send('martina'); e.push(resa('martina').st); await w(4300); e.push(resa('martina').st+' '+resa('martina').paid)
 // carte du dessus stable
 let c='-'; if(V===3){S=neuf();peindre();A.passe('envoi:martina');await w(400);const k=APP.file()[0].k;await w(2600);c=k+' = '+APP.file()[0].k+' puis '+APP.file()[1].k}
 return {n,e,c,pb:[...new Set(pb)]}})()`)
console.log('app',v,JSON.stringify(r),nav.journal.slice(0,3).join(' | ')); await nav.fermer(); await srv.fermer()
