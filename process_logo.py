#!/usr/bin/env python3
from PIL import Image
import os

# Pastikan folders ada
os.makedirs('public/icons', exist_ok=True)

# Buka logo (anggap sudah ada di working directory sebagai logo_original.png)
# Untuk testing, saya akan handle warna
try:
    img = Image.open('logo_original.png').convert('RGBA')
    
    # Konversi warna background orange ke biru tua
    # Orange: RGB(255, 140, 0) - F59E0B, RGB(255, 152, 0) - FF9800
    # Biru tua target: RGB(30, 27, 75) - 1E1B4B atau RGB(25, 25, 112) - 191B70
    
    pixels = img.load()
    width, height = img.size
    
    # Target warna
    target_blue = (30, 27, 75)  # 1E1B4B - biru tua
    
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            
            # Jika pixel adalah orange-ish color
            if r > 200 and g > 100 and g < 180 and b < 50:
                # Ganti dengan biru tua
                pixels[x, y] = (target_blue[0], target_blue[1], target_blue[2], a)
    
    # Simpan versi biru tua
    img.save('public/logo.png')
    print("✓ Saved: public/logo.png")
    
    # Buat PWA icons
    img_192 = img.resize((192, 192), Image.Resampling.LANCZOS)
    img_192.save('public/icons/icon-192.png')
    print("✓ Saved: public/icons/icon-192.png")
    
    img_512 = img.resize((512, 512), Image.Resampling.LANCZOS)
    img_512.save('public/icons/icon-512.png')
    print("✓ Saved: public/icons/icon-512.png")
    
    # Buat favicon - simpan sebagai PNG dulu, bisa convert ke ICO nanti jika perlu
    img_favicon = img.resize((192, 192), Image.Resampling.LANCZOS)
    img_favicon.save('public/logo.ico')
    print("✓ Saved: public/logo.ico")
    
    print("\n✅ Semua logo berhasil dibuat dengan background biru tua!")
    
except FileNotFoundError:
    print("Error: logo_original.png tidak ditemukan di direktori saat ini")
    print("Pastikan logo sudah di-save di direktori project terlebih dahulu")
