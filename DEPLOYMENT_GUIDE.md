# Deployment Guide - Vercel

## Langkah-langkah Deployment:

### 1. Prerequisites
- Vercel Account (Buat di https://vercel.com jika belum punya)
- GitHub Account (untuk menghubungkan repo)
- atau bisa gunakan Vercel CLI

### 2. Option A: Deploy via GitHub (Recommended)

1. Push project ke GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/restoshift-scheduler.git
git branch -M main
git push -u origin main
```

2. Buka https://vercel.com/dashboard
3. Klik "Add New..." > "Project"
4. Import dari GitHub repository Anda
5. Set Environment Variables:
   - GEMINI_API_KEY: [Masukkan API key Anda]
6. Klik "Deploy"

### 3. Option B: Deploy via Vercel CLI

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy project:
```bash
cd c:\Users\ASUS\Downloads\restoshift-scheduler
vercel --prod
```

3. Ikuti interactive prompts
4. Set environment variables di Vercel dashboard
5. Deployment selesai!

### 4. Hasil Deployment
Setelah berhasil deploy, Anda akan mendapatkan:
- **Production URL**: https://your-project.vercel.app
- **Domain kustom**: (opsional) Setup di Vercel dashboard

### 5. Setup Custom Domain (Optional)
- Buka Project Settings di Vercel
- Pergi ke "Domains"
- Tambahkan domain Anda
- Update DNS settings di registrar domain Anda

### Build Configuration
Project sudah dikonfigurasi dengan:
- ✅ vercel.json dengan framework: vite
- ✅ .vercelignore untuk mengoptimalkan build
- ✅ package.json dengan build script
- ✅ Environment variables setup

### Note
Jika menggunakan API keys atau environment variables sensitif:
1. JANGAN push ke GitHub
2. Setup di Vercel Dashboard > Settings > Environment Variables
3. Vercel akan otomatis inject saat build/runtime
