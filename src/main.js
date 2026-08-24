import './style.css'
import Swiper from 'swiper'
import { Navigation, Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

// siempre arrancar arriba — evita que el navegador restaure scroll a mitad
try{ if ('scrollRestoration' in history) history.scrollRestoration = 'manual' }catch{}
if (typeof window !== 'undefined'){
  window.addEventListener('load', () => {
    window.scrollTo(0, 0)
    // doble pasada por si el browser insiste con hash o animaciones
    setTimeout(() => window.scrollTo(0, 0), 80)
  }, { once: true })
  // si hay hash en la URL (ej #historia), igual volvemos arriba salvo click intencional del usuario
  window.addEventListener('DOMContentLoaded', () => window.scrollTo(0, 0), { once: true })
}
import { animate, createTimeline, stagger, createScope, onScroll } from 'animejs'
import { animate as motionAnimate, scroll, inView } from 'motion'

// ─────────────────────────────────────────
// Jesús & Claudia — 7 Años Juntos · 3 Casados
// main.js: contador dual, TELÓN cinematográfico único, swiper por año, parallax, reveal, lightbox, música
// ─────────────────────────────────────────

const NOVIOS_DATE = new Date('2019-02-08T00:00:00')
const WEDDING_DATE = new Date('2023-08-23T00:00:00')

const YEAR_PHRASES = {
  '2018': 'Donde todo comenzó — miradas que ya decían futuro',
  '2019': 'El año de nuestro sí — 8 Feb “seamos nosotros”',
  '2020': 'Amor a prueba de distancia — más fuertes que nunca',
  '2021': 'Creciendo lado a lado — sueños que toman forma',
  '2022': 'El año de la promesa — el “¿querés casarte conmigo?”',
  '2023': '¡Nos casamos! — 23 Ago, el día más feliz',
  '2024': 'Primer año de casados — aprendiendo a ser hogar',
  '2025': 'Amor que madura — cómplices de cada día',
  '2026': 'Tres años casados, siete juntos — y siempre más',
}

const YEAR_BADGES = {
  '2019': { text: '💍 8 Feb 2019 — Nos hicimos novios', cls: 'year-block__badge-special--novios' },
  '2023': { text: '👰🤵 23 Ago 2023 — ¡Nos casamos!', cls: '' },
}

// ——— Manifest loading ———
let manifest = null
let allImagesFlat = [] // for lightbox index

async function loadManifest() {
  try {
    const res = await fetch('./images/manifest.json')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    manifest = await res.json()
  } catch (err) {
    console.error('No se pudo cargar manifest.json', err)
  }
}

// ——— Hero bg ———
function setupHero() {
  const bg = document.getElementById('heroBg')
  if (!bg) return
  const heroUrl = manifest?.hero ? `./${manifest.hero}` : './images/hero.webp'
  const img = new Image()
  img.src = heroUrl
  img.onload = () => {
    bg.style.backgroundImage = `radial-gradient(ellipse at 50% 20%, rgba(0,0,0,0.18), transparent 60%), url('${heroUrl}')`
    bg.style.backgroundSize = 'cover'
    bg.style.backgroundPosition = 'center 38%'
    document.getElementById('hero')?.classList.add('hero--loaded')
  }
  img.onerror = () => {
    bg.style.backgroundImage = `radial-gradient(ellipse at 50% 20%, rgba(0,0,0,0.18), transparent 60%), url('${heroUrl}')`
  }
}

// ——— anime.js: Hero cinético stagger + dots grid ———
function splitHeroChars() {
  const lines = document.querySelectorAll('.hero__title-line')
  lines.forEach(line => {
    if (line.dataset.split === '1') return
    const text = line.textContent
    line.textContent = ''
    line.dataset.split = '1'
    // overflow hidden wrapper already via CSS, now inject chars
    for (const ch of text) {
      const span = document.createElement('span')
      span.className = 'char'
      span.textContent = ch === ' ' ? '\u00A0' : ch
      span.style.transform = 'translateY(100%)'
      span.style.opacity = '0'
      line.appendChild(span)
    }
  })
  const amp = document.querySelector('.hero__ampersand')
  if (amp && amp.dataset.split !== '1') {
    const t = amp.textContent.trim() || '&'
    amp.textContent = ''
    amp.dataset.split = '1'
    const s = document.createElement('span')
    s.className = 'char'
    s.textContent = t
    s.style.transform = 'translateY(100%)'
    s.style.opacity = '0'
    amp.appendChild(s)
  }
}

function buildHeroDots() {
  const wrap = document.getElementById('heroDots')
  if (!wrap || wrap.dataset.built === '1') return
  const isMobile = window.innerWidth <= 768
  const n = isMobile ? 81 : 169
  wrap.dataset.built = '1'
  wrap.innerHTML = ''
  for (let i = 0; i < n; i++) {
    const d = document.createElement('span')
    d.className = 'hero__dot'
    wrap.appendChild(d)
  }
}

function setupAnimeHero() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return
  try {
    splitHeroChars()
    buildHeroDots()
    const scope = createScope({
      mediaQueries: { isMobile: '(max-width: 768px)', isDesktop: '(min-width: 769px)' }
    })
    scope.add(self => {
      const isMobile = self.matches.isMobile
      // dots grid — stagger from center, muy sutil, loop idas y vueltas suaves
      const dots = document.querySelectorAll('.hero__dot')
      if (dots.length) {
        const grid = isMobile ? [9, 9] : [13, 13]
        animate(dots, {
          opacity: [0, 0.55],
          scale: [0.6, 1],
          delay: stagger(14, { grid, from: 'center' }),
          duration: 900,
          ease: 'outExpo',
        })
        // loop sutil after entrada — pulso cada 3.2s
        let pulse
        const startPulse = () => {
          pulse = animate(dots, {
            scale: [{ to: 1.18, duration: 420, ease: 'outExpo' }, { to: 1, duration: 700, ease: 'inOutExpo' }],
            opacity: [{ to: 0.85, duration: 360 }, { to: 0.55, duration: 700 }],
            delay: stagger(10, { grid, from: 'center' }),
            duration: 1400,
            loop: true,
            alternate: true,
          })
        }
        setTimeout(startPulse, 1300)
      }

      // title chars stagger — efecto animejs.com
      const chars = document.querySelectorAll('.hero__title .char')
      const eyebrow = document.querySelector('.hero__eyebrow')
      const subtitle = document.querySelector('.hero__subtitle')
      const divider = document.querySelector('.hero__divider')
      const dateEl = document.querySelector('.hero__date')
      const badges = document.querySelectorAll('.hero__badge')
      const actions = document.querySelectorAll('.hero__actions .btn')
      const scrollHint = document.querySelector('.hero__scroll')

      const tl = createTimeline({ defaults: { ease: 'outExpo' } })
      // asegurar estado inicial sin FOUC — chars ya en 0 opacity via anime from values, pero seteamos
      if (chars.length) {
        tl.add(chars, {
          y: ['100%', '0%'],
          opacity: [0, 1],
          duration: isMobile ? 650 : 820,
          delay: stagger(isMobile ? 26 : 38, { from: 'center' }),
          ease: 'outExpo',
        })
      }
      if (eyebrow) tl.add(eyebrow, { y: [14, 0], opacity: [0, 1], duration: 700, ease: 'outExpo' }, '-=640')
      if (subtitle) tl.add(subtitle, { y: [12, 0], opacity: [0, 1], duration: 600 }, '-=520')
      if (divider) tl.add(divider, { scaleX: [0.6, 1], opacity: [0, 1], duration: 600 }, '-=520')
      if (dateEl) tl.add(dateEl, { y: [10, 0], opacity: [0, 1], duration: 600 }, '-=460')
      if (badges.length) tl.add(badges, { y: [12, 0], opacity: [0, 1], scale: [0.96, 1], duration: 560, delay: stagger(isMobile ? 50 : 80, { from: 'first' }) }, '-=420')
      if (actions.length) tl.add(actions, { y: [10, 0], opacity: [0, 1], scale: [0.96, 1], duration: 520, delay: stagger(90), ease: 'outElastic(1, .6)' }, '-=300')
      if (scrollHint) tl.add(scrollHint, { opacity: [0, 1], y: [8, 0], duration: 500 }, '-=280')
    })
  } catch (e) {
    console.warn('[anime] hero stagger failed', e)
  }
}

