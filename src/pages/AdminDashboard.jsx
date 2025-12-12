import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getPendingStores } from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [downloading, setDownloading] = useState({
    storesStatus: false,
    storesByProvince: false,
    productsRating: false,
  });

  const [dashboardData, setDashboardData] = useState({
    products_by_category: [],
    stores_by_province: [],
    seller_stats: { active: 0, inactive: 0, total: 0 },
    reviewers_count: 0,
    total_products: 0,
    total_stores: 0,
    total_reviews: 0,
  });

  useEffect(() => {
    fetchDashboardData();
    fetchPendingCount();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:8000/api/admin/dashboard",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }

      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Gagal memuat data dashboard");
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingCount = async () => {
    try {
      const response = await getPendingStores();
      setPendingCount(response.data.total);
    } catch (error) {
      console.error("Error fetching pending count:", error);
    }
  };

  const downloadReport = async (reportType) => {
    const endpoints = {
      storesStatus: "/api/admin/reports/stores-status",
      storesByProvince: "/api/admin/reports/stores-by-province",
      productsRating: "/api/admin/reports/products-rating",
    };

    const filenames = {
      storesStatus: "laporan-toko-status.pdf",
      storesByProvince: "laporan-toko-provinsi.pdf",
      productsRating: "laporan-produk-rating.pdf",
    };

    try {
      setDownloading((prev) => ({ ...prev, [reportType]: true }));
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:8000${endpoints[reportType]}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to download report");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filenames[reportType];
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Laporan berhasil didownload");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Gagal mendownload laporan");
    } finally {
      setDownloading((prev) => ({ ...prev, [reportType]: false }));
    }
  };

  // Colors for charts
  const CATEGORY_COLORS = [
    "#667eea",
    "#764ba2",
    "#f093fb",
    "#4facfe",
    "#43e97b",
    "#fa709a",
    "#fee140",
    "#30cfd0",
  ];

  // Prepare data for seller stats pie chart
  const sellerStatsData = [
    {
      name: "Aktif",
      value: dashboardData.seller_stats.active,
      color: "#4CAF50",
    },
    {
      name: "Tidak Aktif",
      value: dashboardData.seller_stats.inactive,
      color: "#FF5252",
    },
  ];

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <div className="loading">Memuat dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: "2rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <h1 style={{ margin: 0 }}>📊 Admin Dashboard</h1>
        {/* BARU: Tombol Verifikasi Seller dengan Badge */}
        <button
          className="btn btn-primary"
          onClick={() => navigate("/admin/verification")}
          style={{
            position: "relative",
            padding: "0.75rem 1.5rem",
            fontSize: "1rem",
          }}
        >
          ✅ Verifikasi Seller
          {pendingCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-8px",
                right: "-8px",
                background: "#f44336",
                color: "white",
                borderRadius: "50%",
                width: "24px",
                height: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.75rem",
                fontWeight: "bold",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
              }}
            >
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {/* BARU: Alert Banner jika ada pending */}
      {pendingCount > 0 && (
        <div
          style={{
            background: "#fff3cd",
            border: "2px solid #ffc107",
            padding: "1rem 1.5rem",
            borderRadius: "8px",
            marginBottom: "2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 2px 8px rgba(255, 193, 7, 0.2)",
          }}
        >
          <div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <span style={{ fontSize: "1.5rem" }}>⚠️</span>
              <strong style={{ fontSize: "1.1rem" }}>Perhatian!</strong>
            </div>
            <p style={{ margin: "0.5rem 0 0 0", color: "#856404" }}>
              Ada <strong>{pendingCount}</strong> seller yang menunggu
              verifikasi dari Anda
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/admin/verification")}
            style={{
              whiteSpace: "nowrap",
            }}
          >
            Lihat Sekarang →
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1.5rem",
          marginBottom: "3rem",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
          }}
        >
          <div
            style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "0.5rem" }}
          >
            Total Produk
          </div>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
            {dashboardData.total_products}
          </div>
        </div>

        <div
          style={{
            background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
            color: "white",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 4px 15px rgba(240, 147, 251, 0.4)",
          }}
        >
          <div
            style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "0.5rem" }}
          >
            Total Toko
          </div>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
            {dashboardData.total_stores}
          </div>
        </div>

        <div
          style={{
            background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
            color: "white",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 4px 15px rgba(79, 172, 254, 0.4)",
          }}
        >
          <div
            style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "0.5rem" }}
          >
            Total Review
          </div>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
            {dashboardData.total_reviews}
          </div>
        </div>

        <div
          style={{
            background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
            color: "white",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 4px 15px rgba(67, 233, 123, 0.4)",
          }}
        >
          <div
            style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "0.5rem" }}
          >
            Total Reviewers
          </div>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
            {dashboardData.reviewers_count}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "2rem",
          marginBottom: "3rem",
        }}
      >
        {/* Products by Category */}
        <div
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
          }}
        >
          <h3
            style={{ marginTop: 0, marginBottom: "1.5rem", color: "#667eea" }}
          >
            📦 Produk per Kategori
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboardData.products_by_category}
                dataKey="total"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ category, total }) => `${category}: ${total}`}
              >
                {dashboardData.products_by_category.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Seller Status */}
        <div
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "12px",
            boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
          }}
        >
          <h3
            style={{ marginTop: 0, marginBottom: "1.5rem", color: "#667eea" }}
          >
            🏪 Status Penjual
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={sellerStatsData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {sellerStatsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div
            style={{
              marginTop: "1.5rem",
              display: "flex",
              justifyContent: "space-around",
              textAlign: "center",
            }}
          >
            <div>
              <div style={{ fontSize: "0.9rem", color: "#666" }}>Aktif</div>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: "bold",
                  color: "#4CAF50",
                }}
              >
                {dashboardData.seller_stats.active}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.9rem", color: "#666" }}>
                Tidak Aktif
              </div>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: "bold",
                  color: "#FF5252",
                }}
              >
                {dashboardData.seller_stats.inactive}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stores by Province Bar Chart */}
      <div
        style={{
          background: "white",
          padding: "2rem",
          borderRadius: "12px",
          boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
          marginBottom: "3rem",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: "1.5rem", color: "#667eea" }}>
          📍 Toko per Provinsi (Top 10)
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={dashboardData.stores_by_province.slice(0, 10)}
            margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="pic_province_name"
              angle={-45}
              textAnchor="end"
              height={100}
            />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill="#667eea" name="Jumlah Toko" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Download Reports Section */}
      <div
        style={{
          background: "white",
          padding: "2rem",
          borderRadius: "12px",
          boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: "1.5rem", color: "#667eea" }}>
          📄 Download Laporan
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {/* Stores Status Report */}
          <div
            style={{
              border: "2px solid #e0e0e0",
              borderRadius: "10px",
              padding: "1.5rem",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#667eea";
              e.currentTarget.style.boxShadow =
                "0 4px 15px rgba(102, 126, 234, 0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e0e0e0";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🏪</div>
            <h4 style={{ margin: "0 0 0.5rem 0" }}>Laporan Status Toko</h4>
            <p
              style={{
                color: "#666",
                fontSize: "0.9rem",
                marginBottom: "1rem",
              }}
            >
              Daftar toko aktif dan tidak aktif
            </p>
            <button
              className="btn btn-primary"
              onClick={() => downloadReport("storesStatus")}
              disabled={downloading.storesStatus}
              style={{ width: "100%" }}
            >
              {downloading.storesStatus ? "Downloading..." : "📥 Download PDF"}
            </button>
          </div>

          {/* Stores by Province Report */}
          <div
            style={{
              border: "2px solid #e0e0e0",
              borderRadius: "10px",
              padding: "1.5rem",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#667eea";
              e.currentTarget.style.boxShadow =
                "0 4px 15px rgba(102, 126, 234, 0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e0e0e0";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📍</div>
            <h4 style={{ margin: "0 0 0.5rem 0" }}>
              Laporan Toko per Provinsi
            </h4>
            <p
              style={{
                color: "#666",
                fontSize: "0.9rem",
                marginBottom: "1rem",
              }}
            >
              Daftar toko berdasarkan provinsi
            </p>
            <button
              className="btn btn-primary"
              onClick={() => downloadReport("storesByProvince")}
              disabled={downloading.storesByProvince}
              style={{ width: "100%" }}
            >
              {downloading.storesByProvince
                ? "Downloading..."
                : "📥 Download PDF"}
            </button>
          </div>

          {/* Products Rating Report */}
          <div
            style={{
              border: "2px solid #e0e0e0",
              borderRadius: "10px",
              padding: "1.5rem",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#667eea";
              e.currentTarget.style.boxShadow =
                "0 4px 15px rgba(102, 126, 234, 0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e0e0e0";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>⭐</div>
            <h4 style={{ margin: "0 0 0.5rem 0" }}>Laporan Produk & Rating</h4>
            <p
              style={{
                color: "#666",
                fontSize: "0.9rem",
                marginBottom: "1rem",
              }}
            >
              Daftar produk dengan rating tertinggi
            </p>
            <button
              className="btn btn-primary"
              onClick={() => downloadReport("productsRating")}
              disabled={downloading.productsRating}
              style={{ width: "100%" }}
            >
              {downloading.productsRating
                ? "Downloading..."
                : "📥 Download PDF"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
