import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, addToCart } from '../api';
import './HomePage.css';

function StarRating({ rating }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="stars">
      {'★'.repeat(full)}{half ? '½' : ''}{'☆'.repeat(5 - full - (half ? 1 : 0))}
    </span>
  );
}

function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className="toast">✅ {message}</div>;
}

export default function HomePage({ onCartUpdate }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [adding, setAdding] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    getProducts()
      .then(res => setProducts(res.data))
      .catch(() => setError('Failed to load products. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...new Set(products.map(p => p.category))];
  const filtered = filter === 'All' ? products : products.filter(p => p.category === filter);

  const handleAddToCart = async (product) => {
    setAdding(product.id);
    try {
      await addToCart(product.id, 1);
      onCartUpdate();
      setToast(`${product.name} added to cart!`);
    } catch {
      setToast('Failed to add item.');
    } finally {
      setAdding(null);
    }
  };

  if (loading) return <div className="loading">⏳ Loading products...</div>;
  if (error) return <div className="error-msg">⚠️ {error}</div>;

  return (
    <div className="home-page">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to ShopEasy 🛍️</h1>
          <p>Discover amazing products at unbeatable prices</p>
        </div>
      </section>

      {/* Category Filter */}
      <div className="filter-bar">
        {categories.map(cat => (
          <button
            key={cat}
            className={`filter-btn ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className="product-count">{filtered.length} products</p>

      {/* Product Grid */}
      <div className="product-grid">
        {filtered.map(product => (
          <div key={product.id} className="product-card">
            <Link to={`/product/${product.id}`} className="card-link">
              <div className="product-emoji">{product.emoji}</div>
              <div className="product-info">
                <span className="product-category">{product.category}</span>
                <h3 className="product-name">{product.name}</h3>
                <div className="product-rating">
                  <StarRating rating={product.rating} />
                  <span className="rating-text">({product.review_count})</span>
                </div>
                <p className="product-price">${product.price.toFixed(2)}</p>
              </div>
            </Link>
            <button
              className="btn btn-primary add-btn"
              onClick={() => handleAddToCart(product)}
              disabled={adding === product.id}
            >
              {adding === product.id ? '⏳ Adding...' : '🛒 Add to Cart'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