// ——— anime.js: intro telón con timeline ———
function setupAnimeTelonIntro() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return
  const eyebrow = document.querySelector('.telon__eyebrow')
  const title = document.querySelector('.telon__title')
  const lede = document.querySelector('.telon__lede')
  const hint = document.querySelector('.telon__hint')
  const hintLine = document.querySelector('.telon__hint-line')
  if (!eyebrow || !title || !lede) return
  const trigger = document.querySelector('.telon__intro')
  if (!trigger) return
  let played = false
  const play = () => {
    if (played) return
    played = true
    try {
      const tl = createTimeline({ defaults: { ease: 'inOutExpo', duration: 780 } })
      // composição blend para que no pise otras anims
      tl.add(eyebrow, { y: [16, 0], opacity: [0, 1], duration: 620, ease: 'outExpo' })
      tl.add(title, { y: [22, 0], opacity: [0, 1], duration: 840, ease: 'outExpo', composition: 'blend' }, '-=480')
      tl.add(lede, { y: [14, 0], opacity: [0, 1], duration: 700 }, '-=520')
      if (hint) tl.add(hint, { opacity: [0, 1], y: [10, 0], duration: 500 }, '-=420')
      if (hintLine) tl.add(hintLine, { scaleY: [0, 1], opacity: [0, 1], duration: 680, ease: 'inOutExpo' }, '-=500')
    } catch (e) { console.warn('[anime] telon intro failed', e) }
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const ent of entries) if (ent.isIntersecting) { play(); io.disconnect(); break }
    }, { threshold: 0.22 })
    io.observe(trigger)
    // fallback si ya está visible
    const r = trigger.getBoundingClientRect()
    if (r.top < window.innerHeight * 0.88) setTimeout(play, 220)
  } else {
    play()
  }
}

// ——— anime.js: stagger para year blocks y favoritos ———
function setupAnimeTimeline() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return
  try {
    const scope = createScope({ mediaQueries: { isMobile: '(max-width: 768px)' } })
    scope.add(self => {
      const isMobile = self.matches.isMobile
      const yearBlocks = document.querySelectorAll('.year-block')
      if (!yearBlocks.length) return
      const io = new IntersectionObserver((entries) => {
        for (const ent of entries) {
          if (!ent.isIntersecting) continue
          const block = ent.target
          if (block.dataset.animeDone === '1') { io.unobserve(block); continue }
          block.dataset.animeDone = '1'
          const photos = block.querySelectorAll('.photo')
          if (!photos.length) { io.unobserve(block); continue }
          // grid estimation: 3 cols desktop, 2 mobile
          const cols = isMobile ? (window.innerWidth <= 480 ? 1 : 2) : 3
          const rows = Math.ceil(photos.length / cols)
          // horizontal track usa translateX, no ocultar — se ven siempre, solo animar sutil si entran
          const isHistoriaPin = document.getElementById('historiaSticky') !== null
          if (!isHistoriaPin) photos.forEach(p => { p.style.opacity = '0' })
          animate(photos, {
            scale: [0.98, 1],
            opacity: [isHistoriaPin ? 1 : 0, 1],
            y: [isHistoriaPin ? 6 : 16, 0],
            duration: isMobile ? 500 : 640,
            delay: isHistoriaPin ? stagger(isMobile ? 30 : 45, { grid: [cols, rows], from: 'center' }) : stagger(isMobile ? 40 : 60, { grid: [cols, rows], from: 'center' }),
            ease: 'outExpo',
          })
          // head también con leve entradita si no estaba visible
          const head = block.querySelector('.year-block__head')
          if (head && !head.classList.contains('visible')) {
            animate(head, { y: [10, 0], opacity: [0, 1], duration: 520, ease: 'outExpo' })
          }
          io.unobserve(block)
        }
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
      yearBlocks.forEach(b => io.observe(b))

      // favoritos mosaico — brutal stagger grid from center como animejs demo
      const favGrid = document.getElementById('favoritesGrid')
      if (favGrid) {
        const favIO = new IntersectionObserver((entries) => {
          for (const ent of entries) if (ent.isIntersecting) {
            const photos = favGrid.querySelectorAll('.photo')
            if (!photos.length || favGrid.dataset.animeDone === '1') { favIO.disconnect(); break }
            favGrid.dataset.animeDone = '1'
            photos.forEach(p => p.style.opacity = '0')
            const cols = window.innerWidth <= 520 ? 1 : window.innerWidth <= 860 ? 2 : 4
            const rows = Math.ceil(photos.length / cols)
            // grid stagger brutal — 4x2 from center
            animate(photos, {
              scale: [0.88, 1],
              opacity: [0, 1],
              y: [22, 0],
              rotate: [-1, 0],
              duration: 760,
              delay: stagger(isMobile ? 70 : 90, { grid: [cols, rows], from: 'center' }),
              ease: 'outExpo',
            })
            favIO.disconnect()
            break
          }
        }, { threshold: 0.16 })
        favIO.observe(favGrid)
        // mutation para cuando se renderiza tarde
        const mo = new MutationObserver(() => {
          if (favGrid.querySelectorAll('.photo').length) { /* will be caught on next intersect */ }
        })
        mo.observe(favGrid, { childList: true })
      }

      // animar año toggle grid expand con stagger cuando se abre
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.year-block__toggle')
        if (!btn) return
        const year = btn.dataset.year
        const grid = document.getElementById(`grid-${year}`)
        if (!grid || grid.classList.contains('is-hidden')) return
        // recién abierto → stagger
        requestAnimationFrame(() => {
          const photos = grid.querySelectorAll('.photo')
          photos.forEach(p => p.style.opacity = '0')
          const cols = window.innerWidth <= 480 ? 1 : window.innerWidth <= 860 ? 2 : 3
          const rows = Math.ceil(photos.length / cols)
          animate(photos, {
            scale: [0.94, 1], opacity: [0, 1], y: [14, 0],
            duration: 560, delay: stagger(36, { grid: [cols, rows], from: 'center' }), ease: 'outExpo'
          })
        })
      })
    })
  } catch (e) { console.warn('[anime] timeline stagger failed', e) }
}

