import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, MapPin, Tag, Store, Package } from 'lucide-react';
import './SearchModal.css';

// Indonesian Provinces
const INDONESIAN_PROVINCES = [
  'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Jambi', 'Sumatera Selatan',
  'Lampung', 'Kepulauan Bangka Belitung', 'Kepulauan Riau', 'DKI Jakarta',
  'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur',
  'Banten', 'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur',
  'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur',
  'Kalimantan Utara', 'Sulawesi Utara', 'Sulawesi Tengah', 'Sulawesi Selatan',
  'Sulawesi Tenggara', 'Gorontalo', 'Sulawesi Barat', 'Maluku', 'Maluku Utara',
  'Papua Barat', 'Papua'
];

const PRODUCT_CATEGORIES = [
  { id: 1, name: 'Elektronik', icon: '📱' },
  { id: 2, name: 'Fashion', icon: '👕' },
  { id: 3, name: 'Rumah & Hidup', icon: '🏠' },
  { id: 4, name: 'Olahraga', icon: '⚽' },
  { id: 5, name: 'Makanan & Minuman', icon: '🍔' },
  { id: 6, name: 'Kecantikan', icon: '💄' },
];

// Dummy data for stores
const DUMMY_STORES = [
  { id: 1, name: 'Apple Official Store', location: 'DKI Jakarta' },
  { id: 2, name: 'Samsung Premium', location: 'Jawa Barat' },
  { id: 3, name: 'ASUS Official', location: 'DKI Jakarta' },
  { id: 4, name: 'Sony Electronics', location: 'Jawa Timur' },
  { id: 5, name: 'Fashion Hub Indonesia', location: 'Jawa Barat' },
  { id: 6, name: 'Nike Store Official', location: 'DKI Jakarta' },
  { id: 7, name: 'Urban Wear Co', location: 'Bali' },
  { id: 8, name: 'Furniture Mitra', location: 'Jawa Tengah' },
  { id: 9, name: 'Sleep Center', location: 'Surabaya' },
  { id: 10, name: 'Olahraga Bikes', location: 'Bandung' },
  { id: 11, name: 'Fitness Pro Store', location: 'DKI Jakarta' },
  { id: 12, name: 'Sports Equipment', location: 'Bali' },
  { id: 13, name: 'Coffee House Indonesia', location: 'Yogyakarta' },
  { id: 14, name: 'Beauty Station', location: 'Sumatera Selatan' },
  { id: 15, name: 'Makeup Lovers', location: 'Jawa Barat' },
  { id: 16, name: 'Luxury Bags Store', location: 'DKI Jakarta' },
];

