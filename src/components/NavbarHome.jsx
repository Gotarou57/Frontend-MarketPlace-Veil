import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, LogIn, UserPlus, ShoppingCart } from 'lucide-react';
import SearchModal from './SearchModal';
import './NavbarHome.css';

const CATEGORIES = [
  { id: 1, name: 'Elektronik', icon: '📱' },
  { id: 2, name: 'Fashion', icon: '👕' },
  { id: 3, name: 'Rumah & Hidup', icon: '🏠' },
  { id: 4, name: 'Olahraga', icon: '⚽' },
  { id: 5, name: 'Makanan & Minuman', icon: '🍔' },
  { id: 6, name: 'Kecantikan', icon: '💄' },
];

export default function NavbarHome({ onCategorySelect, onSearch }) {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const handleLogoClick = () => {
    // Reset dropdown and search modal state
    setIsDropdownOpen(false);
    setIsSearchModalOpen(false);
    // Navigate to home
    navigate('/');
    // Refresh page to reset all state
    window.location.href = '/';
  };

  const handleCategoryClick = (categoryId) => {
    if (onCategorySelect) {
      onCategorySelect(categoryId);
    }
    setIsDropdownOpen(false);
  };

  const handleSearchModalSearch = (filters) => {
    console.log('Advanced search filters:', filters);
    // Handle the advanced search based on filters
    if (onSearch) {
      onSearch(filters);
    }
  };

  return (
    <nav className="navbar-home">
      <div className="navbar-container">
        {/* Logo */}
        <motion.button
          onClick={handleLogoClick}
          className="navbar-logo"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          <h1>Veil</h1>
        </motion.button>

        {/* Category Dropdown */}
        <div className="navbar-category">
          <motion.button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="category-btn"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <span>Kategori</span>
            <motion.div
              animate={{ rotate: isDropdownOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="chevron-icon"
            >
              <ChevronDown size={18} />
            </motion.div>
          </motion.button>

          {/* Dropdown Menu */}
          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="category-dropdown"
              >
                {CATEGORIES.map((cat) => (
                  <motion.button
                    key={cat.id}
                    whileHover={{ x: 8, backgroundColor: 'rgba(34, 197, 94, 0.1)' }}
                    className="category-item"
                    onClick={() => handleCategoryClick(cat.id)}
                  >
                    <span className="category-icon">{cat.icon}</span>
                    <span className="category-name">{cat.name}</span>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Search Button */}
        <motion.button
          onClick={() => setIsSearchModalOpen(true)}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="search-btn-icon"
        >
          <Search size={20} />
          <span>Cari</span>
        </motion.button>

        {/* Search Modal */}
        <SearchModal
          isOpen={isSearchModalOpen}
          onClose={() => setIsSearchModalOpen(false)}
          onSearch={handleSearchModalSearch}
          onCategorySelect={handleCategoryClick}
        />

        {/* Auth Buttons */}
        <div className="navbar-auth">
          <Link to="/login">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="btn-login"
            >
              <LogIn size={16} />
              <span>Masuk</span>
            </motion.button>
          </Link>
          <Link to="/register">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="btn-register"
            >
              <UserPlus size={16} />
              <span>Daftar</span>
            </motion.button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
