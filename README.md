# Jesús & Claudia — 7 Años Juntos · 3 Años de Casados

Landing scrollytelling premium (8 Feb 2019 — nos hicimos novios → 23 Ago 2023 — nos casamos → 23 Ago 2026 celebración). Elegante, mobile-first, ultra interactiva.

**Paleta:** `#FFF8F0` crema · `#C9A86A` dorado · `#8B5A3C` terracota · `#2C2C2C` carbón  
**Fonts:** Playfair Display + Inter + Cormorant Garamond (Google Fonts)  
**Stack:** Vite vanilla JS + Swiper 11 + CSS custom (sin frameworks pesados)

---

## ✨ Nuevas features premium

- **Progress bar superior** (3px dorada que se llena con el scroll)
- **Hero parallax:** fondo hace translateY lento + título fade/scale al scrollear, hearts flotantes CSS, badges dual fecha
- **Contador dual:** principal casados (23 Ago 2023) con odometer bump + badges “7 años juntos / 3 años casados” desde 8 Feb 2019 (días totales en vivo, animación count-up al cargar)
- **Sección #camino — “Caminando con el scroll”:** sticky scrollytelling 300vh sin video pesado. Un `<div>` sticky 100svh con 2 `<img>` en cross-fade que avanzan según `scrollProgress`. Usa 28 fotos mezcladas cronológicamente de `manifest.json`. Incluye año flotante, título/texto por capítulo (2018→2026), barra progreso interna, dots y contador 1/28 + corazones parallax. Todo con `requestAnimationFrame` throttled.
- **Carruseles por año:** cada año en `#timelineRoot` ahora es un **Swiper** horizontal (loop false, drag/swipe, flechas, paginación). Responsive `1.2 mobile / 3 desktop`, autoplay 4.2s pausado en hover. Cada slide caption “Año · fecha bonita” y click abre lightbox existente. Botón “Ver todas (12)” expande a grilla si quieren ver todo.
- **Badges especiales timeline:** 2019 con `💍 8 Feb 2019 — Nos hicimos novios` y 2023 con `👰🤵 23 Ago 2023 — ¡Nos casamos!`
- **Efectos bonitos:** reveal con stagger por hijos, hover dorado en fotos (outline + zoom), floating hearts en hero y camino, nav con links a #camino/#historia, smooth scroll preservado.

## Estructura

```
index.html          → landing (hero, contador dual, camino sticky, carta, timeline swiper, favoritos, footer)
src/style.css       → estilos premium + camino + swiper overrides + progress bar + hearts + parallax
src/main.js         → contador dual, camino sequence, swiper init, parallax, reveal, lightbox, música
public/images/      → fotos optimizadas (WebP 1200 + thumbs 400) + manifest.json (107 imágenes)
scripts/prepare-images.mjs → optimiza fotos con sharp
vite.config.js      → base: './' (compatible GitHub Pages)
```

- **Hero** fullscreen con `public/images/hero.webp` (óptimo) + badges ambas fechas + CTAs
- **Contador** días/horas/mins/segs desde `2023-08-23` (vivo cada segundo) + badge juntos desde `2019-02-08`
- **Camino** sticky 300vh — scrollear = caminar la historia (28 fotos)
- **Carta** actualizada mencionando ambas fechas, firmada Jesús, editable en `#carta`
- **Timeline** 2018–2026 generado desde `manifest.json` — ahora Swiper por año + grid expandible
- **Favoritos** mosaico con `manifest.favorites` (8 fotos BODA)
- **Lightbox** vanilla: click abre (desde swiper o grilla), flechas / swipe, ESC, backdrop
- **Música** botón sin autoplay — poné `public/audio/cancion.mp3` y sonará al activar

---

## Requisitos

- Node 18+ / 20+ / 24
- Fotos origen en `D:\G35u599\fotos\Years\...` (solo para regenerar)

---

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
```

## Preparar / regenerar fotos

Toma hasta 12 por año (2018–2026), 2023 asegura 8 de `BODA/fotografo`, redimensiona a 1200 WebP + thumbs 400.

```bash
npm run prepare:images
# o directo:
node scripts/prepare-images.mjs
```

- Ignora imágenes corruptas (skip)
- Genera `public/images/manifest.json` consumido por `main.js`
- `sharp` ya instalado como devDependency

Para agregar más fotos: reemplazá o poné tu favorita como `public/images/hero.webp` (o editá `manifest.json`).

Agregar música opcional:

```bash
mkdir -p public/audio
# copiá tu mp3 como public/audio/cancion.mp3
```

## Build producción

```bash
npm run build      # genera dist/
npm run preview    # previsualiza dist/
```

`vite.config.js` usa `base: './'` para que funcione en GitHub Pages / Vercel con rutas relativas.

- `dist/` listo para deploy estático
- Swiper bundleado por Vite (97kB JS total gzip 30kB, CSS 36kB)
- No copias 5.4GB — solo WebPs optimizados (~107 imágenes), lazy loading con thumbs + full solo en lightbox
- Camino precarga solo 4 imágenes iniciales + 2 ahead → performante

---

## Deploy

### Vercel (recomendado)

1. Push a GitHub
2. Importar repo en vercel.com → Framework: **Vite** (auto-detecta)
3. Build command: `npm run build` · Output: `dist`
4. Deploy — cada push redeploya

### GitHub Pages

```bash
npm run build
npx gh-pages -d dist
```

### Cualquier hosting estático

Subí el contenido de `dist/` a Netlify, Cloudflare Pages, S3, etc.

---

## Edición rápida

- **Fechas:** `src/main.js` → `NOVIOS_DATE` (2019-02-08) y `WEDDING_DATE` (2023-08-23)
- **Frases por año:** `YEAR_PHRASES` en `main.js`
- **Capítulos camino:** `CAMINO_CHAPTERS` en `main.js`
- **Carta:** `index.html` → sección `#carta .letter__body`
- **Colores/tipografía:** `:root` en `src/style.css`

---

Hecho con ♥ — Jesús & Claudia · 8 Feb 2019 — 23 Ago 2023 — ∞ · 23·08·2026
