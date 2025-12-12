# Advanced Search Modal - Dokumentasi Fitur

## 📋 Deskripsi Fitur

Fitur pencarian produk yang komprehensif telah ditambahkan ke navbar marketplace dengan dukungan pencarian multi-kategori:

### 1. **Pencarian Produk (📦 Produk)**
- Ketik nama produk yang ingin dicari
- Sistem akan menampilkan rekomendasi produk sesuai input
- Contoh: "iPhone 15", "Laptop Gaming", "Sepatu Olahraga"

### 2. **Pencarian Nama Toko (🏪 Nama Toko)**
- Ketik nama toko/seller untuk mencari
- Menampilkan dropdown dengan daftar toko sesuai input
- Setiap toko menampilkan nama dan lokasi
- Contoh: "Apple", "Samsung", "Fashion Hub"

### 3. **Pencarian Kategori (🏷️ Kategori)**
- Grid kategori dengan 6 pilihan:
  - 📱 Elektronik
  - 👕 Fashion
  - 🏠 Rumah & Hidup
  - ⚽ Olahraga
  - 🍔 Makanan & Minuman
  - 💄 Kecantikan
- Klik langsung untuk memilih kategori

### 4. **Pencarian Lokasi (📍 Lokasi)**
- Dropdown scrollable dengan 34 provinsi Indonesia
- Filter otomatis saat mengetik
- Contoh provinsi: Jakarta, Jawa Barat, Bali, Sumatera Utara, dll.

## 🎨 User Interface

### Search Modal Features:
- **Header**: Judul modal + tombol close (X)
- **Tabs**: 4 tab untuk setiap tipe pencarian
- **Content Area**: Input field + dropdown/grid sesuai tipe
- **Footer**: Tombol "Batal" dan "Cari Sekarang"
- **Responsive**: Fully responsive untuk mobile, tablet, desktop

### Styling
- **Warna Tema**: Green (#22c55e) + White buttons
- **Typography**: Poppins untuk heading, Inter untuk body
- **Animations**: Smooth transitions dengan Framer Motion
- **Accessibility**: Keyboard navigable + proper contrast

## 📂 File Structure

```
Frontend-MarketPlace-Veil/src/components/
├── SearchModal.jsx          (Komponen utama search modal)
├── SearchModal.css          (Styling search modal)
├── NavbarHome.jsx           (Updated dengan SearchModal integration)
└── NavbarHome.css           (CSS navbar - no changes)
```

## 🔧 Props & Functions

### SearchModal Component
```javascript
<SearchModal
  isOpen={boolean}              // Kontrol modal open/close
  onClose={function}            // Callback saat modal ditutup
  onSearch={function}           // Callback saat user klik "Cari Sekarang"
  onCategorySelect={function}   // Callback saat kategori dipilih
/>
```

### Search Filters Object (returned by onSearch)
```javascript
{
  searchType: 'product' | 'store' | 'category' | 'location',
  searchValue: string,           // User input text
  selectedCategory: number | null, // Category ID jika dipilih
  selectedLocation: string | null, // Nama provinsi jika dipilih
  selectedStore: object | null    // Object toko jika dipilih
}
```

## 🎯 How to Use

1. **Open Modal**: Click pada search bar di navbar
2. **Pilih Tab**: Klik salah satu dari 4 tab pencarian
3. **Input Data**: 
   - Type untuk Produk/Toko/Lokasi
   - Click untuk Kategori
4. **Select Item**: Dari dropdown atau grid yang muncul
5. **Cari**: Klik "Cari Sekarang" untuk submit

## 🚀 Features Implementasi

✅ **Pencarian Toko Dinamis**
- Input field dengan live dropdown
- Menampilkan nama toko + lokasi
- Auto-select dengan validasi

✅ **Dropdown Kategori**
- Grid 6 kategori dengan emoji
- Visual selected state
- Instant kategori selection

✅ **Dropdown Provinsi**
- 34 provinsi Indonesia lengkap
- Scrollable dropdown dengan max-height
- Filter real-time saat typing

✅ **Pencarian Produk**
- Input field untuk nama produk
- Placeholder helpful suggestions
- Ready untuk integration dengan API

✅ **UI/UX Enhancements**
- Glass morphism styling
- Smooth animations dengan Framer Motion
- Dark overlay background
- Responsive modal sizing
- Mobile-first design

## 🔌 Integration dengan Home.jsx

Untuk mengintegrasikan dengan logic pencarian di Home.jsx, update handleSearchModalSearch:

```javascript
const handleSearchModalSearch = (filters) => {
  // Filter products berdasarkan:
  // - filters.searchType (product/store/category/location)
  // - filters.searchValue (user input)
  // - filters.selectedCategory (category ID)
  // - filters.selectedLocation (province name)
  // - filters.selectedStore (store object)
  
  // Kemudian panggil onSearch dengan filter yang sesuai
  if (onSearch) {
    onSearch(filters);
  }
};
```

## 📱 Responsive Breakpoints

- **Desktop** (> 768px): Modal full-width max 700px
- **Tablet** (481px - 768px): Modal 95% width
- **Mobile** (≤ 480px): Full-screen modal dari bawah

## 🎨 Design Consistency

- Menggunakan CSS variables untuk colors
- Same font family dengan NavbarHome (Poppins, Inter)
- Consistent button styling dengan theme
- Coherent spacing dan border-radius

---

**Status**: ✅ Fully Implemented dan Ready to Use  
**Last Updated**: December 11, 2025
