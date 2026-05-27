import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import { getCart } from './api';
import './App.css';

function Navbar({ cartCount }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          🛍️ ShopEasy
        </Link>
        <div className="navbar-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/cart" className="nav-link cart-link">
            🛒 Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
        </div>
      </div>
    </nav>
  );
}

function App() {
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = async () => {
    try {
      const res = await getCart();
      const total = res.data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(total);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    refreshCartCount();
  }, []);

  return (
    <Router>
      <Navbar cartCount={cartCount} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage onCartUpdate={refreshCartCount} />} />
          <Route path="/product/:id" element={<ProductPage onCartUpdate={refreshCartCount} />} />
          <Route path="/cart" element={<CartPage onCartUpdate={refreshCartCount} />} />
        </Routes>
      </main>
      <footer className="footer">
        <p>© 2026 ShopEasy — Built with React, Node.js & SQLite</p>
      </footer>
    </Router>
  );
}

export default App;
