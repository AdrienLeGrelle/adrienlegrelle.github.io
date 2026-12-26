/* Les deux modes de conversation, montrés par une petite scène jouée en direct : bulles, doigt, barre de saisie. */
const DEFAUTS = MODES().map((m) => m[2])
const autoOn = () => S.ob.mode === 'auto'
const obModesConv = () => `<div class="choix-m"><button class="${autoOn() ? '' : 'on'}" data-a="modeconv prop">Proposition</button><button class="inter-g ${autoOn() ? 'on' : ''}" role="switch" aria-checked="${autoOn()}" aria-label="Mode automatique" data-a="modeconv"></button><button class="${autoOn() ? 'on' : ''}" data-a="modeconv auto">Automatique</button></div>
  <div class="wa demo" aria-hidden="true"><div class="wa-fond"></div><div class="d-fil"></div><div class="d-bar"><span class="d-champ"><span class="d-txt"></span><i class="d-car"></i></span><span class="rd vert d-env">${pleinAvion(20)}</span></div><i class="doigt"></i></div>
  <div class="d-leg" role="status"></div>`
const appliqueMode = () => { S.ob.modeOk = true; S.modes.forEach((x, i) => { if (x[2] >= 0) x[2] = autoOn() ? DEFAUTS[i] : 0 }) }
ACT.modeconv = (m) => { S.ob.mode = m || (autoOn() ? 'prop' : 'auto'); appliqueMode(); peindre() }

let scene = 0
/** Joue la scène du mode choisi, en boucle, tant qu'elle est à l'écran. */
async function jouerModes() {
  const z = el.querySelector('.demo'), moi = ++scene; if (!z) return
  const $ = (s) => z.querySelector(s), fil = $('.d-fil'), champ = $('.d-champ'), txt = $('.d-txt'), env = $('.d-env'), doigt = $('.doigt'), leg = el.querySelector('.d-leg')
  const vif = () => moi === scene && z.isConnected
  const dors = (ms) => new Promise((ok, non) => setTimeout(() => vif() ? ok() : non('fin'), ms))
  const DOUX = 'cubic-bezier(.22,.9,.3,1)', RESSORT = 'cubic-bezier(.2,1.3,.4,1)'
  const anime = (n, k, duration, easing = DOUX, o = {}) => n.animate(k, { duration, easing, fill: 'both', ...o })
  const cadre = (n) => { const a = n.getBoundingClientRect(), b = z.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height } }
  const legende = (t) => { leg.innerHTML = typo(`<b>${t}</b>`) }
  // ce qui est déjà là glisse à sa nouvelle place, sans sauter
  const bouger = (f) => { const l = [...fil.children], av = l.map((n) => cadre(n).y); const r = f(); l.forEach((n, i) => { if (!n.isConnected) return; const d = av[i] - cadre(n).y; if (Math.abs(d) > .5) anime(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], 380, DOUX, { fill: 'none' }) }); return r }
  const pose = (html, cote = 'left') => bouger(() => { fil.insertAdjacentHTML('beforeend', html); const n = fil.lastElementChild; anime(n, [{ opacity: 0, transform: 'scale(.8) translateY(14px)' }, { opacity: 1, transform: 'none' }], 380, RESSORT, { fill: 'backwards' }); n.style.transformOrigin = `${cote} bottom`; return n })
  const eux = (t) => pose(`<div class="bulle eux queue">${t}</div>`)
  const moiHtml = (t, tino) => `<div class="bulle moi queue">${tino ? '<b class="par t">Tino</b>' : ''}${t}<span class="d-vu">${ic('check', 14, 2.6)}</span></div>`
  const ecrit = async (cote, ms) => { const n = pose(`<div class="bulle ${cote} queue tape"><i></i><i></i><i></i></div>`, cote === 'moi' ? 'right' : 'left'); await dors(ms); bouger(() => n.remove()) }
  const propose = (t) => pose(`<div class="idees"><p>Tino propose, à votre façon</p><div class="idee"><span class="bulle fantome">${t}</span><span class="part">${pleinAvion(19)}</span></div></div>`, 'right')
  // le doigt
  let px = z.clientWidth * .82, py = z.clientHeight + 40
  const T = (x, y, s = 1) => `translate(${x - 22}px,${y - 22}px) scale(${s})`
  const vers = async (n, ms = 700, dx = 0) => { const c = cadre(n), x = c.x + c.w / 2 + dx, y = c.y + c.h / 2; anime(doigt, [{ transform: T(px, py), opacity: 1 }, { transform: T(x, y), opacity: 1 }], ms, 'cubic-bezier(.45,.05,.2,1)'); px = x; py = y; await dors(ms + 60) }
  const appuie = async (n) => { anime(doigt, [{ transform: T(px, py) }, { transform: T(px, py, .72) }, { transform: T(px, py) }], 300); if (n) anime(n, [{ transform: 'none' }, { transform: 'scale(.86)' }, { transform: 'none' }], 300, DOUX, { fill: 'none' }); await dors(170) }
  const range = () => { anime(doigt, [{ transform: T(px, py), opacity: 1 }, { transform: T(px + 30, z.clientHeight + 50), opacity: 0 }], 450); px += 30; py = z.clientHeight + 50 }
  // un message part de sa place (la proposition ou la barre) jusqu'à sa bulle
  const part = (de, t, retire) => { const a = cadre(de), n = bouger(() => { if (retire) retire.remove(); fil.insertAdjacentHTML('beforeend', moiHtml(t)); return fil.lastElementChild }), b = cadre(n); n.style.transformOrigin = 'right bottom'; anime(n, [{ transform: `translate(${a.x + a.w - b.x - b.w}px,${a.y + a.h - b.y - b.h}px)`, opacity: .6 }, { transform: 'none', opacity: 1 }], 460, RESSORT, { fill: 'none' }); return n }
  const barre = (t) => { txt.textContent = t; champ.classList.toggle('plein', !!t); env.classList.toggle('pret', !!t) }

  try {
    for (;;) {
      fil.innerHTML = ''; barre(''); doigt.getAnimations().forEach((a) => a.cancel()); px = z.clientWidth * .82; py = z.clientHeight + 40
      if (autoOn()) {
        legende('Je réponds seul.'); await dors(500)
        eux('¡Hola! ¿A qué hora puedo llegar?'); await dors(750); await ecrit('moi', 1000); pose(moiHtml('¡Hola! Desde las 14 h 😊', 1), 'right'); await dors(1100)
        legende('En 4 secondes.'); eux('¿Aceptan perros?'); await dors(700); await ecrit('moi', 900); pose(moiHtml('Sí, tu perro es bienvenido 🐶', 1), 'right'); await dors(1100)
        legende('Même à 3 h du matin.'); eux('¡Genial, gracias!'); await dors(2400)
      } else {
        // 1. un tap
        legende('Je propose.'); await dors(500)
        eux('¡Hola! ¿A qué hora puedo llegar?'); await dors(900)
        let p = propose('¡Hola! Desde las 14 h 😊'); await dors(900)
        await vers(p.querySelector('.part'), 750); legende('Un tap. Envoyé.'); await appuie(p.querySelector('.part')); part(p.querySelector('.fantome'), '¡Hola! Desde las 14 h 😊', p); await dors(350); range(); await dors(1300)
        // 2. on glisse dans la barre, on corrige
        eux('¿Aceptan perros?'); await dors(850)
        p = propose('Sí, tu perro es bienvenido.'); await dors(800)
        const f = p.querySelector('.fantome'); await vers(f, 700); legende('Glissez. Modifiez.'); await appuie()
        const c = cadre(f), g = f.cloneNode(true); g.className = 'bulle fantome d-vol'; Object.assign(g.style, { left: c.x + 'px', top: c.y + 'px', width: c.w + 'px' }); z.appendChild(g); f.style.opacity = .22
        anime(g, [{ transform: 'none' }, { transform: 'scale(1.05) rotate(-1.5deg)' }], 200); await dors(220)
        const b = cadre(champ), dx = b.x + b.w / 2 - c.x - c.w / 2, dy = b.y + b.h / 2 - c.y - c.h / 2, E = 'cubic-bezier(.5,.05,.25,1)'
        anime(g, [{ transform: 'scale(1.05) rotate(-1.5deg)' }, { transform: `translate(${dx}px,${dy}px) scale(.96)` }], 850, E); anime(doigt, [{ transform: T(px, py, .8) }, { transform: T(px + dx, py + dy, .8) }], 850, E); px += dx; py += dy
        await dors(560); champ.classList.add('cible'); await dors(320)
        anime(g, [{ opacity: 1 }, { opacity: 0 }], 160, DOUX, { composite: 'replace' }); barre('Sí, tu perro es bienvenido.'); champ.classList.remove('cible'); bouger(() => p.remove()); await dors(200); g.remove(); range(); await dors(450)
        champ.classList.add('frappe'); for (const l of [...' ¿Cómo se llama? 🐶']) { txt.textContent += l; await dors(55) } champ.classList.remove('frappe'); await dors(350)
        await vers(env, 650); await appuie(env); const t = txt.textContent; part(champ, t); barre(''); await dors(300); range(); await dors(350)
        // 3. il apprend
        legende('Chaque correction m’entraîne.'); pose(`<span class="wa-sys d-app">${ic('check', 14, 3)} Style mis à jour</span>`, 'center'); await dors(2800)
      }
      anime(fil, [{ opacity: 1 }, { opacity: 0 }], 300); await dors(320); fil.getAnimations().forEach((a) => a.cancel()); fil.innerHTML = ''
    }
  } catch (e) { if (e !== 'fin') throw e }
}

