import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProducts, getCategories } from '../services/api';
import NavbarHome from '../components/NavbarHome';
import "./Home.css";

// Dummy Products Data - 35 Products (not divisible by 6)
const DUMMY_PRODUCTS = [
  {
    id: 1,
    name: 'iPhone 15 Pro Max 256GB - Garansi Resmi',
    price: 18999000,
    rating: 4.8,
    review_count: 1250,
    store: { name: 'Apple Official Store' },
    images: [{ image_path: 'products/iphone15-pro.jpg' }],
    category: { id: 1 }
  },
  {
    id: 2,
    name: 'Samsung Galaxy S24 Ultra 512GB',
    price: 19999000,
    rating: 4.7,
    review_count: 890,
    store: { name: 'Samsung Premium' },
    images: [{ image_path: 'products/samsung-s24.jpg' }],
    category: { id: 1 }
  },
  {
    id: 3,
    name: 'ASUS ROG Gaming Laptop RTX 4090',
    price: 45999000,
    rating: 4.9,
    review_count: 456,
    store: { name: 'ASUS Official' },
    images: [{ image_path: 'products/asus-rog.jpg' }],
    category: { id: 1 }
  },
  {
    id: 4,
    name: 'Sony WH-1000XM5 Headphones',
    price: 4999000,
    rating: 4.6,
    review_count: 2100,
    store: { name: 'Sony Electronics' },
    images: [{ image_path: 'products/sony-headphones.jpg' }],
    category: { id: 1 }
  },
  {
    id: 5,
    name: 'Kaos Premium Cotton Hitam - All Size',
    price: 89000,
    rating: 4.5,
    review_count: 3450,
    store: { name: 'Fashion Hub Indonesia' },
    images: [{ image_path: 'products/kaos-hitam.jpg' }],
    category: { id: 2 }
  },
  {
    id: 6,
    name: 'Jeans Levi\'s Original Blue Denim',
    price: 599000,
    rating: 4.7,
    review_count: 1890,
    store: { name: 'Fashion Hub Indonesia' },
    images: [{ image_path: 'products/jeans-levis.jpg' }],
    category: { id: 2 }
  },
  {
    id: 7,
    name: 'Sneakers Nike Air Force 1 Classic',
    price: 1299000,
    rating: 4.8,
    review_count: 5230,
    store: { name: 'Nike Store Official' },
    images: [{ image_path: 'products/nike-airforce.jpg' }],
    category: { id: 2 }
  },
  {
    id: 8,
    name: 'Jaket Parka Waterproof Premium',
    price: 899000,
    rating: 4.6,
    review_count: 1200,
    store: { name: 'Urban Wear Co' },
    images: [{ image_path: 'products/jaket-parka.jpg' }],
    category: { id: 2 }
  },
  {
    id: 9,
    name: 'Sofa Ruang Tamu 3 Seater Minimalis',
    price: 4999000,
    rating: 4.7,
    review_count: 340,
    store: { name: 'Furniture Mitra' },
    images: [{ image_path: 'products/sofa-3seater.jpg' }],
    category: { id: 3 }
  },
  {
    id: 10,
    name: 'Kasur Spring Bed King Size Comfort',
    price: 6999000,
    rating: 4.8,
    review_count: 567,
    store: { name: 'Sleep Center' },
    images: [{ image_path: 'products/kasur-springbed.jpg' }],
    category: { id: 3 }
  },
  {
    id: 11,
    name: 'Meja Makan Kayu Jati 6 Orang',
    price: 3499000,
    rating: 4.6,
    review_count: 289,
    store: { name: 'Furniture Mitra' },
    images: [{ image_path: 'products/meja-makan.jpg' }],
    category: { id: 3 }
  },
  {
    id: 12,
    name: 'Rak Dinding Floating Minimalis Set',
    price: 449000,
    rating: 4.5,
    review_count: 1045,
    store: { name: 'Home Decor Plus' },
    images: [{ image_path: 'products/rak-dinding.jpg' }],
    category: { id: 3 }
  },
  {
    id: 13,
    name: 'Sepeda Gunung MTB 27.5 Inch',
    price: 2999000,
    rating: 4.7,
    review_count: 678,
    store: { name: 'Olahraga Bikes' },
    images: [{ image_path: 'products/sepeda-mtb.jpg' }],
    category: { id: 4 }
  },
  {
    id: 14,
    name: 'Peralatan Gym Dumbbell Set 20kg',
    price: 1199000,
    rating: 4.8,
    review_count: 1234,
    store: { name: 'Fitness Pro Store' },
    images: [{ image_path: 'products/dumbbell-set.jpg' }],
    category: { id: 4 }
  },
  {
    id: 15,
    name: 'Tenis Raket Yonex Professional',
    price: 1899000,
    rating: 4.6,
    review_count: 456,
    store: { name: 'Sports Equipment' },
    images: [{ image_path: 'products/raket-tenis.jpg' }],
    category: { id: 4 }
  },
  {
    id: 16,
    name: 'Yoga Mat Premium Non-Slip 6mm',
    price: 499000,
    rating: 4.7,
    review_count: 2345,
    store: { name: 'Yoga Life' },
    images: [{ image_path: 'products/yoga-mat.jpg' }],
    category: { id: 4 }
  },
  {
    id: 17,
    name: 'Kopi Arabika Premium 500gr Biji',
    price: 189000,
    rating: 4.9,
    review_count: 3456,
    store: { name: 'Coffee House Indonesia' },
    images: [{ image_path: 'products/kopi-arabika.jpg' }],
    category: { id: 5 }
  },
  {
    id: 18,
    name: 'Teh Hijau Organik 100 Teabags',
    price: 129000,
    rating: 4.6,
    review_count: 1890,
    store: { name: 'Herbal Tea Store' },
    images: [{ image_path: 'products/teh-hijau.jpg' }],
    category: { id: 5 }
  },
  {
    id: 19,
    name: 'Cokelat Belgium Premium Box 250gr',
    price: 249000,
    rating: 4.8,
    review_count: 1567,
    store: { name: 'Sweet Treats Co' },
    images: [{ image_path: 'products/cokelat-belgium.jpg' }],
    category: { id: 5 }
  },
  {
    id: 20,
    name: 'Snack Cookies Almond Organik 200gr',
    price: 89000,
    rating: 4.7,
    review_count: 2340,
    store: { name: 'Organic Snacks' },
    images: [{ image_path: 'products/cookies-almond.jpg' }],
    category: { id: 5 }
  },
  {
    id: 21,
    name: 'Serum Wajah Vitamin C Premium',
    price: 299000,
    rating: 4.8,
    review_count: 4560,
    store: { name: 'Beauty Station' },
    images: [{ image_path: 'products/serum-vitaminc.jpg' }],
    category: { id: 6 }
  },
  {
    id: 22,
    name: 'Lipstik Matte Long Lasting 12 Colors',
    price: 179000,
    rating: 4.7,
    review_count: 3210,
    store: { name: 'Makeup Lovers' },
    images: [{ image_path: 'products/lipstik-matte.jpg' }],
    category: { id: 6 }
  },
  {
    id: 23,
    name: 'Foundation Liquid Natural Coverage',
    price: 249000,
    rating: 4.6,
    review_count: 2789,
    store: { name: 'Beauty Station' },
    images: [{ image_path: 'products/foundation-liquid.jpg' }],
    category: { id: 6 }
  },
  {
    id: 24,
    name: 'Moisturizer Kulit Sensitif SPF 30',
    price: 189000,
    rating: 4.9,
    review_count: 5120,
    store: { name: 'Skincare Plus' },
    images: [{ image_path: 'products/moisturizer-spf.jpg' }],
    category: { id: 6 }
  },
  {
    id: 25,
    name: 'Smartwatch Apple Watch Series 9 45mm',
    price: 7999000,
    rating: 4.8,
    review_count: 2340,
    store: { name: 'Apple Official Store' },
    images: [{ image_path: 'products/apple-watch.jpg' }],
    category: { id: 1 }
  },
  {
    id: 26,
    name: 'Tablet iPad Pro 12.9 256GB',
    price: 14999000,
    rating: 4.9,
    review_count: 1567,
    store: { name: 'Apple Official Store' },
    images: [{ image_path: 'products/ipad-pro.jpg' }],
    category: { id: 1 }
  },
  {
    id: 27,
    name: 'Dress Pesta Elegant Black Premium',
    price: 799000,
    rating: 4.7,
    review_count: 890,
    store: { name: 'Fashion Hub Indonesia' },
    images: [{ image_path: 'products/dress-pesta.jpg' }],
    category: { id: 2 }
  },
  {
    id: 28,
    name: 'Tas Tangan Kulit Asli Branded',
    price: 2499000,
    rating: 4.6,
    review_count: 1234,
    store: { name: 'Luxury Bags Store' },
    images: [{ image_path: 'products/tas-kulit.jpg' }],
    category: { id: 2 }
  },
  {
    id: 29,
    name: 'Lemari Pakaian 3 Pintu Minimalis',
    price: 2999000,
    rating: 4.5,
    review_count: 567,
    store: { name: 'Furniture Mitra' },
    images: [{ image_path: 'products/lemari-pakaian.jpg' }],
    category: { id: 3 }
  },
  {
    id: 30,
    name: 'Meja Kerja Minimalis Kayu',
    price: 1999000,
    rating: 4.8,
    review_count: 678,
    store: { name: 'Furniture Mitra' },
    images: [{ image_path: 'products/meja-kerja.jpg' }],
    category: { id: 3 }
  },
  {
    id: 31,
    name: 'Treadmill Electric Fitness Home',
    price: 5999000,
    rating: 4.7,
    review_count: 456,
    store: { name: 'Fitness Pro Store' },
    images: [{ image_path: 'products/treadmill.jpg' }],
    category: { id: 4 }
  },
  {
    id: 32,
    name: 'Perlengkapan Golf Complete Set',
    price: 3999000,
    rating: 4.6,
    review_count: 289,
    store: { name: 'Sports Equipment' },
    images: [{ image_path: 'products/golf-set.jpg' }],
    category: { id: 4 }
  },
  {
    id: 33,
    name: 'Snack Mix Nuts Premium 500gr',
    price: 149000,
    rating: 4.8,
    review_count: 1890,
    store: { name: 'Organic Snacks' },
    images: [{ image_path: 'products/snack-mix.jpg' }],
    category: { id: 5 }
  },
  {
    id: 34,
    name: 'Masker Wajah Gold Sheet Premium',
    price: 29900,
    rating: 4.7,
    review_count: 4200,
    store: { name: 'Beauty Station' },
    images: [{ image_path: 'products/masker-gold.jpg' }],
    category: { id: 6 }
  },
  {
    id: 35,
    name: 'Parfum Import France Premium 100ml',
    price: 599000,
    rating: 4.9,
    review_count: 2100,
    store: { name: 'Perfume Official' },
    images: [{ image_path: 'products/parfum-france.jpg' }],
    category: { id: 6 }
  },
];

