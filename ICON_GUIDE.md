# Icon & Logo Setup Guide

## 📁 Struktur Folder yang Sudah Disiapkan

```
restoshift-scheduler/
├── public/
│   ├── favicon.ico              ← Browser tab icon
│   ├── logo.svg                 ← Main logo (vector)
│   ├── logo.png                 ← Logo fallback
│   └── icons/
│       ├── icon-192.png         ← PWA icon (192x192)
│       └── icon-512.png         ← PWA icon (512x512)
├── src/
│   └── assets/
│       └── icons/               ← Untuk component icons
└── ...
```

---

## 🎯 File yang Diperlukan

### 1. **Favicon** (Browser Tab Icon)
- **File**: `public/favicon.ico`
- **Format**: ICO
- **Ukuran**: 16x16, 32x32, 48x48
- **Penggunaan**: Muncul di browser tab
- **Dibuat**: ✅ Reference sudah ada di `index.html`

```html
<link rel="icon" type="image/x-icon" href="/favicon.ico" />
```

---

### 2. **Logo Utama**
- **File**: `public/logo.svg` atau `public/logo.png`
- **Format**: SVG (recommended) atau PNG
- **Ukuran**: Minimal 512x512 untuk PNG
- **Penggunaan**: Di homepage/header aplikasi

**Contoh penggunaan di React component:**
```jsx
import logo from '/logo.svg';

export const Header = () => {
  return <img src={logo} alt="RestoShift Logo" className="h-8" />;
};
```

---

### 3. **PWA Icons** (App Install Icons)
- **Files**: 
  - `public/icons/icon-192.png` (192x192)
  - `public/icons/icon-512.png` (512x512)
- **Format**: PNG dengan transparency
- **Penggunaan**: Saat user install app di mobile
- **Dikonfigurasi**: ✅ Sudah di `manifest.json`

---

### 4. **Apple Touch Icon** (iOS)
- **File**: `public/icons/icon-192.png`
- **Format**: PNG
- **Ukuran**: 192x192 atau 180x180
- **Penggunaan**: Saat add to home screen di iOS
- **Dikonfigurasi**: ✅ Sudah di `index.html`

```html
<link rel="apple-touch-icon" href="/icons/icon-192.png" />
```

---

## 📋 Checklist Setup

- [ ] Tambahkan `favicon.ico` ke folder `public/`
- [ ] Tambahkan `logo.svg` atau `logo.png` ke folder `public/`
- [ ] Tambahkan `icon-192.png` ke folder `public/icons/`
- [ ] Tambahkan `icon-512.png` ke folder `public/icons/`
- [ ] Commit dan push ke GitHub
- [ ] Vercel akan auto-deploy

---

## 🎨 Ukuran & Format Optimal

| File | Format | Ukuran | Catatan |
|------|--------|--------|---------|
| favicon.ico | ICO | 32x32 | Multi-size dalam 1 file |
| logo.svg | SVG | - | Vector, scalable |
| logo.png | PNG | 512x512 | Fallback untuk non-SVG |
| icon-192.png | PNG | 192x192 | PWA icon kecil |
| icon-512.png | PNG | 512x512 | PWA icon besar |
| apple-touch-icon | PNG | 192x192 | iOS home screen |

---

## 🚀 Cara Generate Icons

### **Option 1: Online Tool (Recommended)**
1. Buka: https://realfavicongenerator.net/
2. Upload logo Anda (PNG 512x512)
3. Customize dan download
4. Ekstrak dan copy ke `public/`

### **Option 2: ImageMagick (CLI)**
```bash
# Dari logo.png buat favicon.ico
magick convert logo.png -define icon:auto-resize=256,128,96,64,48,32,16 favicon.ico

# Buat PWA icons
magick convert logo.png -resize 192x192 icon-192.png
magick convert logo.png -resize 512x512 icon-512.png
```

### **Option 3: Adobe Illustrator / Figma**
1. Design logo di Figma/Illustrator
2. Export sebagai SVG (vector) dan PNG (raster)
3. Copy ke folder `public/`

---

## 📝 Configuration Files Sudah Updated

✅ **index.html** - Favicon & Apple touch icon links ditambahkan  
✅ **manifest.json** - Icons path sudah diupdate ke `/icons/`  
✅ **public/** - Folder untuk static assets sudah dibuat  

---

## 🔄 Deploy Setelah Upload Icons

Setelah menambahkan file icons:

```bash
git add public/
git commit -m "Add app icons and logos"
git push
```

Vercel akan otomatis redeploy! ✨

---

## 💡 Tips

1. **Gunakan SVG** untuk logo di code (scalable, lightweight)
2. **Gunakan PNG** untuk PWA icons (better browser support)
3. **Pastikan transparency** untuk icons agar terlihat bagus di berbagai background
4. **Ukuran file**: Kurangi ukuran dengan tools seperti TinyPNG
5. **Konsistensi**: Gunakan brand colors yang sama di semua icons

---

## ❓ Troubleshooting

### Icon tidak muncul di tab browser?
→ Cek path di `index.html` sudah benar  
→ Clear browser cache (Ctrl+Shift+Delete)

### App icon tidak muncul saat install?
→ Pastikan `manifest.json` path benar  
→ Icon minimal 192x192 PNG

### iOS icon tidak muncul?
→ Gunakan `apple-touch-icon` meta tag  
→ Minimal 180x180 atau 192x192

---

**Siap untuk setup icons Anda?** 🎨
