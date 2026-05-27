import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProduct, addToCart } from '../api';
import './ProductPage.css';

function StarRating({ rating, size = 'md' }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <span className={`stars stars-${size}`}>
      {'★'.repeat(full)}{half ? '½' : ''}{'☆'.repeat(empty)}
    </span>
  );
}

function ReviewStars({ rating }) {
  return (
    <span className="review-stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= rating ? '#f5a623' : '#ddd' }}>★</span>
      ))}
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

export default function ProductPage({ onCartUpdate }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setLoading(true);
    getProduct(id)
      .then(res => setProduct(res.data))
      .catch(() => setError('Product not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      onCartUpdate();
      setToast(`${product.name} (×${quantity}) added to cart!`);
    } catch {
      setToast('Failed to add item.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div className="loading">⏳ Loading product...</div>;
  if (error) return <div className="error-msg">⚠️ {error}</div>;
  if (!product) return null;

  const avgRating = product.reviews.length
    ? (product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length).toFixed(1)
    : product.rating;

  return (
    <div className="product-page">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <Link to="/" className="back-link">← Back to Products</Link>

      <div className="product-detail">
        {/* Left: Image */}
        <div className="product-image-box">
          <div className="product-emoji-large">{product.emoji}</div>
          <span className="product-category-badge">{product.category}</span>
        </div>

        {/* Right: Info */}
        <div className="product-detail-info">
          <h1 className="detail-name">{product.name}</h1>

          <div className="detail-rating">
            <StarRating rating={parseFloat(avgRating)} size="lg" />
            <span className="rating-text">{avgRating} ({product.review_count} reviews)</span>
          </div>

          <p className="detail-price">${product.price.toFixed(2)}</p>

          <p className="detail-description">{product.description}</p>

          <div className="quantity-row">
            <label className="qty-label">Quantity:</label>
            <div className="qty-control">
              <button
                className="qty-btn"
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
              >−</button>
              <span className="qty-value">{quantity}</span>
              <button
                className="qty-btn"
                onClick={() => setQuantity(q => q + 1)}
              >+</button>
            </div>
          </div>

          <div className="detail-actions">
            <button
              className="btn btn-primary"
              onClick={handleAddToCart}
              disabled={adding}
            >
              {adding ? '⏳ Adding...' : '🛒 Add to Cart'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate('/cart')}
            >
              View Cart
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <h2 className="reviews-title">Customer Reviews ({product.reviews.length})</h2>

        {product.reviews.length === 0 ? (
          <p className="no-reviews">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="reviews-list">
            {product.reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <div className="reviewer-avatar">
                    {review.author.charAt(0).toUpperCase()}
                  </div>
                  <div className="reviewer-info">
                    <span className="reviewer-name">{review.author}</span>
                    <span className="review-date">{review.date}</span>
                  </div>
                  <ReviewStars rating={review.rating} />
                </div>
                <p className="review-comment">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
