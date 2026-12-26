/* Toujours la dernière version : à l'ouverture et à chaque retour sur la page, on compare avec ce qui est en ligne. */
(() => {
  const moi = document.currentScript, v = moi.dataset.v, base = moi.dataset.base || ''
  if (!v || v === 'local') return
  const voir = async () => {
    try {
      const n = (await (await fetch(`${base}version.txt?${Date.now()}`, { cache: 'no-store' })).text()).trim()
      if (!/^[0-9a-f]{7,40}$/.test(n) || n === v || sessionStorage.getItem('roomz-maj') === n) return
      sessionStorage.setItem('roomz-maj', n); location.reload() // une seule fois par version : jamais de boucle
    } catch (e) {}
  }
  voir(); document.addEventListener('visibilitychange', () => { if (!document.hidden) voir() }); addEventListener('pageshow', (e) => { if (e.persisted) voir() })
})()
