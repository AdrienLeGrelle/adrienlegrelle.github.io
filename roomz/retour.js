/* Outil pour Adrien, pas une partie de l'app : revenir à la page de toutes les idées.
   Sur ordinateur, un bouton dans la marge ; sur téléphone, la ligne « Toutes les idées » de l'onglet Hôtel (data-a="idees").
   Pour le retirer : ce fichier, ses quatre <script> (retenu/app.html, mayeul/app.html, app.html, quatre-idees/app.html) et les lignes data-a="idees". */
(() => {
  const url = new URL('index.html', document.currentScript.src.split('?')[0]).href
  document.addEventListener('click', (e) => { if (e.target.closest('[data-a="idees"]')) top.location.href = url })
  if (top !== self) return // vues côte à côte : pas de bouton
  document.head.insertAdjacentHTML('beforeend', `<style>
    #retour{display:none}
    @media(min-width:640px){#retour{position:fixed;z-index:9;top:16px;left:12px;max-width:calc(50vw - 215px - 20px);display:flex;align-items:center;gap:6px;min-height:44px;padding:6px 14px 6px 10px;border-radius:22px;background:#2a2c31;color:#f4f5f6;font:600 14px/17px -apple-system,Inter,system-ui,sans-serif;text-decoration:none}
    #retour svg{flex:none}#retour:hover{background:#3a3d44}#retour:focus-visible{outline:2px solid #8ab4ff;outline-offset:3px}}
    @media(min-width:640px) and (max-width:719px){#retour{padding:6px 10px 6px 6px;gap:2px;font-size:13px;line-height:16px}}
  </style>`)
  document.body.insertAdjacentHTML('beforeend', `<a id="retour" href="${url}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span>Toutes les idées</span></a>`)
})()
