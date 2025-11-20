# POS Electron - Point of Sale System

Aplikasi Point of Sale (POS) berbasis Electron + React + Vite + SQLite yang berjalan full offline.

## Fitur

- ✅ Full Offline - Tidak memerlukan koneksi internet
- ✅ Manajemen Produk (CRUD)
- ✅ Sistem Kasir dengan keranjang belanja
- ✅ Multi-payment methods (Cash, Debit, Credit, QRIS)
- ✅ Laporan penjualan (Harian & Bulanan)
- ✅ Export laporan ke CSV
- ✅ Print receipt (Thermal & Fallback HTML)
- ✅ Manajemen stok otomatis
- ✅ User authentication dengan password hashing
- ✅ Database SQLite dengan migrasi otomatis

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Electron 28 + Node.js
- **Database**: SQLite (better-sqlite3)
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Printing**: node-thermal-printer (ESC/POS)

## Prerequisites

- Node.js LTS (v18 atau lebih baru)
- npm atau yarn
- Windows 10/11 (untuk build Windows installer)
- Python & Visual Studio Build Tools (untuk native module)

### Install Build Tools (Windows)
```bash
npm install --global windows-build-tools
# atau
npm install --global --production windows-build-tools
```

Atau install manual:
- Python 3.x dari python.org
- Visual Studio Build Tools dengan C++ workload

## Instalasi & Setup

### 1. Clone/Extract Project
```bash
cd pos-electron
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Rebuild Native Modules
```bash
npm run rebuild
```

Jika ada error, coba:
```bash
npm install --save-dev electron-rebuild
npx electron-rebuild
```

## Development

### Run Development Mode
```bash
npm run dev
```

Perintah ini akan:
1. Start Vite dev server di http://localhost:5173
2. Compile TypeScript main process
3. Launch Electron dengan hot-reload

### Login Default

- **Username**: `admin`
- **Password**: `admin123`

## Build & Distribution

### Build Renderer & Main
```bash
npm run build
```

### Create Windows Installer
```bash
npm run dist:win
```

Installer akan dibuat di folder `release/`

### Build untuk Platform Lain
```bash
# Linux
npm run dist -- --linux

# macOS
npm run dist -- --mac
```

## Struktur Database

Database SQLite (`pos.db`) akan otomatis dibuat di folder userData:
- Windows: `C:\Users\<username>\AppData\Roaming\pos-electron\`
- Linux: `~/.config/pos-electron/`
- macOS: `~/Library/Application Support/pos-electron/`

### Tables:
- `users` - User accounts
- `products` - Product catalog
- `transactions` - Sales transactions
- `transaction_items` - Transaction line items
- `stock_movements` - Stock history
- `settings` - App settings

## Printing

### Thermal Printer (ESC/POS)

1. Hubungkan thermal printer via USB
2. Install driver printer
3. Aplikasi akan otomatis detect printer
4. Jika tidak detect, akan fallback ke HTML print

### Fallback HTML Print

Jika thermal printer tidak tersedia, sistem akan:
1. Generate HTML receipt
2. Open print dialog
3. Bisa print ke printer manapun (termasuk PDF)

## Laporan

### Daily Sales Report
- Total transaksi & penjualan
- Breakdown per jam
- Top 10 produk terlaris

### Monthly Sales Report
- Agregasi penjualan bulanan
- Breakdown per hari
- Breakdown per kategori

### Export CSV
- Export data ke format CSV
- Tersimpan di folder: `<userData>/exports/`

## Common Issues & Solutions

### 1. better-sqlite3 Error

**Error**: `Error: Cannot find module 'better-sqlite3'`

**Solution**:
```bash
npm run rebuild
# atau
npx electron-rebuild -f -w better-sqlite3
```

### 2. Thermal Printer Not Detected

**Error**: Printer tidak terdeteksi

**Solution**:
- Pastikan driver printer terinstall
- Check USB connection
- Restart aplikasi
- Sistem akan otomatis fallback ke HTML print

### 3. Permission Error on Database

**Error**: `SQLITE_CANTOPEN` atau permission denied

**Solution**:
- Run aplikasi sebagai administrator (first time)
- Check folder userData permissions
- Pastikan antivirus tidak block

### 4. Build Error on Windows

**Error**: `node-gyp` atau `MSBuild` error

**Solution**:
```bash
npm install --global windows-build-tools
npm install --save-dev node-gyp
npm run rebuild
```

### 5. Port 5173 Already in Use

**Error**: Dev server tidak bisa start

**Solution**:
```bash
# Kill process di port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:5173 | xargs kill
```

## Security Best Practices

1. **Password Hashing**: User passwords di-hash dengan bcryptjs
2. **Context Isolation**: Enabled untuk security
3. **Node Integration**: Disabled di renderer
4. **IPC Whitelist**: Hanya exposed methods di preload
5. **Foreign Keys**: Enabled di SQLite
6. **SQL Injection**: Prevented dengan prepared statements

## Backup & Restore

### Manual Backup

Copy file database:
```
Windows: C:\Users\<user>\AppData\Roaming\pos-electron\pos.db
```

### Restore

Replace file `pos.db` dengan backup file

### Automated Backup (TODO)

Implementasi scheduled backup:
- Daily auto-backup
- Export ke external drive
- Cloud backup integration

## Performance Tips

1. **Large Dataset**: Database di-optimize dengan indexes
2. **Transaction Batch**: Use SQLite transactions untuk bulk operations
3. **WAL Mode**: Enabled untuk better concurrent access
4. **Lazy Loading**: Products loaded on demand di POS
5. **Debounce Search**: Search products dengan delay

## Future Enhancements (TODO)

- [ ] Multi-user concurrent access
- [ ] Barcode scanner integration
- [ ] Customer management
- [ ] Inventory alerts
- [ ] Advanced reporting & analytics
- [ ] Cloud sync (optional)
- [ ] Multi-store support
- [ ] Loyalty program
- [ ] Receipt email/WhatsApp
- [ ] Multi-language support

## License

MIT License

## Support

Untuk pertanyaan dan dukungan:
- Create GitHub issue
- Email: support@example.com

---

## Quick Start Checklist

✅ **Setup**
1. Install Node.js LTS
2. Install build tools (Windows)
3. Run `npm install`
4. Run `npm run rebuild`

✅ **Development**
1. Run `npm run dev`
2. Login dengan admin/admin123
3. Tambah produk di menu Produk
4. Buat transaksi di menu Kasir
5. Lihat laporan di menu Laporan

✅ **Production**
1. Run `npm run build`
2. Run `npm run dist:win`
3. Install dari `release/` folder
4. Test semua fitur
5. Setup thermal printer (optional)

✅ **Testing Workflow**
1. Login
2. Tambah 3-5 produk
3. Buat 2-3 transaksi
4. Test print receipt
5. Check laporan harian
6. Export CSV
7. Logout & login again

## Troubleshooting Commands
```bash
# Clear node_modules & reinstall
rm -rf node_modules package-lock.json
npm install

# Force rebuild native modules
npm run rebuild

# Clear Electron cache
# Windows:
rd /s /q "%APPDATA%\pos-electron"

# Clean build
rm -rf dist dist-electron release
npm run build

# Check Electron version
npx electron --version

# Test database
node -e "const db = require('better-sqlite3')('test.db'); console.log('OK')"
```

Selamat menggunakan POS Electron! 🚀