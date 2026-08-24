#!/usr/bin/env node
/**
 * prepare-images.mjs — Optimiza fotos de aniversario
 * - Por cada año 2018-2026 toma hasta 12 fotos representativas
 * - Para 2023 asegura al menos 8 de BODA/fotografo
 * - Redimensiona a 1200px / thumbnails 400px, WebP q80
 * - Genera public/images/manifest.json
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SRC_ROOT = String.raw`D:\G35u599\fotos\Years`
const OUT_ROOT = path.resolve('public/images')
const THUMB_ROOT = path.join(OUT_ROOT, 'thumbs')
const MANIFEST_PATH = path.join(OUT_ROOT, 'manifest.json')

const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
const MAX_PER_YEAR = 12
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.JPG', '.JPEG', '.PNG'])

// helpers
function isImage(file) {
  return IMAGE_EXTS.has(path.extname(file))
}

function listImagesRecursive(dir, depth = 0, maxDepth = 6) {
  if (!fs.existsSync(dir)) return []
  let out = []
  let entries
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch { return [] }
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (depth < maxDepth) out.push(...listImagesRecursive(full, depth + 1, maxDepth))
    } else if (e.isFile() && isImage(e.name)) {
      out.push(full)
    }
  }
  return out
}

async function processImage(srcPath, destPath, thumbPath) {
  try {
    await fs.promises.mkdir(path.dirname(destPath), { recursive: true })
    await fs.promises.mkdir(path.dirname(thumbPath), { recursive: true })

    // main 1200w webp
    await sharp(srcPath, { failOnError: false })
      .rotate() // auto-orient by EXIF
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(destPath)

    // thumb 400w webp
    await sharp(srcPath, { failOnError: false })
      .rotate()
      .resize({ width: 400, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(thumbPath)

    return true
  } catch (err) {
    console.warn(`  ⚠ skip ${path.basename(srcPath)}: ${err.message}`)
    // cleanup partial files
    try { if (fs.existsSync(destPath)) fs.unlinkSync(destPath) } catch {}
    try { if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath) } catch {}
    return false
  }
}

async function main() {
  console.log('📸 Preparando imágenes de aniversario...\n')
  console.log(`Origen: ${SRC_ROOT}`)
  console.log(`Destino: ${OUT_ROOT}\n`)

  // clean previous output (keep folder but remove old)
  if (fs.existsSync(OUT_ROOT)) {
    // keep manifest logic will overwrite, just ensure thumbs also
  }

  const manifest = {}
  let totalProcessed = 0

  for (const year of YEARS) {
    console.log(`\n── ${year} ─────────────────────`)
    const yearDir = path.join(SRC_ROOT, String(year))
    if (!fs.existsSync(yearDir)) {
      console.warn(`  carpeta no encontrada: ${yearDir}`)
      manifest[String(year)] = []
      continue
    }

    let candidates = []

    if (year === 2023) {
      // 2023 special: at least 8 from BODA/fotografo
      const fotografoDir = path.join(yearDir, 'BODA', 'fotografo')
      const fotografoFiles = listImagesRecursive(fotografoDir)
        .sort((a, b) => a.localeCompare(b))
      console.log(`  fotografo: ${fotografoFiles.length} fotos encontradas`)
      const fotografoPick = fotografoFiles.slice(0, 8)
      // if less than 8, take all
      candidates.push(...fotografoPick)

      // rest from other 2023 folders (excluding fotografo to avoid dup, but allow phones as filler)
      const all2023 = listImagesRecursive(yearDir).sort((a, b) => a.localeCompare(b))
      const fotografoSet = new Set(fotografoPick.map(p => p.toLowerCase()))
      const rest = all2023.filter(p => !fotografoSet.has(p.toLowerCase()) && !p.toLowerCase().includes('\\fotografo\\'))
      // prefer non-phone first, then phones
      const restNonPhone = rest.filter(p => !p.toLowerCase().includes('\\phones\\'))
      const restPhones = rest.filter(p => p.toLowerCase().includes('\\phones\\'))
      const orderedRest = [...restNonPhone, ...restPhones]
      const needed = MAX_PER_YEAR - candidates.length
      candidates.push(...orderedRest.slice(0, needed))

      // if still not enough (rare), fill with remaining fotografo
      if (candidates.length < MAX_PER_YEAR && fotografoFiles.length > 8) {
        const remainingFoto = fotografoFiles.slice(8)
        candidates.push(...remainingFoto.slice(0, MAX_PER_YEAR - candidates.length))
      }
    } else {
      const all = listImagesRecursive(yearDir).sort((a, b) => a.localeCompare(b))
      candidates = all.slice(0, MAX_PER_YEAR)
      console.log(`  encontradas: ${all.length}, seleccionadas: ${candidates.length}`)
    }

    if (candidates.length === 0) {
      console.warn(`  sin fotos para ${year}`)
      manifest[String(year)] = []
      continue
    }

    console.log(`  seleccionadas: ${candidates.length} -> procesando...`)
    const entries = []
    for (const src of candidates) {
      const base = path.parse(src).name.replace(/[^a-zA-Z0-9_-]/g, '_')
      // ensure unique filename per year
      let fileName = `${base}.webp`
      let dest = path.join(OUT_ROOT, String(year), fileName)
      let thumb = path.join(THUMB_ROOT, String(year), fileName)
      // handle duplicate basenames
      let idx = 1
      while (fs.existsSync(dest) && idx < 10) {
        fileName = `${base}_${idx}.webp`
        dest = path.join(OUT_ROOT, String(year), fileName)
        thumb = path.join(THUMB_ROOT, String(year), fileName)
        idx++
      }

      const ok = await processImage(src, dest, thumb)
      if (ok) {
        // paths for manifest are relative to public/ (Vite serves public at /)
        const relSrc = `images/${year}/${fileName}`
        const relThumb = `images/thumbs/${year}/${fileName}`
        entries.push({ src: relSrc, thumb: relThumb, file: fileName })
        totalProcessed++
        process.stdout.write(`  ✓ ${fileName}\n`)
      }
    }

    manifest[String(year)] = entries
    console.log(`  → ${entries.length} optimizadas para ${year}`)
  }

  // ensure hero.webp exists: copy first 2023 image as hero
  try {
    const year2023 = manifest['2023']
    if (year2023 && year2023.length > 0) {
      const first = year2023[0]
      const srcHero = path.join(OUT_ROOT, first.src.replace('images/', ''))
      const destHero = path.join(OUT_ROOT, 'hero.webp')
      const destHeroThumb = path.join(THUMB_ROOT, 'hero.webp')
      if (fs.existsSync(srcHero)) {
        fs.copyFileSync(srcHero, destHero)
        // also create thumb copy for quick loading
        const thumbSrc = path.join(THUMB_ROOT, first.thumb.replace('images/thumbs/', ''))
        if (fs.existsSync(thumbSrc)) fs.copyFileSync(thumbSrc, destHeroThumb)
        console.log(`\n🦸 hero.webp creado desde ${first.src}`)
        manifest['hero'] = 'images/hero.webp'
        manifest['heroThumb'] = 'images/thumbs/hero.webp'
      }
    }
  } catch (e) {
    console.warn('no se pudo crear hero:', e.message)
  }

  // favorites: mezcla de BODA extras for mosaico (take all 2023 boda as favorites)
  const favs = manifest['2023'] ? manifest['2023'].slice(0, 8).map(e => e) : []
  manifest['favorites'] = favs

  await fs.promises.mkdir(path.dirname(MANIFEST_PATH), { recursive: true })
  await fs.promises.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8')
  console.log(`\n✅ Manifest generado: ${MANIFEST_PATH}`)
  console.log(`   Total imágenes procesadas: ${totalProcessed}`)
  console.log(`   Años: ${Object.keys(manifest).filter(k=>/^\d{4}$/.test(k)).join(', ')}`)
}

main().catch(err => {
  console.error('Error fatal:', err)
  process.exit(1)
})