export default function SearchModal({ isOpen, onClose, onSearch, onCategorySelect }) {
  const [searchType, setSearchType] = useState('product'); // 'product', 'store', 'category', 'location'
  const [searchValue, setSearchValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showStoreDropdown, setShowStoreDropdown] = useState(false);

  // Filter stores based on search input
  const filteredStores = useMemo(() => {
    if (!searchValue) return DUMMY_STORES;
    return DUMMY_STORES.filter(store =>
      store.name.toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [searchValue]);

  // Filter provinces
  const filteredProvinces = useMemo(() => {
    if (!searchValue) return INDONESIAN_PROVINCES;
    return INDONESIAN_PROVINCES.filter(prov =>
      prov.toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [searchValue]);

  const handleSearch = () => {
    const filters = {
      searchType,
      searchValue,
      selectedCategory,
      selectedLocation,
      selectedStore,
    };
    if (onSearch) {
      onSearch(filters);
    }
    handleClose();
  };

  const handleClose = () => {
    setSearchValue('');
    setSelectedCategory(null);
    setSelectedLocation(null);
    setSelectedStore(null);
    setShowCategoryDropdown(false);
    setShowLocationDropdown(false);
    setShowStoreDropdown(false);
    if (onClose) onClose();
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setShowCategoryDropdown(false);
  };

  const handleLocationSelect = (province) => {
    setSelectedLocation(province);
    setShowLocationDropdown(false);
    setSearchValue('');
  };

  const handleStoreSelect = (store) => {
    setSelectedStore(store);
    setShowStoreDropdown(false);
    setSearchValue('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="search-modal-overlay"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="search-modal"
          >
            {/* Header */}
            <div className="search-modal-header">
              <h2>Pencarian Produk Lanjutan</h2>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleClose}
                className="search-modal-close"
              >
                <X size={24} />
              </motion.button>
            </div>

            {/* Search Type Tabs */}
            <div className="search-tabs">
              {[
                { id: 'product', label: 'Produk', icon: '📦' },
                { id: 'store', label: 'Nama Toko', icon: '🏪' },
                { id: 'category', label: 'Kategori', icon: '🏷️' },
                { id: 'location', label: 'Lokasi', icon: '📍' },
              ].map(tab => (
                <motion.button
                  key={tab.id}
                  onClick={() => {
                    setSearchType(tab.id);
                    setSearchValue('');
                    setShowCategoryDropdown(false);
                    setShowLocationDropdown(false);
                    setShowStoreDropdown(false);
                  }}
                  className={`search-tab ${searchType === tab.id ? 'active' : ''}`}
                  whileHover={{ backgroundColor: 'rgba(34, 197, 94, 0.05)' }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </motion.button>
              ))}
            </div>

            {/* Search Content */}
            <div className="search-modal-content">
              {/* Product Search */}
              {searchType === 'product' && (
                <div className="search-section">
                  <h3>Cari Produk</h3>
                  <input
                    type="text"
                    placeholder="Masukkan nama produk..."
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    className="search-modal-input"
                    autoFocus
                  />
                  <p className="search-hint">💡 Contoh: iPhone 15, Laptop Gaming, Sepatu Olahraga</p>
                </div>
              )}

              {/* Store Search */}
              {searchType === 'store' && (
                <div className="search-section">
                  <h3>Cari Nama Toko</h3>
                  <div className="search-input-wrapper">
                    <input
                      type="text"
                      placeholder="Masukkan nama toko..."
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      onFocus={() => setShowStoreDropdown(true)}
                      className="search-modal-input"
                      autoFocus
                    />
                    <Store size={20} className="search-input-icon" />
                  </div>

                  {/* Store Dropdown */}
                  {showStoreDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="search-dropdown"
                    >
                      {filteredStores.length > 0 ? (
                        filteredStores.slice(0, 8).map(store => (
                          <motion.button
                            key={store.id}
                            onClick={() => handleStoreSelect(store)}
                            className={`dropdown-item ${selectedStore?.id === store.id ? 'selected' : ''}`}
                            whileHover={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}
                          >
                            <div className="dropdown-item-content">
                              <div className="dropdown-item-name">{store.name}</div>
                              <div className="dropdown-item-subtitle">{store.location}</div>
                            </div>
                          </motion.button>
                        ))
                      ) : (
                        <div className="dropdown-empty">Toko tidak ditemukan</div>
                      )}
                    </motion.div>
                  )}

                  {/* Selected Store */}
                  {selectedStore && (
                    <div className="selected-item">
                      <span>{selectedStore.name}</span>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        onClick={() => setSelectedStore(null)}
                        className="selected-item-remove"
                      >
                        ✕
                      </motion.button>
                    </div>
                  )}
                </div>
              )}

              {/* Category Search */}
              {searchType === 'category' && (
                <div className="search-section">
                  <h3>Pilih Kategori</h3>
                  <div className="categories-grid">
                    {PRODUCT_CATEGORIES.map(cat => (
                      <motion.button
                        key={cat.id}
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          if (onCategorySelect) {
                            onCategorySelect(cat.id);
                          }
                        }}
                        className={`category-card ${selectedCategory === cat.id ? 'selected' : ''}`}
                        whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="category-card-icon">{cat.icon}</span>
                        <span className="category-card-name">{cat.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Location Search */}
              {searchType === 'location' && (
                <div className="search-section">
                  <h3>Cari Lokasi Toko (Provinsi)</h3>
                  <div className="search-input-wrapper">
                    <input
                      type="text"
                      placeholder="Masukkan nama provinsi..."
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      onFocus={() => setShowLocationDropdown(true)}
                      className="search-modal-input"
                      autoFocus
                    />
                    <MapPin size={20} className="search-input-icon" />
                  </div>

                  {/* Location Dropdown */}
                  {showLocationDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="search-dropdown search-dropdown-tall"
                    >
                      {filteredProvinces.map(province => (
                        <motion.button
                          key={province}
                          onClick={() => handleLocationSelect(province)}
                          className={`dropdown-item ${selectedLocation === province ? 'selected' : ''}`}
                          whileHover={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}
                        >
                          <div className="dropdown-item-content">
                            <MapPin size={16} className="dropdown-item-icon" />
                            <div className="dropdown-item-name">{province}</div>
                          </div>
                        </motion.button>
                      ))}
                    </motion.div>
                  )}

                  {/* Selected Location */}
                  {selectedLocation && (
                    <div className="selected-item">
                      <span>{selectedLocation}</span>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        onClick={() => setSelectedLocation(null)}
                        className="selected-item-remove"
                      >
                        ✕
                      </motion.button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="search-modal-footer">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClose}
                className="btn-cancel"
              >
                Batal
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSearch}
                className="btn-search"
              >
                <Search size={18} />
                Cari Sekarang
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
