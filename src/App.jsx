import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect } from "react";
import { getUser } from "./services/api";

import Navbar from "./components/Navbar";
import NavbarLoginRegister from "./components/NavbarLoginRegister";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductDetail from "./pages/ProductDetail";
import SellerDashboard from "./pages/SellerDashboard";
import AddProduct from "./pages/AddProduct";
import PrivateRoute from "./components/PrivateRoute";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const response = await getUser();
        setUser(response.data);
      } catch (error) {
        localStorage.removeItem("token");
      }
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        {/* Home dengan NavbarHome built-in */}
        <Route path="/" element={<Home user={user} />} />
        
        {/* Halaman login dan register dengan NavbarLoginRegister */}
        <Route
          path="/login"
          element={
            <>
              <NavbarLoginRegister />
              <Login setUser={setUser} />
            </>
          }
        />
        <Route
          path="/register"
          element={
            <>
              <NavbarLoginRegister />
              <Register setUser={setUser} />
            </>
          }
        />
        <Route
          path="/product/:id"
          element={
            <>
              <Navbar user={user} setUser={setUser} />
              <ProductDetail user={user} />
            </>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <>
              <Navbar user={user} setUser={setUser} />
              <AdminDashboard />
            </>
          }
        />
        <Route
          path="/seller/dashboard"
          element={
            <>
              <Navbar user={user} setUser={setUser} />
              <PrivateRoute user={user} role="seller">
                <SellerDashboard />
              </PrivateRoute>
            </>
          }
        />
        <Route
          path="/seller/add-product"
          element={
            <>
              <Navbar user={user} setUser={setUser} />
              <PrivateRoute user={user} role="seller">
                <AddProduct />
              </PrivateRoute>
            </>
          }
        />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </Router>
  );
}

export default App;
