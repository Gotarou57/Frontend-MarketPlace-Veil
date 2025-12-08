import { Link, useNavigate } from "react-router-dom";
import { logout } from "../services/api";
import { toast } from "react-toastify";

function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      localStorage.removeItem("token");
      setUser(null);
      navigate("/");
      toast.success("Logout berhasil");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <nav className="navbar">
      <div className="container">
        <h1 onClick={() => navigate("/")}>Veil</h1>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          {user ? (
            <>
              <span>Halo, {user.name}</span>
              {user.role === "seller" && (
                <>
                  <Link to="/seller/dashboard">Dashboard</Link>
                  <Link to="/seller/add-product">Tambah Produk</Link>
                </>
              )}

              {user?.role === "admin" && (
                <Link to="/admin/dashboard">Admin Dashboard</Link>
              )}

              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
