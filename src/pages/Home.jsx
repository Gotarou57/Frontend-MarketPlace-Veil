import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts, getCategories } from "../services/api";

function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    store_name: "",
    location: "",
  });

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await getProducts(filters);

      // Debug logs
      console.log("Full response:", response);
      console.log("Response.data:", response.data);
      console.log("Products array:", response.data.data);

      // Set products dari response.data.data (pagination structure)
      setProducts(response.data.data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      console.error("Error response:", error.response);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = () => {
    fetchProducts();
  };

  const handleReset = () => {
    setFilters({
      search: "",
      category: "",
      store_name: "",
      location: "",
    });
    setTimeout(() => fetchProducts(), 100);
  };

  // Helper function untuk mendapatkan gambar utama
  const getPrimaryImage = (product) => {
    if (product.images && product.images.length > 0) {
      const primaryImage =
        product.images.find((img) => img.is_primary) || product.images[0];
      return `http://localhost:8000/storage/${primaryImage.image_path}`;
    }
    return null;
  };

  return (
    <div className="container">
      <div className="search-filters">
        <h2 style={{ marginBottom: "1.5rem" }}>🔍 Cari Produk</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
          <input
            type="text"
            name="search"
            placeholder="Cari produk..."
            value={filters.search}
            onChange={handleFilterChange}
            style={{ flex: "1", minWidth: "200px" }}
          />
          <select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            style={{ minWidth: "150px" }}
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            name="store_name"
            placeholder="Nama toko..."
            value={filters.store_name}
            onChange={handleFilterChange}
            style={{ minWidth: "150px" }}
          />
          <input
            type="text"
            name="location"
            placeholder="Lokasi (kota/provinsi)..."
            value={filters.location}
            onChange={handleFilterChange}
            style={{ minWidth: "150px" }}
          />
          <button className="btn btn-primary" onClick={handleSearch}>
            Cari
          </button>
          <button className="btn btn-secondary" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Memuat produk...</div>
      ) : (
        <>
          <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>
            Katalog Produk ({products.length})
          </h2>
          {products.length === 0 ? (
            <p style={{ textAlign: "center", padding: "3rem", color: "#999" }}>
              Tidak ada produk ditemukan
            </p>
          ) : (
            <div className="products-grid">
              {products.map((product) => {
                const productImage = getPrimaryImage(product);

                return (
                  <div
                    key={product.id}
                    className="product-card"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    {productImage ? (
                      <img
                        src={productImage}
                        alt={product.name}
                        className="product-image"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      className="product-image"
                      style={{
                        display: productImage ? "none" : "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "3rem",
                      }}
                    >
                      📦
                    </div>
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-price">
                        Rp {Number(product.price).toLocaleString("id-ID")}
                      </p>
                      <p className="product-store">
                        🏪 {product.store?.name || "Toko tidak tersedia"}
                      </p>
                      <p
                        className="product-store"
                        style={{ fontSize: "0.85rem" }}
                      >
                        📍 {product.store?.pic_city_name || "-"},{" "}
                        {product.store?.pic_province_name || "-"}
                      </p>
                      <div className="product-rating">
                        <span>⭐ {product.rating}</span>
                        <span>({product.review_count} review)</span>
                      </div>
                      <p
                        style={{
                          fontSize: "0.9rem",
                          color: "#777",
                          marginTop: "0.5rem",
                        }}
                      >
                        Stok: {product.stock}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
