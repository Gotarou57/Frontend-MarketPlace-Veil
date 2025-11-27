import { useState, useEffect } from "react";
import {
  getSellerDashboard,
  deleteProduct,
  downloadStockReport,
  downloadRatingReport,
  downloadLowStockReport,
  downloadStockReportCSV,
} from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function SellerDashboard() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationFilter, setLocationFilter] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, [locationFilter]);

  const fetchDashboard = async () => {
    try {
      const params = locationFilter ? { location: locationFilter } : {};
      const response = await getSellerDashboard(params);
      setDashboard(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus produk ini?")) {
      return;
    }

    try {
      await deleteProduct(id);
      toast.success("Produk berhasil dihapus");
      fetchDashboard();
    } catch (error) {
      toast.error("Gagal menghapus produk");
    }
  };

  const handleLocationFilterChange = (e) => {
    setLocationFilter(e.target.value);
  };

  const handleResetFilter = () => {
    setLocationFilter("");
  };

  // Helper function untuk download file
  const downloadFile = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // BARU: Handler download laporan stok
  const handleDownloadStockReport = async () => {
    try {
      setDownloading(true);
      toast.info("Menggenerate laporan...");
      const response = await downloadStockReport();
      downloadFile(
        response.data,
        `laporan-stok-${new Date().toISOString().split("T")[0]}.pdf`
      );
      toast.success("Laporan berhasil didownload!");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Gagal mendownload laporan");
    } finally {
      setDownloading(false);
    }
  };

  // BARU: Handler download laporan rating
  const handleDownloadRatingReport = async () => {
    try {
      setDownloading(true);
      toast.info("Menggenerate laporan...");
      const response = await downloadRatingReport();
      downloadFile(
        response.data,
        `laporan-rating-${new Date().toISOString().split("T")[0]}.pdf`
      );
      toast.success("Laporan berhasil didownload!");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Gagal mendownload laporan");
    } finally {
      setDownloading(false);
    }
  };

  // BARU: Handler download laporan stok menipis
  const handleDownloadLowStockReport = async () => {
    try {
      setDownloading(true);
      toast.info("Menggenerate laporan...");
      const response = await downloadLowStockReport();
      downloadFile(
        response.data,
        `laporan-stok-menipis-${new Date().toISOString().split("T")[0]}.pdf`
      );
      toast.success("Laporan berhasil didownload!");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Gagal mendownload laporan");
    } finally {
      setDownloading(false);
    }
  };

  // BARU: Handler download CSV
  const handleDownloadCSV = async () => {
    try {
      setDownloading(true);
      toast.info("Menggenerate laporan CSV...");
      const response = await downloadStockReportCSV();
      downloadFile(
        response.data,
        `laporan-stok-${new Date().toISOString().split("T")[0]}.csv`
      );
      toast.success("Laporan CSV berhasil didownload!");
    } catch (error) {
      console.error("Error downloading CSV:", error);
      toast.error("Gagal mendownload CSV");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div className="loading">Memuat dashboard...</div>;
  }

  return (
    <div className="container dashboard">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <h1>📊 Dashboard Penjual</h1>
        {dashboard && dashboard.products.length > 0 && (
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="btn btn-primary"
              onClick={handleDownloadStockReport}
              disabled={downloading}
              style={{ fontSize: "0.9rem", padding: "0.6rem 1rem" }}
            >
              📄 Laporan Stok
            </button>
            <button
              className="btn btn-primary"
              onClick={handleDownloadRatingReport}
              disabled={downloading}
              style={{ fontSize: "0.9rem", padding: "0.6rem 1rem" }}
            >
              ⭐ Laporan Rating
            </button>
            <button
              className="btn btn-danger"
              onClick={handleDownloadLowStockReport}
              disabled={downloading}
              style={{ fontSize: "0.9rem", padding: "0.6rem 1rem" }}
            >
              ⚠️ Stok Menipis
            </button>
          </div>
        )}
      </div>

      {dashboard && (
        <>
          <div
            style={{
              background: "white",
              padding: "2rem",
              borderRadius: "10px",
              marginBottom: "2rem",
              boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
            }}
          >
            <h2 style={{ marginBottom: "1rem", color: "#667eea" }}>
              🏪 {dashboard.store.name}
            </h2>
            {dashboard.store.description && (
              <p style={{ color: "#666", marginBottom: "1rem" }}>
                {dashboard.store.description}
              </p>
            )}

            <div
              style={{
                background: "#f8f9ff",
                padding: "1rem",
                borderRadius: "8px",
                marginTop: "1rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1rem",
                  marginBottom: "0.5rem",
                  color: "#667eea",
                }}
              >
                👤 Penanggung Jawab
              </h3>
              <p style={{ color: "#666", marginBottom: "0.3rem" }}>
                <strong>Nama:</strong> {dashboard.store.pic_name}
              </p>
              <p style={{ color: "#666", marginBottom: "0.3rem" }}>
                <strong>📞 Telepon:</strong> {dashboard.store.pic_phone}
              </p>
              <p style={{ color: "#666", marginBottom: "0.3rem" }}>
                <strong>✉️ Email:</strong> {dashboard.store.pic_email}
              </p>
              <p style={{ color: "#666" }}>
                <strong>📍 Alamat:</strong> {dashboard.store.pic_street}, RT{" "}
                {dashboard.store.pic_rt}/RW {dashboard.store.pic_rw},{" "}
                {dashboard.store.pic_kelurahan}, {dashboard.store.pic_city},{" "}
                {dashboard.store.pic_province}
              </p>
            </div>
          </div>

          {/* Filter Lokasi - hanya tampil jika ada produk */}
          {dashboard.products.length > 0 && (
            <div
              style={{
                background: "white",
                padding: "1.5rem",
                borderRadius: "10px",
                marginBottom: "2rem",
                boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
              }}
            >
              <h3 style={{ marginBottom: "1rem", color: "#667eea" }}>
                🔍 Filter Rating Berdasarkan Lokasi Pemberi Rating
              </h3>
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <select
                  value={locationFilter}
                  onChange={handleLocationFilterChange}
                  style={{
                    flex: "1",
                    minWidth: "250px",
                    padding: "0.8rem",
                    border: "2px solid #e0e0e0",
                    borderRadius: "5px",
                    fontSize: "1rem",
                  }}
                >
                  <option value="">Semua Lokasi</option>
                  {dashboard.available_locations.map((loc, index) => (
                    <option key={index} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>

                {locationFilter && (
                  <button
                    className="btn btn-secondary"
                    onClick={handleResetFilter}
                  >
                    Reset Filter
                  </button>
                )}

                {locationFilter && (
                  <div
                    style={{
                      background: "#e3f2fd",
                      padding: "0.8rem 1.2rem",
                      borderRadius: "5px",
                      color: "#1976d2",
                      fontSize: "0.9rem",
                    }}
                  >
                    📍 Menampilkan rating dari:{" "}
                    <strong>{locationFilter}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="stats-grid">
            <div className="stat-card">
              <h3>{dashboard.stats.total_products}</h3>
              <p>📦 Total Produk</p>
            </div>
            <div className="stat-card">
              <h3>{dashboard.stats.total_stock}</h3>
              <p>Total Stok</p>
            </div>
            <div
              className="stat-card"
              style={{
                background:
                  dashboard.stats.low_stock_products > 0 ? "#ffebee" : "white",
              }}
            >
              <h3
                style={{
                  color:
                    dashboard.stats.low_stock_products > 0
                      ? "#f44336"
                      : "#667eea",
                }}
              >
                {dashboard.stats.low_stock_products}
              </h3>
              <p>⚠️ Stok Menipis (&lt;2)</p>
            </div>
            <div className="stat-card">
              <h3>⭐ {dashboard.stats.average_rating.toFixed(1)}</h3>
              <p>
                Rating Rata-rata
                {locationFilter && (
                  <span
                    style={{
                      fontSize: "0.8rem",
                      display: "block",
                      marginTop: "0.3rem",
                    }}
                  >
                    (dari {locationFilter})
                  </span>
                )}
              </p>
            </div>
          </div>

          <div
            style={{
              background: "white",
              padding: "2rem",
              borderRadius: "10px",
              boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "2rem",
              }}
            >
              <h2>Daftar Produk Saya</h2>
              <button
                className="btn btn-primary"
                onClick={() => navigate("/seller/add-product")}
              >
                Tambah Produk
              </button>
            </div>

            {dashboard.products.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem" }}>
                <p
                  style={{
                    color: "#999",
                    fontSize: "1.1rem",
                    marginBottom: "1rem",
                  }}
                >
                  📦 Belum ada produk
                </p>
                <p style={{ color: "#999" }}>
                  Tambahkan produk pertama Anda untuk mulai berjualan!
                </p>
                <button
                  className="btn btn-primary"
                  style={{ marginTop: "1rem" }}
                  onClick={() => navigate("/seller/add-product")}
                >
                  Tambah Produk Sekarang
                </button>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr
                      style={{
                        borderBottom: "2px solid #e0e0e0",
                        textAlign: "left",
                      }}
                    >
                      <th style={{ padding: "1rem" }}>Gambar</th>
                      <th style={{ padding: "1rem" }}>Nama Produk</th>
                      <th style={{ padding: "1rem" }}>Kategori</th>
                      <th style={{ padding: "1rem" }}>Harga</th>
                      <th style={{ padding: "1rem" }}>Stok</th>
                      <th style={{ padding: "1rem" }}>
                        Rating
                        {locationFilter && (
                          <div
                            style={{
                              fontSize: "0.8rem",
                              fontWeight: "normal",
                              color: "#666",
                              marginTop: "0.2rem",
                            }}
                          >
                            (dari {locationFilter})
                          </div>
                        )}
                      </th>
                      <th style={{ padding: "1rem" }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.products.map((product) => (
                      <tr
                        key={product.id}
                        style={{ borderBottom: "1px solid #e0e0e0" }}
                      >
                        <td style={{ padding: "1rem" }}>
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              style={{
                                width: "60px",
                                height: "60px",
                                objectFit: "cover",
                                borderRadius: "5px",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: "60px",
                                height: "60px",
                                background: "#f0f0f0",
                                borderRadius: "5px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1.5rem",
                              }}
                            >
                              📦
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "1rem" }}>
                          <strong>{product.name}</strong>
                        </td>
                        <td style={{ padding: "1rem" }}>
                          <span
                            style={{
                              background: "#f0f0f0",
                              padding: "0.3rem 0.7rem",
                              borderRadius: "4px",
                              fontSize: "0.9rem",
                            }}
                          >
                            {product.category}
                          </span>
                        </td>
                        <td
                          style={{
                            padding: "1rem",
                            fontWeight: "bold",
                            color: "#667eea",
                          }}
                        >
                          Rp {Number(product.price).toLocaleString("id-ID")}
                        </td>
                        <td style={{ padding: "1rem" }}>
                          <span
                            style={{
                              color:
                                product.stock < 2
                                  ? "#f44336"
                                  : product.stock < 10
                                  ? "#ff9800"
                                  : "#4caf50",
                              fontWeight: "bold",
                              background:
                                product.stock < 2
                                  ? "#ffebee"
                                  : product.stock < 10
                                  ? "#fff3e0"
                                  : "#e8f5e9",
                              padding: "0.3rem 0.7rem",
                              borderRadius: "4px",
                            }}
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td style={{ padding: "1rem" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.3rem",
                            }}
                          >
                            <span>⭐ {product.rating}</span>
                            <span style={{ color: "#999", fontSize: "0.9rem" }}>
                              ({product.review_count})
                            </span>
                          </div>
                          {locationFilter && product.review_count === 0 && (
                            <span
                              style={{
                                fontSize: "0.8rem",
                                color: "#999",
                                display: "block",
                                marginTop: "0.2rem",
                              }}
                            >
                              Tidak ada review dari lokasi ini
                            </span>
                          )}
                        </td>
                        <td style={{ padding: "1rem" }}>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDelete(product.id)}
                            style={{
                              fontSize: "0.9rem",
                              padding: "0.5rem 1rem",
                            }}
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default SellerDashboard;