// ——— Contador dual con odometer/bump ———
function setupCounter() {
  const els = {
    days: document.getElementById('days'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
  }
  const juntosYearsEl = document.getElementById('juntosYears')
  const casadosYearsEl = document.getElementById('casadosYears')
  const juntosDaysEl = document.getElementById('juntosDays')
  const juntosTotalDaysEl = document.getElementById('juntosTotalDays')
  if (!els.days) return

  function yearsBetween(from, to) {
    let years = to.getFullYear() - from.getFullYear()
    const m = to.getMonth() - from.getMonth()
    if (m < 0 || (m === 0 && to.getDate() < from.getDate())) years--
    return years
  }

  let prevSeconds = -1
  let hasAnimatedIn = false
  let liveStarted = false

  function getTargets(){
    const now = new Date()
    let diff = now - WEDDING_DATE
    if (diff < 0) diff = 0
    const sec = Math.floor(diff / 1000)
    return {
      days: Math.floor(sec / 86400),
      hours: Math.floor((sec % 86400) / 3600),
      minutes: Math.floor((sec % 3600) / 60),
      seconds: sec % 60,
      juntosTotalDays: Math.floor((now - NOVIOS_DATE)/86400000),
      juntosYears: yearsBetween(NOVIOS_DATE, now),
      casadosYears: yearsBetween(WEDDING_DATE, now),
    }
  }

  function tickLive() {
    const now = new Date()
    let diff = now - WEDDING_DATE
    if (diff < 0) diff = 0
    const sec = Math.floor(diff / 1000)
    const days = Math.floor(sec / 86400)
    const hours = Math.floor((sec % 86400) / 3600)
    const minutes = Math.floor((sec % 3600) / 60)
    const seconds = sec % 60
    els.days.textContent = String(days)
    els.hours.textContent = String(hours).padStart(2, '0')
    els.minutes.textContent = String(minutes).padStart(2, '0')
    els.seconds.textContent = String(seconds).padStart(2, '0')
    if (prevSeconds !== seconds) {
      els.seconds.classList.remove('bump')
      void els.seconds.offsetWidth
      els.seconds.classList.add('bump')
      setTimeout(() => els.seconds.classList.remove('bump'), 260)
    }
    prevSeconds = seconds
    const juntosDiff = now - NOVIOS_DATE
    const juntosTotalDays = Math.floor(juntosDiff / 86400000)
    const juntosYears = yearsBetween(NOVIOS_DATE, now)
    const casadosYears = yearsBetween(WEDDING_DATE, now)
    if (juntosYearsEl) juntosYearsEl.textContent = String(juntosYears)
    if (casadosYearsEl) casadosYearsEl.textContent = String(casadosYears)
    if (juntosDaysEl) juntosDaysEl.textContent = `${juntosTotalDays.toLocaleString('es-AR')} días desde el 8 Feb 2019`
    if (juntosTotalDaysEl) juntosTotalDaysEl.textContent = `${juntosTotalDays.toLocaleString('es-AR')} días`
  }

  function runScrollCountIn(){
    if (hasAnimatedIn) return
    hasAnimatedIn = true
    const t = getTargets()
    // stagger — los 4 círculos que marcaste (1096/20/45/54) suben de 0 al valor real al hacer scroll
    animateCount(els.days, t.days, 1100)
    setTimeout(() => animateCount(els.hours, t.hours, 900), 140)
    setTimeout(() => animateCount(els.minutes, t.minutes, 900), 280)
    setTimeout(() => animateCount(els.seconds, t.seconds, 900), 420)
    // badges superiores también con conteo
    if (juntosYearsEl) animateCount(juntosYearsEl, t.juntosYears, 800)
    if (casadosYearsEl) animateCount(casadosYearsEl, t.casadosYears, 800)
    // los textos de días conjuntos se actualizan al mismo tiempo (sin romper el string)
    if (juntosDaysEl) juntosDaysEl.textContent = `${t.juntosTotalDays.toLocaleString('es-AR')} días desde el 8 Feb 2019`
    if (juntosTotalDaysEl) juntosTotalDaysEl.textContent = `${t.juntosTotalDays.toLocaleString('es-AR')} días`
    // tras la entrada, arranca el vivo por segundos
    setTimeout(() => {
      if (!liveStarted){ liveStarted = true; prevSeconds = t.seconds; }
    }, 1300)
  }
  // mantener vivo solo tras la animación de entrada
  function tick(){ if (liveStarted) tickLive() }
  // estado inicial en 0 hasta que scrollea
  els.days.textContent = '0'
  els.hours.textContent = '00'
  els.minutes.textContent = '00'
  els.seconds.textContent = '00'

  function animateCount(el, target, duration) {
    if (!el) return
    const t0 = performance.now()
    function frame(nowT) {
      const p = Math.min(1, (nowT - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      const val = Math.floor(eased * target)
      if (el.id === 'hours' || el.id === 'minutes' || el.id === 'seconds') {
        el.textContent = String(val).padStart(2, '0')
      } else {
        el.textContent = String(val)
      }
      if (p < 1) requestAnimationFrame(frame)
      else {
        if (el.id === 'hours' || el.id === 'minutes' || el.id === 'seconds') el.textContent = String(target).padStart(2, '0')
        else el.textContent = String(target)
      }
    }
    requestAnimationFrame(frame)
  }

  // scroll-trigger: cuenta de 0 al valor cuando #contador entra en viewport
  const counterSection = document.getElementById('contador')
  if (counterSection && 'IntersectionObserver' in window){
    // si está en reduced-motion, cuenta directo sin esperar
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced){ runScrollCountIn(); setInterval(tick, 1000) }
    else {
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting){ runScrollCountIn(); io.disconnect(); break }
      }, { threshold: 0.28, rootMargin: '0px 0px -60px 0px' })
      io.observe(counterSection)
      // fallback si ya está visible al cargar
      const rect = counterSection.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.92) setTimeout(runScrollCountIn, 380)
      setInterval(tick, 1000)
    }
  } else {
    runScrollCountIn(); setInterval(tick, 1000)
  }
}

