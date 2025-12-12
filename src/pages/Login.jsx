import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/api";
import { toast } from "react-toastify";

function Login({ setUser }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false); // BARU

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // BARU

    try {
      const response = await login(formData);
      localStorage.setItem("token", response.data.token);
      setUser(response.data.user);
      toast.success("Login berhasil!");

      if (response.data.user.role === "seller") {
        navigate("/seller/dashboard");
      } else if (response.data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      // BARU: Handle berbagai error message dari backend
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Email atau password salah";

      // BARU: Styling khusus untuk pesan pending/rejected
      if (
        errorMessage.includes("pending") ||
        errorMessage.includes("verifikasi")
      ) {
        toast.warning(errorMessage, { autoClose: 5000 });
      } else if (
        errorMessage.includes("ditolak") ||
        errorMessage.includes("rejected")
      ) {
        toast.error(errorMessage, { autoClose: 7000 });
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false); // BARU
    }
  };

  return (
    <div style={{
      backgroundColor: 'var(--gray-50)',
      minHeight: '100vh',
      paddingTop: '70px'
    }}>
      <div className="form-container">
        <h2>Login</h2>

        {/* BARU: Info banner untuk seller pending */}
        <div
          style={{
            background: "#fff3cd",
            border: "1px solid #ffc107",
            padding: "0.75rem",
            borderRadius: "8px",
            marginBottom: "1.5rem",
            fontSize: "0.9rem",
            textAlign: "center",
          }}
        >
          💡 <strong>Seller baru?</strong> Akun Anda perlu diverifikasi oleh admin
          sebelum dapat login. Cek email untuk informasi verifikasi.
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Masukkan email Anda"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Masukkan password Anda"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Login"}
          </button>

          <p style={{ textAlign: "center", marginTop: "1rem" }}>
            Belum punya akun?{" "}
            <span
              onClick={() => !isLoading && navigate("/register")}
              style={{
                color: "#667eea",
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.5 : 1,
              }}
            >
              Register di sini
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
