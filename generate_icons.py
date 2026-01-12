from PIL import Image, ImageDraw
import os
from io import BytesIO
import base64

# Buat direktori jika belum ada
os.makedirs('public/icons', exist_ok=True)

def convert_logo_colors(image_path, old_color_range, new_color):
    """
    Convert colors dalam image dari old_color_range ke new_color
    old_color_range: tuple (r_min, r_max, g_min, g_max, b_min, b_max)
    new_color: tuple (r, g, b)
    """
    img = Image.open(image_path).convert('RGBA')
    pixels = img.load()
    width, height = img.size
    
    r_min, r_max, g_min, g_max, b_min, b_max = old_color_range
    new_r, new_g, new_b = new_color
    
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            
            # Cek jika pixel dalam range warna orange
            if (r_min <= r <= r_max and 
                g_min <= g <= g_max and 
                b_min <= b <= b_max):
                # Ganti dengan biru tua, pertahankan alpha
                pixels[x, y] = (new_r, new_g, new_b, a)
    
    return img

# Buat versi biru tua dari logo orange
# Range orange: R(200-255), G(100-180), B(0-50)
# Target warna biru tua: RGB(30, 27, 75) = #1E1B4B

try:
    # Jika file sudah ada dari paste/save sebelumnya
    if os.path.exists('logo_temp.png'):
        print("Processing logo_temp.png...")
        img = convert_logo_colors(
            'logo_temp.png',
            old_color_range=(200, 255, 100, 180, 0, 50),  # Range orange
            new_color=(30, 27, 75)  # Biru tua
        )
    else:
        # Buat logo placeholder dengan warna biru tua jika file belum ada
        print("Logo file belum ditemukan. Membuat logo placeholder...")
        img = Image.new('RGBA', (512, 512), (30, 27, 75, 255))
        
        # Draw leaf icon di tengah dengan warna putih
        draw = ImageDraw.Draw(img)
        
        # Gambar leaf circle
        margin = 80
        bbox = [margin, margin, 512-margin, 512-margin]
        draw.ellipse(bbox, outline=(255, 255, 255, 255), width=15)
        
        # Gambar leaf shape (simplified)
        leaf_points = [
            (256, 150),  # top
            (300, 200),  # right
            (280, 320),  # bottom right
            (256, 300),  # center bottom
            (232, 320),  # bottom left
            (212, 200),  # left
        ]
        draw.polygon(leaf_points, fill=(255, 255, 255, 255))
        
        print("✓ Logo placeholder dibuat dengan background biru tua")
    
    # Simpan versi original
    img.save('public/logo.png')
    print("✓ Saved: public/logo.png (512x512)")
    
    # Buat PWA icons
    img_192 = img.resize((192, 192), Image.Resampling.LANCZOS)
    img_192.save('public/icons/icon-192.png')
    print("✓ Saved: public/icons/icon-192.png (192x192)")
    
    img_512 = img.resize((512, 512), Image.Resampling.LANCZOS)
    img_512.save('public/icons/icon-512.png')
    print("✓ Saved: public/icons/icon-512.png (512x512)")
    
    # Buat favicon
    img_favicon = img.resize((192, 192), Image.Resampling.LANCZOS)
    img_favicon.save('public/favicon.ico')
    print("✓ Saved: public/favicon.ico (192x192)")
    
    print("\n✅ Semua files berhasil dibuat!")
    print("\nFile yang tersimpan:")
    print("  - public/logo.png")
    print("  - public/icons/icon-192.png")
    print("  - public/icons/icon-512.png")
    print("  - public/favicon.ico")
    print("\nWarna background: Biru Tua (#1E1B4B)")
    
    # Cleanup temp file
    if os.path.exists('logo_temp.png'):
        os.remove('logo_temp.png')

except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