// ——— Progress bar superior + Hero parallax (motion scroll-linked) ———
function setupScrollEffects() {
  const progressBar = document.getElementById('scrollProgressBar')
  const heroBg = document.getElementById('heroBg')
  const heroContent = document.getElementById('heroContent')
  const nav = document.getElementById('nav')

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const isMobile = () => window.innerWidth <= 768

  // — Progress bar: motion scroll-linked (GPU-accelerated) —
  if (progressBar && !prefersReduced) {
    scroll(
      motionAnimate(progressBar, { width: ['0%', '100%'] }, { ease: 'linear' }),
      { target: document.documentElement }
    )
  } else if (progressBar) {
    // fallback for reduced motion
    const updateProgress = () => {
      const y = window.scrollY
      const docH = document.documentElement.scrollHeight - window.innerHeight
      progressBar.style.width = docH > 0 ? `${(y / docH) * 100}%` : '0%'
    }
    window.addEventListener('scroll', updateProgress, { passive: true })
    updateProgress()
  }

  // — Hero parallax: motion scroll-linked —
  if (!prefersReduced && !isMobile() && heroBg) {
    const heroH = window.innerHeight * 0.85
    scroll(
      motionAnimate(
        heroBg,
        { transform: ['translateY(0px) scale(1)', 'translateY(35vh) scale(1.04)'] },
        { ease: 'linear' }
      ),
      { target: document.getElementById('hero'), offset: ['start start', 'end start'] }
    )
    if (heroContent) {
      scroll(
        motionAnimate(
          heroContent,
          { opacity: [1, 0], transform: ['translateY(0px) scale(1)', 'translateY(18vh) scale(0.94)'] },
          { ease: 'linear' }
        ),
        { target: document.getElementById('hero'), offset: ['start start', 'end start'] }
      )
    }
  }

  // — Nav hide/show on scroll (still rAF for precision) —
  if (nav) {
    let lastY = window.scrollY
    let ticking = false
    const onNavScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        if (y > 320 && y > lastY + 8) nav.classList.add('nav--hidden')
        else if (y < lastY - 8 || y < 320) nav.classList.remove('nav--hidden')
        lastY = y
        ticking = false
      })
    }
    window.addEventListener('scroll', onNavScroll, { passive: true })
  }
}

// ——— Helpers ———
function prettyName(file) {
  const n = file.replace(/\.webp$/i, '')
  if (/^\d{4}_\d{2}_\d{2}/.test(n)) {
    const parts = n.split('_')
    const y = parts[0], m = parts[1], d = parts[2]
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
    const mi = Math.max(0, Math.min(11, parseInt(m,10)-1))
    return `${d} ${months[mi]} ${y}`
  }
  if (/^IMG/i.test(n) || /^P101/i.test(n) || /^_/i.test(n)) {
    return n.replace(/[_-]/g, ' ').slice(0, 22)
  }
  return n.replace(/[_-]/g, ' ').slice(0, 20)
}

function photoEl(item, index, yearLabel) {
  const btn = document.createElement('button')
  btn.className = 'photo'
  btn.type = 'button'
  btn.setAttribute('aria-label', `Ampliar foto ${yearLabel}`)
  btn.dataset.index = String(index)
  btn.innerHTML = `
    <img loading="lazy" src="./${item.thumb}" alt="Recuerdo ${yearLabel}" width="400" height="300" />
    <span class="photo__zoom" aria-hidden="true">⤢</span>
    <span class="swiper-slide__cap">${yearLabel} · ${prettyName(item.file)}</span>
  `
  return btn
}

// flat list for TELÓN — TODAS las fotos cronológicas (107)
function buildTelonSequence() {
  if (!manifest) return []
  const years = Object.keys(YEAR_PHRASES).sort()
  const flat = []
  for (const y of years) {
    const items = manifest[y] || []
    for (const it of items) flat.push({ ...it, year: y })
  }
  return flat.map(f => ({ src: `./${f.src}`, thumb: `./${f.thumb}`, year: f.year, file: f.file }))
}