// Product Card Component
const ProductCard = ({ product, onClick }) => {
  // Use placeholder image since dummy products don't have real images
  const imageUrl = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop';

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="product-card"
      style={{ margin: '0' }}
    >
      {/* Image Container */}
      <div className="product-image-container">
        <img
          src={imageUrl}
          alt={product.name}
          className="product-image"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/250x250/cccccc/ffffff?text=No+Image';
          }}
        />
      </div>

      {/* Product Info */}
      <div className="product-info">
        {/* Product Name with ellipsis */}
        <h3 className="product-name">
          {product.name}
        </h3>

        {/* Price */}
        <p className="product-price">
          Rp {Number(product.price).toLocaleString('id-ID')}
        </p>

        {/* Store Info */}
        <p className="product-store">
          🏪 {product.store?.name || 'Toko'}
        </p>

        {/* Rating & Reviews */}
        <div className="product-rating">
          <span>⭐ {product.rating || 0}</span>
          <span>({product.review_count || 0})</span>
        </div>
      </div>
    </motion.div>
  );
};

// Main Home Component
function Home({ user }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24;

  // Fetch categories and products
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Try to fetch from API, fallback to dummy products
        try {
          const [productsRes, categoriesRes] = await Promise.all([
            getProducts({}),
            getCategories(),
          ]);

          const productList = productsRes.data.data || productsRes.data || [];
          setProducts(productList.length > 0 ? productList : DUMMY_PRODUCTS);
          setCategories(categoriesRes.data || []);
        } catch (apiError) {
          console.log('Using dummy products');
          setProducts(DUMMY_PRODUCTS);
        }
        
        setFilteredProducts(DUMMY_PRODUCTS);
      } catch (error) {
        console.error('Error fetching data:', error);
        setProducts(DUMMY_PRODUCTS);
        setFilteredProducts(DUMMY_PRODUCTS);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter products based on search and category
  useEffect(() => {
    let filtered = [...products];

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category?.id === selectedCategory);
    }

    // Filter by search
    if (searchInput.trim()) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(searchInput.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  }, [searchInput, selectedCategory, products]);

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleSearch = () => {
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  return (
    <div style={{ 
      backgroundColor: 'var(--gray-50)', 
      minHeight: '100vh',
      paddingTop: '70px' 
    }}>
      {/* Navbar */}
      <NavbarHome
        onCategorySelect={handleCategorySelect}
        onSearch={handleSearch}
      />

      {/* Products Section */}
      <div className="products-section">
        <div className="section-header">
          <h2>
            {selectedCategory ? 'Produk Kategori' : 'Semua Produk'}
          </h2>
          <p>
            {filteredProducts.length} produk ditemukan
          </p>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p className="loading-text">Memuat produk...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-emoji">📦</span>
            <p className="empty-state-text">Tidak ada produk ditemukan</p>
          </div>
        ) : (
          <>
            {/* Product Grid - Flex-based, centered last row */}
            <div className="products-grid">
              {paginatedProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: (index % 24) * 0.02 }}
                  className="product-card-wrapper"
                >
                  <ProductCard
                    product={product}
                    onClick={() => handleProductClick(product.id)}
                  />
                </motion.div>
              ))}
            </div>

            {/* Pagination Buttons */}
            <div className="pagination-container">
              <motion.button
                whileHover={currentPage > 1 ? { scale: 1.05 } : {}}
                whileTap={currentPage > 1 ? { scale: 0.95 } : {}}
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className="btn-pagination btn-prev"
              >
                <ChevronLeft size={20} />
                Sebelumnya
              </motion.button>

              <div className="page-info">
                <span>Halaman {currentPage} dari {totalPages}</span>
              </div>

              <motion.button
                whileHover={currentPage < totalPages ? { scale: 1.05 } : {}}
                whileTap={currentPage < totalPages ? { scale: 0.95 } : {}}
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="btn-pagination btn-next"
              >
                Selanjutnya
                <ChevronRight size={20} />
              </motion.button>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <footer>
        <p>&copy; 2025 Veil Marketplace. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
