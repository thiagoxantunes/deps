const sharp = require('sharp')
const path = require('path')

// Pasta res/ do projeto Android (TWA). Uso: node gen-android-icons.js <caminho-da-pasta-res>
const BASE = process.argv[2] || path.join(require('os').homedir(), 'Desktop', 'twa-despachante', 'app', 'src', 'main', 'res')

const androidSizes = [
  { name: 'mdpi',    size: 48  },
  { name: 'hdpi',    size: 72  },
  { name: 'xhdpi',   size: 96  },
  { name: 'xxhdpi',  size: 144 },
  { name: 'xxxhdpi', size: 192 },
]

async function generateIcon(size, outputPath) {
  const radius = Math.round(size * 0.18)
  const center = size / 2
  const svg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#f97316"/>
    <circle cx="${center}" cy="${center}" r="${Math.round(size * 0.33)}" fill="rgba(255,255,255,0.12)"/>
    <text x="${center}" y="${center}" font-family="Arial, sans-serif" font-size="${Math.round(size * 0.38)}" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="central">TA</text>
  </svg>`
  await sharp(Buffer.from(svg)).png().toFile(outputPath)
}

async function run() {
  for (const { name, size } of androidSizes) {
    const out = path.join(BASE, `mipmap-${name}`, 'ic_launcher.png')
    await generateIcon(size, out)
    console.log(`OK: mipmap-${name} (${size}x${size})`)
  }
  console.log('Todos os icones Android gerados!')
}

run().catch(console.error)