// ——— TELÓN CINEMATOGRÁFICO UNIFICADO — CERRADO → ABRE → 107 fotos → CIERRA ———
function setupTelon() {
  const wrap = document.getElementById('telonWrap')
  const frame = document.getElementById('telonFrame')
  const center = document.getElementById('telonCenter')
  const centerNext = document.getElementById('telonCenterNext')
  const halfLeft = document.getElementById('telonLeft')
  const halfRight = document.getElementById('telonRight')
  const timeEl = document.getElementById('telonTime')
  const progressFill = document.getElementById('telonProgressFill')
  const yearEl = document.getElementById('telonYear')
  const counterEl = document.getElementById('telonCounter')
  const cap1 = document.getElementById('telonCap1')
  const cap2 = document.getElementById('telonCap2')
  const cap3 = document.getElementById('telonCap3')
  if (!wrap || !frame || !center || !halfLeft || !halfRight) return

  const seq = buildTelonSequence()
  if (seq.length === 0) {
    wrap.style.display = 'none'
    return
  }

  const totalSeconds = 28
  const gapMax = 52 // vw — abre COMPLETO fuera de pantalla (50vw + margen)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // verificación onScroll anime.js v4 — disponible, pero mantenemos rAF existente (más preciso para 107 fotos)
  try {
    if (typeof onScroll === 'function' && !reduced) {
      const _probe = onScroll({ target: wrap, enter: 'bottom top', leave: 'top top', sync: false })
      _probe?.revert?.()
    }
  } catch {}

  function lerp(a,b,t){ return a + (b-a)*t }
  function clamp01(v){ return Math.min(1, Math.max(0, v)) }
  function easedLerp(a,b,t, easeFn){
    const e = easeFn ? easeFn(clamp01(t)) : clamp01(t)
    return a + (b-a)*e
  }
  // inOutExpo manual — misma curva que anime eases.inOutExpo para gap/scale premium
  function easeInOutExpo(t){
    if (t === 0) return 0
    if (t === 1) return 1
    return t < 0.5 ? Math.pow(2, 20*t - 10) / 2 : (2 - Math.pow(2, -20*t + 10)) / 2
  }
  function easeOutExpo(t){ return t === 1 ? 1 : 1 - Math.pow(2, -10*t) }
  function windowOpacity(p, inStart, inEnd, outStart, outEnd){
    if (p < inStart || p > outEnd) return 0
    if (p < inEnd) return clamp01((p - inStart) / (inEnd - inStart))
    if (p < outStart) return 1
    return clamp01(1 - (p - outStart) / (outEnd - outStart))
  }
  function isMobileViewport(){ return window.innerWidth <= 768 }
  function gapForProgress(p){
    const isMobile = isMobileViewport()
    if (isMobile){
      // mobile: peek 1vw en p=0, abre MUY rápido 0→0.06 (72vh) para que se vea la foto al toque
      if (p <= 0) return 1
      if (p < 0.02) return lerp(1, 10, p / 0.02)
      if (p < 0.06) return easedLerp(10, gapMax, (p - 0.02) / 0.04, easeInOutExpo)
      if (p < 0.78) return gapMax
      if (p < 1) return easedLerp(gapMax, 0, (p - 0.78) / 0.22, easeInOutExpo)
      return 0
    }
    if (p < 0.12) return easedLerp(0, gapMax, p / 0.12, easeInOutExpo)
    if (p < 0.78) return gapMax
    if (p < 1) return easedLerp(gapMax, 0, (p - 0.78) / 0.22, easeInOutExpo)
    return 0
  }
  function scaleForProgress(p){
    const isMobile = isMobileViewport()
    const openT = isMobile ? 0.06 : 0.12
    if (p < openT) return easedLerp(1.16, 1.02, p / openT, easeInOutExpo)
    if (p > 0.78) return easedLerp(1.02, 1.08, (p - 0.78) / 0.22, easeOutExpo)
    return 1.02
  }
  // anime-driven caption helper — anima a opacity target en 400ms en vez de set directo
  function animeCap(el, targetOpacity){
    if (!el) return
    const cur = parseFloat(el.dataset.animeOpacity || el.style.opacity || '0')
    if (Math.abs(cur - targetOpacity) < 0.015) return
    el.dataset.animeOpacity = String(targetOpacity)
    try {
      // motion for smoother caption transitions
      motionAnimate(el, { opacity: targetOpacity }, { duration: 0.4, ease: 'ease-out' })
    } catch {
      el.style.opacity = String(targetOpacity)
    }
  }

  // preload first 4 + prefetch helper + fallback placeholder visible
  center.style.backgroundColor = '#1d1a14'
  seq.slice(0, 4).forEach(s => { const im = new Image(); im.src = s.src })
  function prefetch(idx){
    for (let k = 1; k <= 2; k++){
      const nxt = seq[idx + k]
      if (nxt) { const im = new Image(); im.src = nxt.src }
    }
  }

  let currentIdx = -1

  function setPhoto(idx){
    if (idx === currentIdx) return
    currentIdx = idx
    const item = seq[idx]
    if (!item) return
    const url = item.src
    // update all layers: center (main) + halves (cortinas con misma foto) + centerNext for cross-fade subtle
    // For performance, instant background swap; keep centerNext as buffer only if needed for fade, but instant is fine for 107 sequence
    center.style.backgroundImage = `url('${url}')`
    // centerNext kept synced for potential fade, but hidden
    if (centerNext) centerNext.style.backgroundImage = `url('${url}')`
    // halves son CORTINAS sólidas — no llevan la foto, así no se triplica la imagen
    // halfLeft/halfRight son telón sólido que se corre, solo el centro muestra la foto
    if (yearEl) yearEl.textContent = item.year
    if (counterEl) counterEl.textContent = `${idx + 1} / ${seq.length}`
    prefetch(idx)
  }

  // initial
  setPhoto(0)

  let ticking = false
  function viewportH(){
    return window.visualViewport?.height || document.documentElement.clientHeight || window.innerHeight
  }
  function update(){
    ticking = false
    const rect = wrap.getBoundingClientRect()
    const vh = viewportH()
    const total = wrap.offsetHeight - vh
    let p = total > 0 ? -rect.top / total : 0
    p = clamp01(p)

    if (!reduced){
      const gap = gapForProgress(p)
      const scale = scaleForProgress(p)
      halfLeft.style.transform = `translateX(-${gap}vw)`
      halfRight.style.transform = `translateX(${gap}vw)`
      frame.style.transform = `scale(${scale})`
      // captions vía anime.js — animación suave 420ms en vez de set directo
      animeCap(cap1, windowOpacity(p, 0.04, 0.09, 0.14, 0.19))
      animeCap(cap2, windowOpacity(p, 0.10, 0.15, 0.20, 0.25))
      animeCap(cap3, windowOpacity(p, 0.18, 0.24, 0.30, 0.38))
      if (centerNext) centerNext.style.opacity = '0'
    } else {
      if (cap1) cap1.style.opacity = windowOpacity(p, 0.04, 0.09, 0.14, 0.19) > 0.5 ? '1' : '0'
      if (cap2) cap2.style.opacity = windowOpacity(p, 0.10, 0.15, 0.20, 0.25) > 0.5 ? '1' : '0'
      if (cap3) cap3.style.opacity = windowOpacity(p, 0.18, 0.24, 0.30, 0.38) > 0.5 ? '1' : '0'
    }

    // photo index mapping: desktop 0.12→0.78, mobile 0.06→0.78 para que abra rápido y no haya zona muerta
    const openT = isMobileViewport() ? 0.06 : 0.12
    const span = 0.78 - openT
    let idx
    if (p <= openT) idx = 0
    else if (p >= 0.78) idx = seq.length - 1
    else {
      const t = (p - openT) / span
      idx = Math.min(seq.length - 1, Math.max(0, Math.floor(t * (seq.length - 1) + 0.0001)))
    }
    setPhoto(idx)

    const cur = Math.round(p * totalSeconds)
    const fmt = n => (n < 10 ? '0' + n : String(n))
    if (timeEl) timeEl.textContent = `00:${fmt(cur)} / 00:${fmt(totalSeconds)}`
    if (progressFill) progressFill.style.width = (p * 100) + '%'
    if (yearEl) {
      // subtle pulse when year changes (handled via setPhoto, but also ensure visible)
      yearEl.style.opacity = p > 0.02 && p < 0.98 ? '1' : '0.7'
    }
  }

  function onScroll(){
    if (!ticking){
      ticking = true
      requestAnimationFrame(update)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  window.addEventListener('orientationchange', onScroll, { passive: true })
  window.addEventListener('load', onScroll, { passive: true })
  // iOS Safari barra URL cambia altura → visualViewport dispara resize
  if (window.visualViewport){
    window.visualViewport.addEventListener('resize', onScroll, { passive: true })
    window.visualViewport.addEventListener('scroll', onScroll, { passive: true })
  }
  // asegurar que update se llame en load/resize/orientationchange
  window.addEventListener('load', update, { once: true })
  window.addEventListener('resize', update, { passive: true })
  update()
  // doble pasada por si las fuentes/imágenes cambian el layout
  setTimeout(update, 200)
  setTimeout(update, 800)
}

// ——— Historia HORIZONTAL — pin vertical → scrub horizontal (motion scroll-linked) ———
function setupHistoriaHorizontal() {
  const historia = document.getElementById('historia')
  const track = document.getElementById('timelineRoot')
  const viewport = document.getElementById('historiaViewport')
  const progress = document.getElementById('historiaProgress')
  const dotsWrap = document.getElementById('historiaDots')
  if (!historia || !track) return

  const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  function buildDots() {
    if (!dotsWrap) return
    dotsWrap.innerHTML = ''
    const yrs = Object.keys(YEAR_PHRASES).sort()
    yrs.forEach((y, i) => {
      const s = document.createElement('span')
      s.dataset.year = y
      if (i === 0) s.classList.add('is-active')
      s.setAttribute('aria-hidden', 'true')
      dotsWrap.appendChild(s)
    })
  }
  buildDots()

  function maxScroll() {
    const sw = track.scrollWidth
    const vw = viewport ? viewport.clientWidth : window.innerWidth
    return Math.max(0, sw - vw)
  }

  function updateActiveDot(p) {
    if (!dotsWrap) return
    const n = dotsWrap.children.length
    if (n > 0) {
      const idx = Math.min(n - 1, Math.max(0, Math.round(p * (n - 1))))
      Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('is-active', i === idx))
    }
  }

  // — motion scroll-linked: translateX scrub —
  if (!mediaReduced.matches) {
    const max = maxScroll()
    if (max > 0) {
      scroll(
        motionAnimate(
          track,
          { transform: [`translateX(0px)`, `translateX(-${max}px)`] },
          { ease: 'linear' }
        ),
        {
          target: historia,
          offset: ['start start', 'end end'],
          onScroll: ({ y }) => {
            if (progress) progress.style.width = `${y.current * 100}%`
            updateActiveDot(y.current)
          }
        }
      )
    }
  } else {
    // reduced motion fallback
    const update = () => {
      const rect = historia.getBoundingClientRect()
      const total = historia.offsetHeight - window.innerHeight
      let p = total > 0 ? -rect.top / total : 0
      p = Math.min(1, Math.max(0, p))
      const max = maxScroll()
      track.style.transform = `translateX(-${p * max}px)`
      if (progress) progress.style.width = `${p * 100}%`
      updateActiveDot(p)
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', () => requestAnimationFrame(update), { passive: true })
    requestAnimationFrame(() => setTimeout(update, 80))
    setTimeout(update, 400)
  }

  // exponer para que renderTimeline/initSwipers disparen recálculo cuando el scrollWidth cambie
  historia._historiaUpdate = () => {
    // motion handles recalculation automatically
  }
  historia._historiaBuildDots = buildDots

  // primer cálculo diferido
  setTimeout(() => {}, 400)
}

function refreshHistoriaHorizontal() {
  const h = document.getElementById('historia')
  if (h && typeof h._historiaUpdate === 'function') {
    // esperar al layout de Swiper
    requestAnimationFrame(() => setTimeout(() => h._historiaUpdate(), 60))
  }
}

// ——— Timeline con Swiper por año ———
function renderTimeline() {
  const root = document.getElementById('timelineRoot')
  if (!root) return
  root.innerHTML = ''
  allImagesFlat = []

  const years = Object.keys(YEAR_PHRASES).sort()

  if (!manifest) {
    root.innerHTML = `<p class="timeline__loading">No se encontraron fotos. Verificá que ejecutaste <code>node scripts/prepare-images.mjs</code>.</p>`
    return
  }

  let globalIndex = 0

  for (const year of years) {
    const items = manifest[year] || []
    const phrase = YEAR_PHRASES[year]
    const badge = YEAR_BADGES[year]

    const block = document.createElement('article')
    block.className = 'year-block reveal' + (badge ? ' year-block--featured' : '')
    block.id = `year-${year}`

    const head = document.createElement('div')
    head.className = 'year-block__head'
    head.innerHTML = `
      <div class="year-block__title">${year} ${badge ? `<span class="year-block__badge-special ${badge.cls}">${badge.text}</span>` : `<span>${year === '2026' ? 'HOY' : year === '2018' ? 'El inicio' : 'Recuerdos'}</span>`}</div>
      <p class="year-block__phrase">“${phrase}”</p>
    `
    block.appendChild(head)

    if (items.length === 0) {
      const empty = document.createElement('p')
      empty.style.cssText = 'text-align:center;color:#8A8A8A;padding:22px;font-size:0.9rem'
      empty.textContent = 'Pronto agregaremos fotos de este año.'
      block.appendChild(empty)
      root.appendChild(block)
      continue
    }

    const yearFlatIndices = []
    for (const item of items) {
      const flatIdx = globalIndex++
      allImagesFlat.push({ ...item, year, phrase, fullSrc: `./${item.src}` })
      yearFlatIndices.push(flatIdx)
    }

    const wrap = document.createElement('div')
    wrap.className = 'year-block__swiper-wrap'

    const swiperEl = document.createElement('div')
    swiperEl.className = 'swiper year-swiper'
    swiperEl.dataset.year = year

    const wrapper = document.createElement('div')
    wrapper.className = 'swiper-wrapper'

    items.forEach((item, i) => {
      const flatIdx = yearFlatIndices[i]
      const slide = document.createElement('div')
      slide.className = 'swiper-slide'
      const btn = photoEl(item, flatIdx, year)
      btn.dataset.full = `./${item.src}`
      btn.dataset.year = year
      btn.classList.add('photo--stack')
      // Add 2 stacked layers behind for baraja effect
      const layer1 = document.createElement('div')
      layer1.className = 'photo__stack-layer photo__stack-layer--1'
      layer1.innerHTML = `<img src="./${item.thumb}" alt="" width="400" height="300" />`
      const layer2 = document.createElement('div')
      layer2.className = 'photo__stack-layer photo__stack-layer--2'
      layer2.innerHTML = `<img src="./${item.thumb}" alt="" width="400" height="300" />`
      btn.appendChild(layer1)
      btn.appendChild(layer2)
      slide.appendChild(btn)
      wrapper.appendChild(slide)
    })

    const pagination = document.createElement('div')
    pagination.className = 'swiper-pagination'
    const prev = document.createElement('div')
    prev.className = 'swiper-button-prev'
    prev.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 18 L9 12 L15 6"/></svg>'
    const next = document.createElement('div')
    next.className = 'swiper-button-next'
    next.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 18 L15 12 L9 6"/></svg>'

    swiperEl.appendChild(wrapper)
    swiperEl.appendChild(pagination)
    swiperEl.appendChild(prev)
    swiperEl.appendChild(next)
    wrap.appendChild(swiperEl)

    const grid = document.createElement('div')
    grid.className = 'year-block__grid is-hidden'
    grid.id = `grid-${year}`
    items.forEach((item, i) => {
      const flatIdx = yearFlatIndices[i]
      const el = photoEl(item, flatIdx, year)
      el.dataset.full = `./${item.src}`
      el.dataset.year = year
      grid.appendChild(el)
    })
    wrap.appendChild(grid)

    const toggle = document.createElement('button')
    toggle.className = 'year-block__toggle'
    toggle.type = 'button'
    toggle.dataset.year = year
    toggle.textContent = `Ver todas (${items.length})`
    toggle.setAttribute('aria-expanded', 'false')
    toggle.setAttribute('aria-controls', `grid-${year}`)
    wrap.appendChild(toggle)

    block.appendChild(wrap)
    root.appendChild(block)
  }
}

function initSwipers() {
  const swipers = document.querySelectorAll('.year-swiper')
  swipers.forEach((el) => {
    const swiper = new Swiper(el, {
      modules: [Navigation, Pagination, Autoplay],
      loop: false,
      slidesPerView: 1.15,
      spaceBetween: 10,
      centeredSlides: false,
      grabCursor: true,
      watchOverflow: true,
      pagination: {
        el: el.querySelector('.swiper-pagination'),
        clickable: true,
      },
      navigation: {
        nextEl: el.querySelector('.swiper-button-next'),
        prevEl: el.querySelector('.swiper-button-prev'),
      },
      autoplay: {
        delay: 4200,
        disableOnInteraction: true,
        pauseOnMouseEnter: true,
      },
      breakpoints: {
        380: { slidesPerView: 1.25, spaceBetween: 12 },
        480: { slidesPerView: 1.4, spaceBetween: 12 },
        640: { slidesPerView: 2.2, spaceBetween: 14 },
        860: { slidesPerView: 2.6, spaceBetween: 14 },
        1080: { slidesPerView: 3, spaceBetween: 16 },
      },
    })
    el.addEventListener('mouseenter', () => swiper.autoplay.stop())
    el.addEventListener('mouseleave', () => swiper.autoplay.start())
  })

  document.querySelectorAll('.year-block__toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const year = btn.dataset.year
      const grid = document.getElementById(`grid-${year}`)
      const swiperEl = document.querySelector(`.year-swiper[data-year="${year}"]`)
      if (!grid || !swiperEl) return
      const isHidden = grid.classList.contains('is-hidden')
      if (isHidden) {
        grid.classList.remove('is-hidden')
        swiperEl.style.display = 'none'
        btn.textContent = 'Ver carrusel'
        btn.setAttribute('aria-expanded', 'true')
        grid.querySelectorAll('.photo').forEach((p, i) => {
          p.style.opacity = '0'
          p.style.transform = 'translateY(10px)'
          setTimeout(() => {
            p.style.transition = 'opacity .5s var(--ease), transform .5s var(--ease)'
            p.style.opacity = '1'
            p.style.transform = 'none'
          }, i * 40)
        })
      } else {
        grid.classList.add('is-hidden')
        swiperEl.style.display = ''
        btn.textContent = `Ver todas (${grid.children.length})`
        btn.setAttribute('aria-expanded', 'false')
        const sw = swiperEl.swiper
        if (sw) sw.update()
      }
      // el grid expandido cambia altura interna; re-medir por si afecta sticky (no ancho pero por seguridad)
      refreshHistoriaHorizontal()
    })
  })
}