/* Dans les vraies conversations, le même geste : glisser la proposition dans la barre */
document.addEventListener('pointerdown', (e) => {
  const f = e.target.closest('button.fantome'); if (!f) return
  const x = e.clientX, y = e.clientY, r = f.getBoundingClientRect(), s = el.querySelector('.saisie'), z = el.querySelector('.wa,.ig'), o = z.getBoundingClientRect(); let g
  const bouge2 = (v) => {
    if (!g) { if (Math.hypot(v.clientX - x, v.clientY - y) < 8) return; g = f.cloneNode(true); g.classList.add('d-vol'); g.removeAttribute('data-a'); Object.assign(g.style, { left: r.left - o.left + 'px', top: r.top - o.top + 'px', width: r.width + 'px' }); z.appendChild(g); f.style.opacity = .25 }
    g.style.transform = `translate(${v.clientX - x}px,${v.clientY - y}px) scale(1.03)`; s.classList.toggle('cible', v.clientY > s.getBoundingClientRect().top - 24)
  }
  const fin = (v) => {
    removeEventListener('pointermove', bouge2); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); if (!g) return
    const dans = v.type === 'pointerup' && s.classList.contains('cible'); g.remove(); f.style.opacity = ''; s.classList.remove('cible')
    const mange = (c) => { c.stopPropagation(); c.preventDefault() }; addEventListener('click', mange, { capture: true, once: true }); setTimeout(() => removeEventListener('click', mange, true), 60)
    if (dans) ACT.corrige(f.dataset.a.split(' ')[1])
  }
  addEventListener('pointermove', bouge2); addEventListener('pointerup', fin); addEventListener('pointercancel', fin)
})
