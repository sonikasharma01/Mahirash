import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FiArrowRight, FiCheck, FiHeart, FiMenu, FiSearch, FiShoppingBag, FiUser, FiX
} from "react-icons/fi";
import { FaFacebookF, FaInstagram, FaPinterestP } from "react-icons/fa6";
import { useShop } from "../context/ShopContext.jsx";
import { resolveImageUrl } from "../utils/imageUrl.js";

export function Header() {
  const { cart, wishlist } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const count = cart.reduce((total, item) => total + item.quantity, 0);

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/shop?search=${encodeURIComponent(search)}`);
    setSearchOpen(false);
    setMenuOpen(false);
  }

  const links = [
    ["Home", "/"], ["Shop", "/shop"], ["Collections", "/#collections"],
    ["Best Sellers", "/shop?sort=popular"], ["About Us", "/#about"], ["Contact", "/#footer"]
  ];

  return <>
    <div className="announcement">Complimentary delivery on orders over ₹8,000 <span>·</span> A little luxury, every day</div>
    <header className="site-header">
      <button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <FiX /> : <FiMenu />}</button>
      <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
        {links.map(([label, href]) => <NavLink key={label} to={href} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
        <NavLink className="mobile-account-link" to="/account" onClick={() => setMenuOpen(false)}>My account</NavLink>
      </nav>
      <Link to="/" className="brand-logo-link" aria-label="Mahirash home"><img className="brand-logo" src="https://dwnodl2aoy4t5.cloudfront.net/uploads/mahirash-logo.webp" alt="Mahirash" /></Link>
      <div className="header-actions">
        <button className="icon-button" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><FiSearch /></button>
        <Link className="icon-button header-account" to="/account" aria-label="Account"><FiUser /></Link>
        <Link className="icon-button wishlist-header" to="/wishlist" aria-label={`Wishlist with ${wishlist.length} items`}><FiHeart /><span className="header-badge">{wishlist.length}</span></Link>
        <Link className="icon-button bag-header" to="/cart" aria-label={`Shopping bag with ${count} items`}><FiShoppingBag /><span className="header-badge">{count}</span></Link>
      </div>
      {searchOpen && <form className="header-search" onSubmit={submitSearch}>
        <FiSearch aria-hidden="true" /><input autoFocus aria-label="Search perfumes" placeholder="Search scents, notes, collections..." value={search} onChange={event => setSearch(event.target.value)} />
        <button className="icon-button" type="submit" aria-label="Submit search"><FiArrowRight /></button>
        <button className="icon-button" type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}><FiX /></button>
      </form>}
    </header>
  </>;
}

export function ProductCard({ product, onQuickView }) {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const saved = wishlist.some(item => item._id === product._id);
  return <article className="product-card">
    <div className="product-image-wrap">
      <Link to={`/product/${product._id}`} className="product-image-link" aria-label={`View ${product.name}`}>
        <img className="product-image" src={resolveImageUrl(product.image)} alt={`${product.name} fragrance bottle`} loading="lazy" />
      </Link>
      {product.originalPrice > product.price && <span className="sale-badge">{Math.round((1 - product.price / product.originalPrice) * 100)}% off</span>}
      {product.isNewArrival && <span className="new-badge">New</span>}
      <button className={`wishlist-button ${saved ? "is-saved" : ""}`} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} onClick={() => toggleWishlist(product)}><FiHeart /></button>
      <button className="quick-view-button" onClick={() => onQuickView?.(product)}>Quick view</button>
    </div>
    <div className="product-card-copy">
      <div className="product-title-row">
        <div><Link to={`/product/${product._id}`} className="product-name">{product.name}</Link><p className="product-category">{product.category} · {product.gender}</p></div>
        <span className="product-rating">★ {Number(product.rating || 4.8).toFixed(1)}</span>
      </div>
      <div className="product-purchase-row">
        <div className="product-price"><strong>{money(product.price)}</strong>{product.originalPrice > product.price && <del>{money(product.originalPrice)}</del>}</div>
        <button className="text-add-button" onClick={() => addToCart(product)}>Add <FiArrowRight /></button>
      </div>
    </div>
  </article>;
}

export function ProductGrid({ products, onQuickView }) {
  if (!products.length) return <div className="empty-state"><span className="empty-state-icon">✳</span><h3>No scents found</h3><p>Try adjusting your filters or searching for another fragrance.</p><Link className="button button-outline" to="/shop">Explore all fragrances</Link></div>;
  return <div className="product-grid">{products.map(product => <ProductCard key={product._id} product={product} onQuickView={onQuickView} />)}</div>;
}

export function QuickView({ product, onClose }) {
  const { addToCart } = useShop();
  if (!product) return null;
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
      <button className="modal-close icon-button" onClick={onClose} aria-label="Close quick view"><FiX /></button>
      <img src={resolveImageUrl(product.image)} alt={`${product.name} perfume`} />
      <div className="quick-view-copy"><span className="eyebrow">{product.category} fragrance</span><h2 id="quick-view-title">{product.name}</h2><p className="product-rating">★ {Number(product.rating || 4.8).toFixed(1)} <span>({product.reviewCount || 0} reviews)</span></p><p>{product.description}</p><div className="product-price"><strong>{money(product.price)}</strong>{product.originalPrice > product.price && <del>{money(product.originalPrice)}</del>}</div><button className="button button-dark" onClick={() => { addToCart(product); onClose(); }}>Add to bag</button><Link className="underlined-link" to={`/product/${product._id}`} onClick={onClose}>Full fragrance details <FiArrowRight /></Link></div>
    </section>
  </div>;
}

export function CartDrawer({ open, onClose }) {
  const { cart, updateQuantity, removeFromCart } = useShop();
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  if (!open) return null;
  return <div className="modal-backdrop drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="drawer-heading"><div><span className="eyebrow">Mahirash essentials</span><h2>Your bag <small>({cart.reduce((sum, item) => sum + item.quantity, 0)})</small></h2></div><button className="icon-button" onClick={onClose} aria-label="Close cart"><FiX /></button></div>
      <div className="drawer-items">{cart.length ? cart.map(item => <CartLine key={item.id} item={item} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />) : <p className="empty-cart">Your bag is waiting for something lovely.</p>}</div>
      <div className="drawer-footer"><div className="subtotal-row"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p>Complimentary delivery on orders over ₹8,000.</p><Link to="/cart" onClick={onClose} className="button button-dark full-button">View bag &amp; checkout <FiArrowRight /></Link></div>
    </aside>
  </div>;
}

export function CartLine({ item, updateQuantity, removeFromCart }) {
  return <div className="cart-line">
    <img src={resolveImageUrl(item.image)} alt="" />
    <div className="cart-line-info"><Link to={`/product/${item.productId}`} className="product-name">{item.name}</Link><p>{item.size} ml · {money(item.price)}</p><div className="quantity-control"><button aria-label={`Remove one ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button><span>{item.quantity}</span><button aria-label={`Add one ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button></div></div>
    <div className="cart-line-end"><strong>{money(item.price * item.quantity)}</strong><button className="remove-link" onClick={() => removeFromCart(item.id)}>Remove</button></div>
  </div>;
}

export function Footer() {
  return <footer className="site-footer" id="footer">
    <div className="footer-main">
      <div className="footer-brand"><Link to="/" className="brand-logo-link" aria-label="Mahirash home"><img className="brand-logo" src="https://dwnodl2aoy4t5.cloudfront.net/uploads/mahirash-logo.webp" alt="Mahirash" /></Link><p>Thoughtful fragrances for the moments that stay with you. Made with care, worn your way.</p><div className="social-links"><a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer"><FaInstagram /></a><a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noreferrer"><FaFacebookF /></a><a href="https://pinterest.com" aria-label="Pinterest" target="_blank" rel="noreferrer"><FaPinterestP /></a></div></div>
      <div className="footer-link-group"><h3>Explore</h3><Link to="/shop">Shop all</Link><Link to="/shop?sort=popular">Best sellers</Link><Link to="/#collections">Collections</Link><Link to="/#about">Our story</Link></div>
      <div className="footer-link-group"><h3>Customer care</h3><Link to="/account">My account</Link><Link to="/shipping">Shipping &amp; delivery</Link><Link to="/returns">Returns &amp; exchanges</Link><a href="mailto:hello@mahirash.com">Contact us</a></div>
      <div className="footer-link-group"><h3>The fine print</h3><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms of service</Link><Link to="/faq">Frequently asked questions</Link></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Mahirash. All rights reserved.</span><span>Made for the moments that matter.</span></div>
  </footer>;
}

export function Toast() {
  const { toast } = useShop();
  return <div className={`toast ${toast ? "is-visible" : ""}`} role="status" aria-live="polite">{toast}</div>;
}

export function DemoNotice() {
  const { apiStatus } = useShop();
  return apiStatus === "demo" ? <div className="demo-notice">Preview catalog is active. Connect MongoDB and start the API to enable live products, accounts, and orders.</div> : null;
}

export function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);
}