function renderFavorites() {
  const grid = document.getElementById('favoritesGrid')
  if (!grid || !manifest) return
  const favs = manifest.favorites || manifest['2023']?.slice(0, 8) || []
  grid.innerHTML = ''
  favs.forEach((item) => {
    let idx = allImagesFlat.findIndex((x) => x.src === item.src)
    if (idx === -1) {
      idx = allImagesFlat.length
      allImagesFlat.push({ ...item, year: '2023', phrase: YEAR_PHRASES['2023'], fullSrc: `./${item.src}` })
    }
    const el = photoEl(item, idx, 'Boda')
    el.dataset.full = `./${item.src}`
    const cap = el.querySelector('.swiper-slide__cap')
    if (cap) cap.textContent = `Boda · ${prettyName(item.file)}`
    grid.appendChild(el)
  })
}

// ——— To-top (aparece al scrollear, motion animation) ———
function setupToTop(){
  const btn = document.getElementById('toTop')
  if (!btn) return
  let visible = false
  function sync(){
    const y = window.scrollY
    const should = y > 420
    if (should !== visible){
      visible = should
      btn.classList.toggle('is-visible', visible)
    }
  }
  window.addEventListener('scroll', sync, { passive: true })
  window.addEventListener('resize', sync, { passive: true })
  sync()
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

// ——— Reveal on scroll (motion inView) + stagger ———
function setupReveal() {
  const els = document.querySelectorAll('.reveal')
  if (!('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('visible'))
    return
  }

  els.forEach((el) => {
    inView(el, () => {
      motionAnimate(
        el,
        { opacity: [0, 1], y: [24, 0] },
        { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
      )
      el.classList.add('visible')
    }, { amount: 0.14 })
  })

  const mo = new MutationObserver(() => {
    document.querySelectorAll('.reveal:not(.visible)').forEach((el) => {
      inView(el, () => {
        motionAnimate(
          el,
          { opacity: [0, 1], y: [24, 0] },
          { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
        )
        el.classList.add('visible')
      }, { amount: 0.14 })
    })
  })
  mo.observe(document.body, { childList: true, subtree: true })
}

// ——— Lightbox (motion transitions) ———
let lbIndex = 0
function setupLightbox() {
  const lb = document.getElementById('lightbox')
  const lbImg = document.getElementById('lbImg')
  const lbCaption = document.getElementById('lbCaption')
  const btnClose = document.getElementById('lbClose')
  const btnPrev = document.getElementById('lbPrev')
  const btnNext = document.getElementById('lbNext')
  const backdrop = document.getElementById('lbBackdrop')
  if (!lb || !lbImg) return

  function update() {
    const item = allImagesFlat[lbIndex]
    if (!item) return
    lbImg.src = item.fullSrc
    lbImg.alt = `Foto ${item.year} — ${item.phrase}`
    lbCaption.textContent = `${item.year} · ${item.phrase} · ${prettyName(item.file || '')}`
  }

  function open(idx) {
    lbIndex = idx
    update()
    lb.classList.add('is-open')
    lb.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'
    // motion: smooth entrance
    motionAnimate(lb, { opacity: [0, 1] }, { duration: 0.25, ease: 'ease-out' })
    motionAnimate(lbImg, { scale: [0.92, 1], opacity: [0, 1] }, { duration: 0.35, ease: [0.16, 1, 0.3, 1] })
    btnClose.focus()
  }
  function close() {
    // motion: smooth exit
    motionAnimate(lb, { opacity: [1, 0] }, { duration: 0.2, ease: 'ease-in' })
    motionAnimate(lbImg, { scale: [1, 0.95], opacity: [1, 0] }, { duration: 0.2, ease: 'ease-in' }).then(() => {
      lb.classList.remove('is-open')
      lb.setAttribute('aria-hidden', 'true')
      document.body.style.overflow = ''
    })
  }
  function prev() {
    lbIndex = (lbIndex - 1 + allImagesFlat.length) % allImagesFlat.length
    motionAnimate(lbImg, { x: [20, 0], opacity: [0, 1] }, { duration: 0.25, ease: [0.16, 1, 0.3, 1] })
    update()
  }
  function next() {
    lbIndex = (lbIndex + 1) % allImagesFlat.length
    motionAnimate(lbImg, { x: [-20, 0], opacity: [0, 1] }, { duration: 0.25, ease: [0.16, 1, 0.3, 1] })
    update()
  }

  document.addEventListener('click', (e) => {
    const photo = e.target.closest('.photo')
    if (photo && photo.dataset.index != null) {
      const idx = parseInt(photo.dataset.index, 10)
      if (!Number.isNaN(idx)) open(idx)
    }
  })

  btnClose.addEventListener('click', close)
  backdrop.addEventListener('click', close)
  btnPrev.addEventListener('click', prev)
  btnNext.addEventListener('click', next)

  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return
    if (e.key === 'Escape') close()
    if (e.key === 'ArrowLeft') prev()
    if (e.key === 'ArrowRight') next()
  })

  let sx = 0
  lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX }, { passive: true })
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx
    if (Math.abs(dx) > 50) {
      if (dx > 0) prev()
      else next()
    }
  }, { passive: true })
}

