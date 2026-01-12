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

async function processLogoAndGenerateIcons() {
  try {
    const logoInput = path.join(__dirname, 'logo_original.png');
    
    if (!fs.existsSync(logoInput)) {
      console.error('❌ logo_original.png tidak ditemukan');
      console.log('Pastikan file sudah di-save sebagai logo_original.png');
      process.exit(1);
    }

    console.log('Processing logo dan changing background color...');
    console.log('Warna lama: Orange (#FF9800)');
    console.log('Warna baru: Biru Tua (#1E1B4B)');
    console.log('');

    // Read the original image
    const image = sharp(logoInput);
    const metadata = await image.metadata();
    
    console.log(`Image dimensions: ${metadata.width}x${metadata.height}`);

    // Process image: change orange background to dark blue
    const processedImage = await image
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { data, info } = processedImage;
    const { width, height, channels } = info;

    // Color replacement: Orange (#FF9800 or similar) to Dark Blue (#1E1B4B)
    // Target orange range: R(200-255), G(100-180), B(0-50)
    // Target blue: R(30), G(27), B(75)
    
    for (let i = 0; i < data.length; i += channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Check if pixel is in orange range
      if (r >= 200 && g >= 100 && g <= 180 && b <= 50) {
        // Replace with dark blue
        data[i] = 30;      // R
        data[i + 1] = 27;  // G
        data[i + 2] = 75;  // B
        // Keep alpha channel as is (data[i + 3])
      }
    }

    // Convert back to PNG
    const processedBuffer = await sharp(data, {
      raw: { width, height, channels }
    })
      .png()
      .toBuffer();

    // Save main logo
    fs.writeFileSync(path.join(publicDir, 'logo.png'), processedBuffer);
    console.log('✓ Saved: public/logo.png');

    // Generate 192x192
    await sharp(processedBuffer)
      .resize(192, 192, { fit: 'contain', background: { r: 30, g: 27, b: 75, alpha: 1 } })
      .png()
      .toFile(path.join(iconsDir, 'icon-192.png'));
    console.log('✓ Generated: public/icons/icon-192.png (192x192)');

    // Generate 512x512
    await sharp(processedBuffer)
      .resize(512, 512, { fit: 'contain', background: { r: 30, g: 27, b: 75, alpha: 1 } })
      .png()
      .toFile(path.join(iconsDir, 'icon-512.png'));
    console.log('✓ Generated: public/icons/icon-512.png (512x512)');

    // Generate favicon 32x32
    await sharp(processedBuffer)
      .resize(32, 32, { fit: 'contain', background: { r: 30, g: 27, b: 75, alpha: 1 } })
      .png()
      .toFile(path.join(publicDir, 'favicon.ico'));
    console.log('✓ Generated: public/favicon.ico (32x32)');

    console.log('\n✅ Semua icon files berhasil dibuat!');
    console.log('\nIcon Details:');
    console.log('  - Background: Biru Tua (#1E1B4B)');
    console.log('  - Icon: Leaf Shape Putih');
    console.log('  - Format: PNG');
    console.log('\nFiles yang tersimpan:');
    console.log('  - public/logo.png');
    console.log('  - public/icons/icon-192.png');
    console.log('  - public/icons/icon-512.png');
    console.log('  - public/favicon.ico');

  } catch (error) {
    console.error('❌ Error processing logo:', error.message);
    process.exit(1);
  }
}

processLogoAndGenerateIcons();
