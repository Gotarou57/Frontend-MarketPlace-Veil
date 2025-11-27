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

  if (loading) {
    return <div className="loading">Memuat produk...</div>;
  }

  if (!product) {
    return <div className="container">Produk tidak ditemukan</div>;
  }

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
        <div>
          {product.image ? (
            <img
              src={`http://localhost:8000/storage/${product.image}`}
              alt={product.name}
              style={{ width: "100%", borderRadius: "10px" }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "400px",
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

        <div>
          <h1 style={{ fontSize: "2rem", marginBottom: "1rem" }}>
            {product.name}
          </h1>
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

          <div style={{ marginBottom: "1rem" }}>
            <div
              className="product-rating"
              style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}
            >
              <span>⭐ {product.rating}</span>
              <span>({product.review_count} review)</span>
            </div>
          </div>

          <div
            style={{
              background: "#f5f5f5",
              padding: "1.5rem",
              borderRadius: "8px",
              marginBottom: "1rem",
            }}
          >
            <h3 style={{ marginBottom: "1rem", color: "#667eea" }}>
              🏪 Informasi Toko
            </h3>
            <p style={{ marginBottom: "0.5rem" }}>
              <strong>Nama Toko:</strong> {product.store.name}
            </p>
            {product.store.description && (
              <p style={{ marginBottom: "0.5rem", color: "#666" }}>
                {product.store.description}
              </p>
            )}
            <p style={{ marginBottom: "0.5rem" }}>
              <strong>📍 Lokasi:</strong> {product.store.pic_city},{" "}
              {product.store.pic_province}
            </p>
            <p style={{ marginBottom: "0.5rem" }}>
              <strong>📦 Stok:</strong> {product.stock} item
            </p>
            <p>
              <strong>🏷️ Kategori:</strong> {product.category.name}
            </p>
          </div>

          <h3 style={{ marginTop: "2rem", marginBottom: "1rem" }}>
            📝 Deskripsi Produk
          </h3>
          <p style={{ lineHeight: "1.8", color: "#666" }}>
            {product.description}
          </p>

          <button
            className="btn btn-primary"
            style={{ marginTop: "2rem", width: "100%" }}
            onClick={() => setShowReviewForm(!showReviewForm)}
          >
            {showReviewForm ? "Tutup Form Review" : "✍️ Tulis Review"}
          </button>
        </div>
      </div>

      {showReviewForm && (
        <div className="reviews-section" style={{ marginTop: "2rem" }}>
          <h3 style={{ marginBottom: "1.5rem" }}>✍️ Tulis Review Anda</h3>

          {!user && (
            <div
              style={{
                background: "#e3f2fd",
                padding: "1rem",
                borderRadius: "8px",
                marginBottom: "1.5rem",
              }}
            >
              <p style={{ margin: 0, color: "#1976d2" }}>
                ℹ️ Anda tidak perlu login untuk memberikan review. Silakan isi
                data di bawah ini.
              </p>
            </div>
          )}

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
                      <option value="">Pilih Kota/Kabupaten</option>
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

      <div className="reviews-section">
        <h3 style={{ marginBottom: "1.5rem" }}>
          💬 Review Produk ({reviews.length})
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
