import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeCartItem, clearCart } from '../api';
import './CartPage.css';

function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className="toast">✅ {message}</div>;
}

export default function CartPage({ onCartUpdate }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  const fetchCart = useCallback(async () => {
    try {
      const res = await getCart();
      setItems(res.data);
    } catch {
      setError('Failed to load cart.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleQuantityChange = async (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    setUpdating(item.id);
    try {
      await updateCartItem(item.id, newQty);
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: newQty } : i));
      onCartUpdate();
    } catch {
      setToast('Failed to update quantity.');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemove = async (item) => {
    setUpdating(item.id);
    try {
      await removeCartItem(item.id);
      setItems(prev => prev.filter(i => i.id !== item.id));
      onCartUpdate();
      setToast(`${item.name} removed from cart.`);
    } catch {
      setToast('Failed to remove item.');
    } finally {
      setUpdating(null);
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      setItems([]);
      onCartUpdate();
      setShowConfirm(false);
      setToast('Cart cleared.');
    } catch {
      setToast('Failed to clear cart.');
    }
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 0 ? (subtotal >= 50 ? 0 : 5.99) : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (loading) return <div className="loading">⏳ Loading cart...</div>;
  if (error) return <div className="error-msg">⚠️ {error}</div>;

  return (
    <div className="cart-page">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="cart-header">
        <h1>🛒 Shopping Cart</h1>
        {items.length > 0 && (
          <button className="btn btn-outline" onClick={() => setShowConfirm(true)}>
            🗑️ Clear Cart
          </button>
        )}
      </div>

      {/* Confirm Dialog */}
      {showConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <h3>Clear entire cart?</h3>
            <p>This will remove all {items.length} item(s) from your cart.</p>
            <div className="confirm-actions">
              <button className="btn btn-danger" onClick={handleClearCart}>Yes, Clear</button>
              <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Cart Items */}
          <div className="cart-items">
            {items.map(item => (
              <div key={item.id} className={`cart-item ${updating === item.id ? 'updating' : ''}`}>
                <Link to={`/product/${item.product_id}`} className="item-emoji-link">
                  <div className="item-emoji">{item.emoji}</div>
                </Link>

                <div className="item-details">
                  <Link to={`/product/${item.product_id}`} className="item-name">
                    {item.name}
                  </Link>
                  <span className="item-category">{item.category}</span>
                  <span className="item-unit-price">${item.price.toFixed(2)} each</span>
                </div>

                <div className="item-qty-control">
                  <button
                    className="qty-btn"
                    onClick={() => handleQuantityChange(item, -1)}
                    disabled={updating === item.id || item.quantity <= 1}
                  >−</button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => handleQuantityChange(item, 1)}
                    disabled={updating === item.id}
                  >+</button>
                </div>

                <div className="item-subtotal">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>

                <button
                  className="remove-btn"
                  onClick={() => handleRemove(item)}
                  disabled={updating === item.id}
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="order-summary">
            <h2>Order Summary</h2>

            <div className="summary-lines">
              <div className="summary-line">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-line">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'free-shipping' : ''}>
                  {shipping === 0 ? '🎉 FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="free-shipping-hint">
                  Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                </p>
              )}
              <div className="summary-line">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="summary-line total-line">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              className="btn btn-primary checkout-btn"
              onClick={() => setToast('Order placed! Thank you for shopping with us 🎉')}
            >
              Proceed to Checkout
            </button>

            <Link to="/" className="continue-shopping">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
