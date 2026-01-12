import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDir = path.join(__dirname, 'public');
const iconsDir = path.join(publicDir, 'icons');

// Ensure directories exist
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir);
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir);

// Convert SVG to PNG dengan berbagai ukuran
async function generateIcons() {
  try {
    const svgPath = path.join(publicDir, 'logo.svg');
    
    if (!fs.existsSync(svgPath)) {
      console.error('❌ logo.svg tidak ditemukan di public/');
      process.exit(1);
    }

    console.log('Generating icons from SVG...');

    // Generate 192x192
    await sharp(svgPath)
      .resize(192, 192, { fit: 'contain', background: { r: 30, g: 27, b: 75, alpha: 0 } })
      .png()
      .toFile(path.join(iconsDir, 'icon-192.png'));
    console.log('✓ Generated: public/icons/icon-192.png');

    // Generate 512x512
    await sharp(svgPath)
      .resize(512, 512, { fit: 'contain', background: { r: 30, g: 27, b: 75, alpha: 0 } })
      .png()
      .toFile(path.join(iconsDir, 'icon-512.png'));
    console.log('✓ Generated: public/icons/icon-512.png');

    // Generate favicon 32x32
    await sharp(svgPath)
      .resize(32, 32, { fit: 'contain', background: { r: 30, g: 27, b: 75, alpha: 0 } })
      .png()
      .toFile(path.join(publicDir, 'favicon.ico'));
    console.log('✓ Generated: public/favicon.ico');

    console.log('\n✅ Semua icon files berhasil dibuat!');
    console.log('\nIcon Details:');
    console.log('  - Background: Biru Tua (#1E1B4B)');
    console.log('  - Icon: Leaf Shape Putih');
    console.log('  - Format: PNG (PNG juga support sebagai ICO)');

  } catch (error) {
    console.error('❌ Error generating icons:', error);
    process.exit(1);
  }
}

generateIcons();
