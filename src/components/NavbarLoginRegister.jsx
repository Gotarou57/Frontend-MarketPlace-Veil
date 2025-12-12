import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, UserPlus } from 'lucide-react';
import './NavbarHome.css';

export default function NavbarLoginRegister() {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate('/');
    window.location.href = '/';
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

        {/* Spacer to push auth buttons to the right */}
        <div style={{ flex: 1 }}></div>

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
