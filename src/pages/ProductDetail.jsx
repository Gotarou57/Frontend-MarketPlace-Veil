import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  getProduct,
  createReview,
  getProductReviews,
  getLocations,
} from "../services/api";
import { toast } from "react-toastify";

function ProductDetail({ user }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // State untuk image carousel
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Review data untuk user yang login
  const [reviewData, setReviewData] = useState({
    rating: 5,
    comment: "",
  });

  // Review data untuk guest (tidak login)
  const [guestReviewData, setGuestReviewData] = useState({
    rating: 5,
    comment: "",
    guest_name: "",
    guest_phone: "",
    guest_email: "",
    guest_location: "",
  });

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    fetchLocations();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await getProduct(id);
      setProduct(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching product:", error);
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await getProductReviews(id);
      setReviews(response.data.data);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await getLocations();
      setLocations(response.data.locations);
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    try {
      const dataToSubmit = {
        product_id: id,
        ...(user ? reviewData : guestReviewData),
      };

      await createReview(dataToSubmit);
      toast.success(
        "Review berhasil ditambahkan! Terima kasih atas masukan Anda."
      );
      setShowReviewForm(false);

      // Reset form
      if (user) {
        setReviewData({ rating: 5, comment: "" });
      } else {
        setGuestReviewData({
          rating: 5,
          comment: "",
          guest_name: "",
          guest_phone: "",
          guest_email: "",
          guest_location: "",
        });
      }

      fetchProduct();
      fetchReviews();
    } catch (error) {
      const errorMsg =
        error.response?.data?.error ||
        (error.response?.data?.errors
          ? Object.values(error.response.data.errors).flat().join(", ")
          : "Gagal menambahkan review");
      toast.error(errorMsg);
    }
  };

  // Image Carousel Functions
  const getProductImages = () => {
    if (product?.images && product.images.length > 0) {
      // Sort by display_order to ensure primary image (index 0) is first
      return [...product.images].sort(
        (a, b) => a.display_order - b.display_order
      );
    }
    return [];
  };

  const handlePrevImage = () => {
    const images = getProductImages();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    const images = getProductImages();
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleThumbnailClick = (index) => {
    setCurrentImageIndex(index);
  };

  // Reset image index when product changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [product?.id]);

  if (loading) {
    return <div className="loading">Memuat produk...</div>;
  }

  if (!product) {
    return <div className="container">Produk tidak ditemukan</div>;
  }

  const productImages = getProductImages();
  const hasMultipleImages = productImages.length > 1;

  return (
    <div className="container" style={{ marginTop: "2rem" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "3rem",
          background: "white",
          padding: "2rem",
          borderRadius: "10px",
          boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
        }}
      >
        {/* IMAGE CAROUSEL SECTION */}
        <div>
          {productImages.length > 0 ? (
            <div style={{ position: "relative" }}>
              {/* Main Image Display */}
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "450px",
                  borderRadius: "10px",
                  overflow: "hidden",
                  backgroundColor: "#f5f5f5",
                }}
              >
                <img
                  src={`http://localhost:8000/storage/${productImages[currentImageIndex].image_path}`}
                  alt={`${product.name} - ${currentImageIndex + 1}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    transition: "opacity 0.3s ease",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />

                {/* Image Counter */}
                <div
                  style={{
                    position: "absolute",
                    top: "15px",
                    right: "15px",
                    backgroundColor: "rgba(0,0,0,0.6)",
                    color: "white",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                    fontWeight: "bold",
                  }}
                >
                  {currentImageIndex + 1} / {productImages.length}
                </div>

                {/* Navigation Arrows (only show if multiple images) */}
                {hasMultipleImages && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      style={{
                        position: "absolute",
                        left: "15px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        backgroundColor: "rgba(0,0,0,0.6)",
                        color: "white",
                        border: "none",
                        borderRadius: "50%",
                        width: "45px",
                        height: "45px",
                        fontSize: "1.5rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.3s ease",
                        zIndex: 2,
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = "rgba(0,0,0,0.8)";
                        e.target.style.transform =
                          "translateY(-50%) scale(1.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = "rgba(0,0,0,0.6)";
                        e.target.style.transform = "translateY(-50%) scale(1)";
                      }}
                    >
                      ‹
                    </button>

                    <button
                      onClick={handleNextImage}
                      style={{
                        position: "absolute",
                        right: "15px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        backgroundColor: "rgba(0,0,0,0.6)",
                        color: "white",
                        border: "none",
                        borderRadius: "50%",
                        width: "45px",
                        height: "45px",
                        fontSize: "1.5rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.3s ease",
                        zIndex: 2,
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = "rgba(0,0,0,0.8)";
                        e.target.style.transform =
                          "translateY(-50%) scale(1.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = "rgba(0,0,0,0.6)";
                        e.target.style.transform = "translateY(-50%) scale(1)";
                      }}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Navigation (only show if multiple images) */}
              {hasMultipleImages && (
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    marginTop: "15px",
                    overflowX: "auto",
                    paddingBottom: "5px",
                  }}
                >
                  {productImages.map((image, index) => (
                    <div
                      key={image.id}
                      onClick={() => handleThumbnailClick(index)}
                      style={{
                        position: "relative",
                        minWidth: "80px",
                        height: "80px",
                        borderRadius: "8px",
                        overflow: "hidden",
                        cursor: "pointer",
                        border:
                          currentImageIndex === index
                            ? "3px solid #667eea"
                            : "2px solid #ddd",
                        opacity: currentImageIndex === index ? 1 : 0.6,
                        transition: "all 0.3s ease",
                        flexShrink: 0,
                      }}
                      onMouseEnter={(e) => {
                        if (currentImageIndex !== index) {
                          e.currentTarget.style.opacity = 0.9;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (currentImageIndex !== index) {
                          e.currentTarget.style.opacity = 0.6;
                        }
                      }}
                    >
                      <img
                        src={`http://localhost:8000/storage/${image.image_path}`}
                        alt={`Thumbnail ${index + 1}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            // Fallback jika tidak ada gambar
            <div
              style={{
                width: "100%",
                height: "450px",
                background:
                  "linear-gradient(135deg, #667eea20 0%, #764ba220 100%)",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "5rem",
              }}
            >
              📦
            </div>
          )}
        </div>

        {/* PRODUCT INFO SECTION */}
        <div>
          <h1 style={{ fontSize: "2rem", marginBottom: "0rem" }}>
            {product.name}
          </h1>
          <div style={{ marginBottom: "1rem" }}>
            <div
              className="product-rating"
              style={{ fontSize: "1.2rem", marginBottom: "1rem" }}
            >
              <span>⭐ {product.rating}</span>
              <span>({product.review_count} review)</span>
            </div>
            <p
              style={{
                fontSize: "2rem",
                color: "#667eea",
                fontWeight: "bold",
                marginBottom: "1rem",
              }}
            >
              Rp {Number(product.price).toLocaleString("id-ID")}
            </p>
            <p style={{ marginBottom: "0.5rem" }}>
              <strong>Stock:</strong> {product.stock} item
            </p>
          </div>
          <div
            style={{
              borderTop: "1px solid #ddd",
              paddingTop: "1rem",
              marginTop: "1rem",
            }}
          ></div>
          {/* BARU: INFO TAMBAHAN PRODUK */}
          <div>
            <h4
              style={{
                marginTop: 0,
                marginBottom: "0.75rem",
                color: "#000000ff",
              }}
            >
              Detail Produk
            </h4>
            <div style={{ display: "grid", gap: "0.5rem" }}>
              <p style={{ margin: 0, display: "flex", alignItems: "center" }}>
                <span
                  style={{
                    display: "inline-block",
                    minWidth: "160px",
                    fontWeight: "500",
                  }}
                >
                  Kondisi:
                </span>
                <span
                  style={{
                    background:
                      product.kondisi === "Baru" ? "#4CAF50" : "#FF9800",
                    color: "white",
                    padding: "0.25rem 0.75rem",
                    borderRadius: "12px",
                    fontSize: "0.9rem",
                    fontWeight: "bold",
                  }}
                >
                  {product.kondisi === "Baru" ? "Baru" : "Bekas"}
                </span>
              </p>
              <p style={{ margin: 0 }}>
                <span
                  style={{
                    display: "inline-block",
                    minWidth: "160px",
                    fontWeight: "500",
                  }}
                >
                  Kategori:
                </span>
                <strong style={{ color: "#667eea" }}>
                  {product.category.name} item
                </strong>
              </p>
              <p style={{ margin: 0 }}>
                <span
                  style={{
                    display: "inline-block",
                    minWidth: "160px",
                    fontWeight: "500",
                  }}
                >
                  Berat Satuan:
                </span>
                <strong style={{ color: "#667eea" }}>
                  {product.berat_satuan >= 1000
                    ? `${(product.berat_satuan / 1000).toFixed(2)} kg`
                    : `${product.berat_satuan} gram`}
                </strong>
              </p>
              <p style={{ margin: 0 }}>
                <span
                  style={{
                    display: "inline-block",
                    minWidth: "160px",
                    fontWeight: "500",
                  }}
                >
                  Minimal Pemesanan:
                </span>
                <strong style={{ color: "#667eea" }}>
                  {product.minimal_pemesanan} item
                </strong>
              </p>
            </div>
          </div>
          <div
            style={{
              borderTop: "1px solid #ddd",
              paddingTop: "1rem",
              marginTop: "1rem",
            }}
          ></div>
          <div>
            <h3 style={{ marginBottom: "1rem", color: "#667eea" }}>
              Informasi Toko
            </h3>
            <p style={{ marginBottom: "0.5rem" }}>
              <strong>Nama Toko:</strong> {product.store.name}
            </p>
            {product.store.description && (
              <p style={{ marginBottom: "0.5rem", color: "#000000ff" }}>
                <strong>Deskripsi Toko: </strong>
                {product.store.description}
              </p>
            )}
            <p style={{ marginBottom: "0.5rem" }}>
              <strong>Lokasi:</strong> {product.store.pic_city_name},{" "}
              {product.store.pic_province_name}
            </p>
          </div>

          <h3 style={{ marginTop: "2rem", marginBottom: "1rem" }}>
            Deskripsi Produk
          </h3>
          <p style={{ lineHeight: "1.8", color: "#666" }}>
            {product.description}
          </p>
          {user?.role !== "seller" && (
            <button
              className="btn btn-primary"
              style={{ marginTop: "2rem", width: "100%" }}
              onClick={() => setShowReviewForm(!showReviewForm)}
            >
              {showReviewForm ? "Tutup Form Review" : "Tulis Review"}
            </button>
          )}
        </div>
      </div>

      {/* REVIEW FORM SECTION */}
      {showReviewForm && (
        <div className="reviews-section" style={{ marginTop: "2rem" }}>
          <h3 style={{ marginBottom: "1.5rem" }}>Tulis Review Anda</h3>

          <form onSubmit={handleReviewSubmit}>
            {/* Form untuk Guest (tidak login) */}
            {!user && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
                  <div className="form-group">
                    <label>Nama Lengkap *</label>
                    <input
                      type="text"
                      value={guestReviewData.guest_name}
                      onChange={(e) =>
                        setGuestReviewData({
                          ...guestReviewData,
                          guest_name: e.target.value,
                        })
                      }
                      required
                      placeholder="Masukkan nama Anda"
                    />
                  </div>

                  <div className="form-group">
                    <label>Nomor HP *</label>
                    <input
                      type="tel"
                      value={guestReviewData.guest_phone}
                      onChange={(e) =>
                        setGuestReviewData({
                          ...guestReviewData,
                          guest_phone: e.target.value,
                        })
                      }
                      required
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      value={guestReviewData.guest_email}
                      onChange={(e) =>
                        setGuestReviewData({
                          ...guestReviewData,
                          guest_email: e.target.value,
                        })
                      }
                      required
                      placeholder="email@example.com"
                    />
                  </div>

                  <div className="form-group">
                    <label>Lokasi Anda *</label>
                    <select
                      value={guestReviewData.guest_location}
                      onChange={(e) =>
                        setGuestReviewData({
                          ...guestReviewData,
                          guest_location: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Pilih Provinsi</option>
                      {locations.map((loc, index) => (
                        <option key={index} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <hr style={{ margin: "1.5rem 0" }} />
              </>
            )}

            {/* Form Rating & Comment (untuk semua) */}
            <div className="form-group">
              <label>Rating (1-5 Bintang) *</label>
              <select
                value={user ? reviewData.rating : guestReviewData.rating}
                onChange={(e) => {
                  if (user) {
                    setReviewData({ ...reviewData, rating: e.target.value });
                  } else {
                    setGuestReviewData({
                      ...guestReviewData,
                      rating: e.target.value,
                    });
                  }
                }}
                style={{ width: "100%" }}
              >
                <option value="5">⭐⭐⭐⭐⭐ (5 - Sangat Puas)</option>
                <option value="4">⭐⭐⭐⭐ (4 - Puas)</option>
                <option value="3">⭐⭐⭐ (3 - Cukup)</option>
                <option value="2">⭐⭐ (2 - Kurang)</option>
                <option value="1">⭐ (1 - Sangat Kurang)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Komentar</label>
              <textarea
                value={user ? reviewData.comment : guestReviewData.comment}
                onChange={(e) => {
                  if (user) {
                    setReviewData({ ...reviewData, comment: e.target.value });
                  } else {
                    setGuestReviewData({
                      ...guestReviewData,
                      comment: e.target.value,
                    });
                  }
                }}
                rows="4"
                style={{ width: "100%" }}
                placeholder="Ceritakan pengalaman Anda dengan produk ini..."
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Kirim Review
            </button>
          </form>
        </div>
      )}

      {/* REVIEWS LIST SECTION */}
      <div className="reviews-section">
        <h3 style={{ marginBottom: "1.5rem" }}>
          Review Produk ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <p style={{ color: "#999", textAlign: "center", padding: "2rem" }}>
            Belum ada review untuk produk ini. Jadilah yang pertama memberikan
            review!
          </p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <div>
                  <strong style={{ fontSize: "1.1rem" }}>
                    {review.user_id ? review.user.name : review.guest_name}
                  </strong>
                  {review.guest_location && (
                    <span
                      style={{
                        marginLeft: "0.5rem",
                        color: "#999",
                        fontSize: "0.9rem",
                      }}
                    >
                      📍 {review.guest_location}
                    </span>
                  )}
                  {!review.user_id && (
                    <span
                      style={{
                        marginLeft: "0.5rem",
                        background: "#e3f2fd",
                        color: "#1976d2",
                        padding: "0.2rem 0.5rem",
                        borderRadius: "4px",
                        fontSize: "0.8rem",
                      }}
                    >
                      Guest
                    </span>
                  )}
                  <div
                    className="review-rating"
                    style={{ marginTop: "0.5rem", fontSize: "1.1rem" }}
                  >
                    {"⭐".repeat(review.rating)}
                  </div>
                </div>
                <span style={{ color: "#999", fontSize: "0.9rem" }}>
                  {new Date(review.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              {review.comment && (
                <p
                  style={{
                    marginTop: "1rem",
                    color: "#666",
                    lineHeight: "1.6",
                  }}
                >
                  {review.comment}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ProductDetail;
