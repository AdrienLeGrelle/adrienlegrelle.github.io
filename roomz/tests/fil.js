/* Le fil des tests : le plus récent en haut. Un test = une demande d'Adrien, puis les écrans à comparer (A, B, C…).
   Rien ici n'est dans l'app : seul ce qu'Adrien choisit entre dans retenu/. Mode d'emploi : CLAUDE.md, « Le fil des tests ».
   page : ce qui s'ouvre, depuis tests/ ; css : ce qui change par-dessus, sans toucher à l'app ; img : la vignette, 468 × 1013 ; choix : null, ou la lettre retenue. */
const TESTS = [
  { id: 'tino-a-la-main', date: '2026-12-29', demande: 'Quand Tino a la main, ça doit se voir, comme Claude quand il prend l’écran. Et ses messages en orangé.', choix: null, ecrans: [
    { nom: 'Le contour vert', page: 'tino-a-la-main/app.html?n=a', img: 'tino-a-la-main/a.jpg' },
    { nom: 'La teinte verte', page: 'tino-a-la-main/app.html?n=b', img: 'tino-a-la-main/b.jpg' },
    { nom: 'La barre du bas', page: 'tino-a-la-main/app.html?n=c', img: 'tino-a-la-main/c.jpg' },
    { nom: 'Tout en orange', page: 'tino-a-la-main/app.html?n=d', img: 'tino-a-la-main/d.jpg' },
  ] },
  { id: 'stades', date: '2026-12-29', demande: 'Ce que Tino fait et ce qu’on lui permet : il ne fait rien, il propose, il gère.', choix: null, ecrans: [
    { nom: 'Le curseur', page: 'stades/app.html?n=a', img: 'stades/a.jpg' },
    { nom: 'Par sujet', page: 'stades/app.html?n=b', img: 'stades/b.jpg' },
    { nom: 'Par conversation', page: 'stades/app.html?n=c', img: 'stades/c.jpg' },
  ] },
  { id: 'journee', date: '2026-12-29', demande: 'La journée de Tino : l’idée est bonne, mais beaucoup mieux présentée.', choix: null, ecrans: [
    { nom: 'Le fil', page: 'journee/app.html?n=a', img: 'journee/a.jpg' },
    { nom: 'D’un coup d’œil', page: 'journee/app.html?n=b', img: 'journee/b.jpg' },
    { nom: 'En stories', page: 'journee/app.html?n=c', img: 'journee/c.jpg' },
  ] },
  { id: 'fond-installation', date: '2026-12-29', demande: 'Le bleu de l’installation fait kitsch. Plus sombre, plus Revolut.', choix: 'B', ecrans: [
    { nom: 'Noir, lumière froide', page: '../retenu/app.html?e=ob:0:0', css: 'fond-installation/a.css', img: 'fond-installation/a.jpg' },
    { nom: 'Encre, lueur violette', page: '../retenu/app.html?e=ob:0:0', css: 'fond-installation/b.css', img: 'fond-installation/b.jpg' },
    { nom: 'Noir, lumière verte', page: '../retenu/app.html?e=ob:0:0', css: 'fond-installation/c.css', img: 'fond-installation/c.jpg' },
  ] },
]
const LETTRE = (i) => String.fromCharCode(65 + i)
const VERSION = new URL(document.currentScript.src).search // « ?v=… » une fois en ligne : le téléphone ne garde pas l'ancien