// ——— Música — autoplay al entrar (con fallback si el navegador lo bloquea) ———
function setupMusic() {
  const btn = document.getElementById('musicBtn')
  const audio = document.getElementById('bgAudio')
  const toast = document.getElementById('toast')
  if (!btn || !audio) return
  audio.loop = true
  audio.volume = 0.72
  audio.preload = 'auto'
  let playing = false
  let autoplayAttempted = false
  function showToast(msg) {
    if (!toast) return
    toast.textContent = msg
    toast.classList.add('is-visible')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(() => toast.classList.remove('is-visible'), 2600)
  }
  function setPlayingUI(on){
    playing = on
    btn.classList.toggle('is-playing', on)
    const t = btn.querySelector('.music-text')
    if (t) t.textContent = on ? 'Pausar' : 'Música'
  }
  async function tryLoadAudio() {
    const candidates = ['./audio/cancion.mp3', './audio/musica.mp3', './audio/love.mp3']
    for (const url of candidates) {
      try {
        const r = await fetch(url, { method: 'HEAD' })
        if (r.ok) return url
      } catch {}
    }
    return null
  }
  async function attemptAutoplay(){
    if (autoplayAttempted) return false
    autoplayAttempted = true
    const url = await tryLoadAudio()
    if (!url) return false
    if (audio.src !== new URL(url, location.href).href) audio.src = url
    try{
      await audio.play()
      setPlayingUI(true)
      showToast('♪ Por siempre — Harold & Elena')
      return true
    }catch{
      return false
    }
  }
  // intenta autoplay inmediato
  attemptAutoplay()
  // reintenta en CUALQUIER interacción del usuario
  const onAnyGesture = () => {
    if (playing) return
    attemptAutoplay().then(ok => { if (ok) cleanup() })
  }
  const cleanup = () => {
    window.removeEventListener('click', onAnyGesture)
    window.removeEventListener('touchstart', onAnyGesture)
    window.removeEventListener('keydown', onAnyGesture)
    window.removeEventListener('scroll', onAnyGesture)
    window.removeEventListener('mousemove', onAnyGesture)
  }
  window.addEventListener('click', onAnyGesture, { once: true, passive: true })
  window.addEventListener('touchstart', onAnyGesture, { once: true, passive: true })
  window.addEventListener('keydown', onAnyGesture, { once: true, passive: true })
  window.addEventListener('scroll', onAnyGesture, { once: true, passive: true })
  window.addEventListener('mousemove', onAnyGesture, { once: true, passive: true })
  setTimeout(() => { if (!playing) showToast('♫ Tocá cualquier parte para que suene "Por siempre"') }, 1500)
  btn.addEventListener('click', async () => {
    if (!playing) {
      const url = await tryLoadAudio()
      if (url) {
        if (audio.src !== new URL(url, location.href).href) audio.src = url
        try {
          await audio.play()
          setPlayingUI(true)
          showToast('♪ Por siempre — Harold & Elena')
        } catch {
          showToast('Tocá de nuevo para permitir el audio ♫')
        }
      } else {
        setPlayingUI(!playing)
        showToast(playing ? '♪ Por siempre — Harold & Elena' : 'Música pausada')
      }
    } else {
      audio.pause()
      setPlayingUI(false)
      showToast('Música pausada')
    }
  })
}

// ——— Init ———
async function init() {
  setupCounter()
  setupScrollEffects()
  setupLightbox()
  setupMusic()
  // anime hero — corre inmediato sin esperar manifest, feeling premium desde el primer frame
  setupAnimeHero()
  setupAnimeTelonIntro()
  await loadManifest()
  setupHero()
  renderTimeline()
  renderFavorites()
  setupTelon()
  initSwipers()
  setupReveal()
  setupToTop()
  // timeline staggers después de render, usa IntersectionObserver + anime
  setupAnimeTimeline()
  // historia HORIZONTAL — DESPUÉS de renderTimeline + initSwipers para tener el scrollWidth correcto
  setupHistoriaHorizontal()
  refreshHistoriaHorizontal()
  // re-medición tras imágenes/lazy y Swiper layout
  setTimeout(refreshHistoriaHorizontal, 600)
  setTimeout(refreshHistoriaHorizontal, 1500)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => refreshHistoriaHorizontal())
  }
  setTimeout(() => document.getElementById('hero')?.classList.add('hero--loaded'), 800)
}

init()
