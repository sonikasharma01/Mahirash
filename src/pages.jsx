import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FiArrowRight, FiCheck, FiHeart, FiMapPin, FiShield, FiTruck } from "react-icons/fi";
import api, { getErrorMessage } from "./api/client.js";
import { collections, heroImage } from "./data/products.js";
import { useShop } from "./context/ShopContext.jsx";
import { CartLine, money, ProductGrid } from "./components/Storefront.jsx";
import { resolveImageUrl } from "./utils/imageUrl.js";

const reviews = [
  { name: "Ananya S.", initials: "AS", product: "Rose No. 01", text: "The prettiest, softest rose. I wore it to a wedding and got asked about it all evening.", rating: 5 },
  { name: "Mira K.", initials: "MK", product: "Velvet Oud", text: "Warm, elegant, and never overpowering. The kind of fragrance that feels like you.", rating: 5 },
  { name: "Ishita R.", initials: "IR", product: "Petal & Pear", text: "My everyday signature. Fresh enough for daytime, with such a lovely lingering finish.", rating: 5 }
];

export function HomePage() {
  const { products, addToCart } = useShop();
  const [quickView, setQuickView] = useState(null);
  const bestsellers = [...products].sort((a, b) => (a.popularity || 99) - (b.popularity || 99)).slice(0, 4);
  return <>
    <section className="home-hero">
      <img className="home-hero-background" src="https://dwnodl2aoy4t5.cloudfront.net/uploads/products/noir-blue.webp" alt="" aria-hidden="true" loading="eager" fetchPriority="high" />
      <div className="home-hero-copy">
        <h1>Discover your<br /><em>signature scent.</em></h1>
        <p>Elegance in every drop. A fragrance that defines you.</p>
        <div className="hero-actions"><Link className="button button-dark" to="/shop">Shop now <FiArrowRight /></Link></div>
      </div>
    </section>

    <section className="section collections-section" id="collections">
      <div className="section-title-row"><div><span className="eyebrow">Consider this your invitation</span><h2>Collections to fall for</h2></div><Link className="underlined-link" to="/shop">Explore all <FiArrowRight /></Link></div>
      <div className="collection-grid">{collections.map((collection, index) => <Link className={`collection-card collection-card-${index + 1}`} to={`/shop?category=${encodeURIComponent(collection.category)}`} key={collection.title}>
        <img src={collection.image} alt={`${collection.title} perfumes`} loading="lazy" /><div className="collection-card-copy"><span>0{index + 1} · MAHIRASH</span><h3>{collection.title}</h3><p>{collection.description}</p><span className="collection-link">Explore collection <FiArrowRight /></span></div>
      </Link>)}</div>
    </section>

    <section className="section bestsellers-section">
      <div className="center-heading"><span className="eyebrow">The ones you come back to</span><h2>Beloved, bottled.</h2><p>Meet the fragrances already making memories.</p></div>
      <ProductGrid products={bestsellers} onQuickView={setQuickView} />
      <div className="center-action"><Link className="button button-outline" to="/shop?sort=popular">Shop all best sellers <FiArrowRight /></Link></div>
    </section>

    <section className="section video-section" id="films">
      <div className="center-heading"><span className="eyebrow">Mahirash · In motion</span><h2>A fragrance, captured.</h2><p>Take a closer look at Mahirash.</p></div>
      <div className="video-grid">
        <article className="video-card">
          <video controls playsInline preload="none" aria-label="Mahirash fragrance film 1">
            <source src="/videos/mahirash-film-01.mp4" type="video/mp4" />
            Your browser does not support embedded videos.
          </video>
          <div className="video-card-copy"><span className="eyebrow">01 · MAHIRASH</span><h3>The fragrance ritual</h3></div>
        </article>
        <article className="video-card">
          <video controls playsInline preload="none" aria-label="Mahirash fragrance film 2">
            <source src="/videos/mahirash-film-02.mp4" type="video/mp4" />
            Your browser does not support embedded videos.
          </video>
          <div className="video-card-copy"><span className="eyebrow">02 · MAHIRASH</span><h3>A scent to remember</h3></div>
        </article>
      </div>
    </section>

    <section className="promo-band">
      <div className="promo-art"><img src={resolveImageUrl(products[2]?.image || heroImage)} alt="Mahirash fragrance in a soft pink setting" loading="lazy" /></div>
      <div className="promo-copy"><span className="eyebrow">A gift to yourself</span><h2>A little luxury,<br /><em>every day.</em></h2><p>Find the fragrance that makes every moment unforgettable.</p><Link className="button button-dark" to="/shop">Explore now <FiArrowRight /></Link></div>
    </section>

    <section className="section why-section" id="about">
      <div className="center-heading"><span className="eyebrow">The Mahirash difference</span><h2>Made to feel like you.</h2></div>
      <div className="feature-grid">
        <Feature icon={<span className="feature-monogram">M</span>} title="Premium compositions" text="Thoughtful blends, made with ingredients chosen for their beauty and character." />
        <Feature icon={<span className="feature-monogram">✳</span>} title="Long-lasting scents" text="Beautifully balanced fragrances that stay with you from first light to last." />
        <Feature icon={<FiShield />} title="Secure payments" text="Your details stay protected at every step of your shopping experience." />
        <Feature icon={<FiTruck />} title="Fast, careful delivery" text="Every order is wrapped with care and sent safely to your door." />
      </div>
    </section>

    <section className="review-section">
      <div className="center-heading"><span className="eyebrow">A few kind words</span><h2>Love, in their own words.</h2></div>
      <div className="review-grid">{reviews.map(review => <article className="review-card" key={review.name}><div className="stars" aria-label={`${review.rating} out of 5 stars`}>★★★★★</div><p>“{review.text}”</p><div className="review-author"><span className="review-initials">{review.initials}</span><div><strong>{review.name}</strong><span>Wears {review.product}</span></div><FiCheck className="verified-icon" aria-label="Verified customer" /></div></article>)}</div>
    </section>

    <Newsletter />
    {quickView && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setQuickView(null); }}><section className="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="home-quick-view"><button className="modal-close icon-button" onClick={() => setQuickView(null)} aria-label="Close">×</button><img src={resolveImageUrl(quickView.image)} alt={quickView.name} /><div className="quick-view-copy"><span className="eyebrow">{quickView.category}</span><h2 id="home-quick-view">{quickView.name}</h2><p>{quickView.description}</p><strong className="quick-view-price">{money(quickView.price)}</strong><button className="button button-dark" onClick={() => { addToCart(quickView); setQuickView(null); }}>Add to bag</button><Link className="underlined-link" to={`/product/${quickView._id}`} onClick={() => setQuickView(null)}>Full fragrance details <FiArrowRight /></Link></div></section></div>}
  </>;
}

function Feature({ icon, title, text }) {
  return <article className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article>;
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function submit(event) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    api.post("/newsletter", { email }).then(({ data }) => {
      setMessage(data.message);
      setEmail("");
    }).catch(requestError => {
      setError(getErrorMessage(requestError));
    }).finally(() => setBusy(false));
  }
  return <section className="newsletter-section"><span className="eyebrow">A little note from us</span><h2>Stay in the world<br />of fragrance.</h2><p>Subscribe for new arrivals, exclusive offers and a little scent inspiration.</p><form className="newsletter-form" onSubmit={submit}><input aria-label="Email address" type="email" placeholder="Your email address" value={email} onChange={event => setEmail(event.target.value)} required /><button className="button button-dark" type="submit" disabled={busy}>{busy ? "One moment…" : <>Subscribe <FiArrowRight /></>}</button></form><span className="newsletter-message" aria-live="polite">{message || error}</span></section>;
}

export function ShopPage() {
  const { products } = useShop();
  const [params, setParams] = useSearchParams();
  const [quickView, setQuickView] = useState(null);
  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const price = params.get("price") || "";
  const brand = params.get("brand") || "";
  const gender = params.get("gender") || "";
  const sort = params.get("sort") || "popular";
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  const shown = useMemo(() => {
    const filtered = products.filter(product => {
      const query = search.trim().toLowerCase();
      const matchesSearch = !query || [product.name, product.category, product.brand, product.description, ...(Object.values(product.notes || {}).flat())].join(" ").toLowerCase().includes(query);
      const matchesPrice = !price || (price === "under-6000" ? product.price < 6000 : price === "6000-8000" ? product.price >= 6000 && product.price <= 8000 : product.price > 8000);
      return matchesSearch && (!category || product.category === category) && matchesPrice && (!brand || product.brand === brand) && (!gender || product.gender === gender);
    });
    return filtered.sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : sort === "newest" ? Number(b.isNewArrival) - Number(a.isNewArrival) : (a.popularity || 99) - (b.popularity || 99));
  }, [products, search, category, price, brand, gender, sort]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  }
  function submitSearch(event) { event.preventDefault(); updateParam("search", searchInput); }
  function clearFilters() { setSearchParams({}); setSearchInput(""); }

  return <main className="page-main shop-page">
    <div className="page-banner shop-banner"><span className="eyebrow">The Mahirash fragrance house</span><h1>Find your fragrance.</h1><p>Eight thoughtful compositions. One that feels like you.</p></div>
    <section className="section shop-content">
      <div className="shop-topline"><p><strong>{shown.length}</strong> fragrances <span>{search && `for “${search}”`}</span></p><label>Sort by <select value={sort} onChange={event => updateParam("sort", event.target.value)}><option value="popular">Popularity</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      <div className="shop-layout">
        <aside className="shop-filters">
          <div className="filter-heading"><h2>Refine your scent</h2><button onClick={clearFilters}>Clear all</button></div>
          <form className="filter-search" onSubmit={submitSearch}><input aria-label="Search products" placeholder="Search fragrances..." value={searchInput} onChange={event => setSearchInput(event.target.value)} /><button aria-label="Search"><span>⌕</span></button></form>
          <FilterSelect label="Fragrance family" value={category} onChange={value => updateParam("category", value)} options={["Floral", "Luxury", "Oud", "Everyday", "Woody"]} />
          <FilterSelect label="Price range" value={price} onChange={value => updateParam("price", value)} options={[["under-6000", "Under ₹6,000"], ["6000-8000", "₹6,000 – ₹8,000"], ["over-8000", "Above ₹8,000"]]} />
          <FilterSelect label="Brand" value={brand} onChange={value => updateParam("brand", value)} options={["Mahirash"]} />
          <FilterSelect label="For" value={gender} onChange={value => updateParam("gender", value)} options={["Women", "Men", "Unisex"]} />
          <div className="filter-note"><FiMapPin /><span>Thoughtfully composed, delivered with care across India.</span></div>
        </aside>
        <ProductGrid products={shown} onQuickView={setQuickView} />
      </div>
    </section>
    {quickView && <QuickProduct product={quickView} onClose={() => setQuickView(null)} />}
  </main>;
}

function FilterSelect({ label, value, onChange, options }) {
  return <label className="filter-field"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)}><option value="">All {label.toLowerCase()}</option>{options.map(option => Array.isArray(option) ? <option value={option[0]} key={option[0]}>{option[1]}</option> : <option value={option} key={option}>{option}</option>)}</select></label>;
}

function QuickProduct({ product, onClose }) {
  const { addToCart } = useShop();
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><section className="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="quick-product-title"><button className="modal-close icon-button" onClick={onClose} aria-label="Close"><span>×</span></button><img src={resolveImageUrl(product.image)} alt={product.name} /><div className="quick-view-copy"><span className="eyebrow">{product.category} · {product.gender}</span><h2 id="quick-product-title">{product.name}</h2><p>★ {Number(product.rating || 4.8).toFixed(1)} ({product.reviewCount || 0} reviews)</p><p>{product.description}</p><strong className="quick-view-price">{money(product.price)}</strong><button className="button button-dark" onClick={() => { addToCart(product); onClose(); }}>Add to bag</button><Link className="underlined-link" to={`/product/${product._id}`} onClick={onClose}>Full fragrance details <FiArrowRight /></Link></div></section></div>;
}

export function ProductPage() {
  const { id } = useParams();
  const { products, addToCart, wishlist, toggleWishlist } = useShop();
  const product = products.find(item => item._id === id || item.slug === id);
  const [size, setSize] = useState(50);
  const [quantity, setQuantity] = useState(1);
  const [pin, setPin] = useState("");
  const [pinMessage, setPinMessage] = useState("");
  const [added, setAdded] = useState(false);
  if (!product) return <NotFound />;
  const unitPrice = Math.round(product.price * (size === 30 ? .68 : size === 100 ? 1.72 : 1));
  const saved = wishlist.some(item => item._id === product._id);
  const related = products.filter(item => item._id !== product._id && (item.category === product.category || item.gender === product.gender)).slice(0, 4);
  function checkPin(event) {
    event.preventDefault();
    setPinMessage(/^[1-9][0-9]{5}$/.test(pin) ? "This PIN looks valid. Delivery typically takes 3–6 business days, subject to courier serviceability." : "Enter a valid 6-digit Indian PIN code.");
  }
  return <main className="page-main detail-page">
    <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></div>
    <section className="detail-layout"><div className="detail-image"><img src={resolveImageUrl(product.image)} alt={`${product.name} eau de parfum bottle`} /><span className="detail-image-caption">MAHIRASH · PARFUMS</span></div>
      <div className="detail-copy"><span className="eyebrow">{product.category} · {product.gender} fragrance</span><h1>{product.name}</h1><div className="detail-rating"><span>★★★★★</span> {Number(product.rating || 4.8).toFixed(1)} <a href="#reviews">({product.reviewCount || 0} reviews)</a></div>
        <div className="detail-price">{money(unitPrice)}{product.originalPrice > product.price && size === 50 && <del>{money(product.originalPrice)}</del>}</div>
        <p className="detail-description">{product.description}</p>
        <div className="detail-choice"><div className="choice-heading"><span>Choose your size</span><span>EAU DE PARFUM</span></div><div className="size-options">{[30, 50, 100].map(ml => <button key={ml} className={size === ml ? "selected" : ""} onClick={() => setSize(ml)}>{ml} ml<span>{money(Math.round(product.price * (ml === 30 ? .68 : ml === 100 ? 1.72 : 1)))}</span></button>)}</div></div>
        <div className="purchase-controls"><div className="quantity-control quantity-large"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>+</button></div><button className="button button-dark detail-add" onClick={() => { addToCart({ ...product, price: unitPrice }, quantity, size); setAdded(true); window.setTimeout(() => setAdded(false), 2000); }}>{added ? <><FiCheck /> Added to bag</> : <>Add to bag · {money(unitPrice * quantity)}</>}</button><button className={`wishlist-button detail-wishlist ${saved ? "is-saved" : ""}`} onClick={() => toggleWishlist(product)} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}><FiHeart /></button></div>
        <button className="button button-rose buy-now-button" onClick={() => { addToCart({ ...product, price: unitPrice }, quantity, size); window.location.href = "/checkout"; }}>Buy now</button>
        <form className="pin-checker" onSubmit={checkPin}><label htmlFor="pin-code">Check delivery to your PIN code</label><div><FiMapPin /><input id="pin-code" inputMode="numeric" maxLength="6" placeholder="Enter 6-digit PIN" value={pin} onChange={event => { setPin(event.target.value.replace(/\D/g, "")); setPinMessage(""); }} /><button type="submit">Check</button></div><p aria-live="polite">{pinMessage || "Free delivery on orders over ₹8,000."}</p></form>
        <div className="detail-promises"><span><FiTruck /> Carefully packed &amp; delivered</span><span><FiShield /> Safe, secure checkout</span></div>
      </div>
    </section>
    <section className="section notes-section"><div className="center-heading"><span className="eyebrow">The fragrance story</span><h2>Notes that stay with you.</h2><p>{product.description}</p></div><div className="notes-grid">{[["Top notes", product.notes?.top], ["Heart notes", product.notes?.heart], ["Base notes", product.notes?.base]].map(([label, notes]) => <article key={label}><span>{label}</span><h3>{notes || "A beautiful blend"}</h3><i /></article>)}</div></section>
    <section className="detail-specs"><span className="eyebrow">The details</span><h2>Considered, down to the last drop.</h2><dl><div><dt>Concentration</dt><dd>Eau de Parfum</dd></div><div><dt>Size</dt><dd>{size} ml</dd></div><div><dt>Fragrance family</dt><dd>{product.category}</dd></div><div><dt>Made for</dt><dd>{product.gender}</dd></div></dl></section>
    <section className="section customer-reviews" id="reviews"><div className="center-heading"><span className="eyebrow">Kind words</span><h2>Worn, loved, remembered.</h2></div><div className="review-grid">{reviews.map(review => <article className="review-card" key={review.name}><div className="stars">{"★".repeat(review.rating)}</div><p>“{review.text}”</p><div className="review-author"><span className="review-initials">{review.initials}</span><div><strong>{review.name}</strong><span>Verified Mahirash customer</span></div><FiCheck className="verified-icon" /></div></article>)}</div></section>
    <section className="section related-section"><div className="section-title-row"><div><span className="eyebrow">You may also love</span><h2>Find another favorite.</h2></div><Link className="underlined-link" to="/shop">Shop all <FiArrowRight /></Link></div><ProductGrid products={related} /></section>
  </main>;
}

export function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart } = useShop();
  const [coupon, setCoupon] = useState("");
  const [couponState, setCouponState] = useState("");
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const discount = couponState === "MAHIRASH10" ? Math.round(subtotal * .1) : 0;
  const delivery = subtotal === 0 || subtotal - discount >= 8000 ? 0 : 99;
  return <main className="page-main cart-page">
    <div className="page-banner"><span className="eyebrow">Almost yours</span><h1>Your shopping bag.</h1><p>Beautiful things, thoughtfully chosen.</p></div>
    <section className="section cart-page-content"><div className="cart-page-heading"><h2>Your bag <span>({cart.reduce((sum, item) => sum + item.quantity, 0)} items)</span></h2><Link to="/shop" className="underlined-link">Continue shopping <FiArrowRight /></Link></div>
      {cart.length ? <div className="cart-page-layout"><div className="cart-page-lines">{cart.map(item => <CartLine key={item.id} item={item} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />)}<div className="delivery-progress">{subtotal >= 8000 ? "Your delivery is on us. Lovely choice." : `Add ${money(8000 - subtotal)} more for complimentary delivery.`}</div></div>
        <aside className="order-summary"><span className="eyebrow">A little summary</span><h2>Order total</h2><form className="coupon-form" onSubmit={event => { event.preventDefault(); setCouponState(coupon.trim().toUpperCase() === "MAHIRASH10" ? "MAHIRASH10" : "invalid"); }}><input placeholder="Discount code" aria-label="Discount code" value={coupon} onChange={event => setCoupon(event.target.value)} /><button type="submit">Apply</button></form><p className={`coupon-message ${couponState === "invalid" ? "error-text" : ""}`}>{couponState === "MAHIRASH10" ? "10% discount applied." : couponState === "invalid" ? "That code isn't valid. Try MAHIRASH10." : "Try MAHIRASH10 for 10% off."}</p><SummaryRow label="Subtotal" value={money(subtotal)} /><SummaryRow label="Delivery" value={delivery ? money(delivery) : "Complimentary"} /><SummaryRow label="Discount" value={discount ? `−${money(discount)}` : "—"} /><div className="summary-total"><span>Total</span><strong>{money(subtotal - discount + delivery)}</strong></div><Link className="button button-dark full-button" to="/checkout">Continue to checkout <FiArrowRight /></Link><p className="checkout-assurance"><FiShield /> Secure checkout · Prices include applicable taxes</p><button className="clear-cart" onClick={clearCart}>Empty bag</button></aside></div> : <div className="empty-state cart-empty"><span className="empty-state-icon">♡</span><h3>Your bag is taking a little breather.</h3><p>Find the scent that feels like you.</p><Link className="button button-dark" to="/shop">Explore fragrances <FiArrowRight /></Link></div>}
    </section>
  </main>;
}

function SummaryRow({ label, value }) { return <div className="summary-row"><span>{label}</span><span>{value}</span></div>; }

export function CheckoutPage() {
  const { cart, clearCart, apiStatus, paymentsAvailable, setToast } = useShop();
  const [coupon, setCoupon] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const discount = coupon.trim().toUpperCase() === "MAHIRASH10" ? Math.round(subtotal * .1) : 0;
  const shipping = subtotal - discount >= 8000 ? 0 : 99;
  async function submitOrder(event) {
    event.preventDefault();
    if (!cart.length) return setError("Your bag is empty. Add a fragrance before checking out.");
    if (apiStatus === "online" && !localStorage.getItem("mahirash-token")) {
      navigate("/login?next=/checkout");
      return;
    }
    setSubmitting(true); setError("");
    const form = new FormData(event.currentTarget);
    const order = {
      items: cart.map(item => ({ product: item.productId, quantity: item.quantity, size: item.size })),
      shippingAddress: Object.fromEntries(["name", "email", "phone", "address", "city", "state", "postalCode"].map(key => [key, form.get(key)])),
      paymentMethod: form.get("paymentMethod"),
      coupon
    };
    try {
      const { data } = await api.post("/orders", order);
      if (order.paymentMethod === "razorpay") {
        if (!paymentsAvailable) {
          setError("Online payments are not enabled for this store. Choose Cash on Delivery or configure Razorpay test credentials.");
          return;
        }
        await openRazorpay(data.order, order.shippingAddress, navigate, clearCart, setToast, setError);
        return;
      }
      clearCart();
      setToast(`Thank you — your order ${data.order.orderNumber} is confirmed.`);
      navigate("/account");
    } catch (requestError) {
      if (apiStatus === "demo") {
        clearCart();
        setToast("Demo order complete. Connect the API and MongoDB to process real orders.");
        navigate("/");
      } else setError(getErrorMessage(requestError));
    } finally { setSubmitting(false); }
  }
  return <main className="page-main checkout-page"><div className="page-banner"><span className="eyebrow">The final lovely detail</span><h1>Delivery, please.</h1><p>Your fragrance is nearly home.</p></div>
    <section className="section checkout-layout"><form className="checkout-form" onSubmit={submitOrder}><span className="eyebrow">01 · Delivery details</span><h2>Where shall we send it?</h2><div className="form-grid"><Field label="Full name" name="name" autoComplete="name" required /><Field label="Email address" name="email" type="email" autoComplete="email" required /><Field label="Phone number" name="phone" type="tel" autoComplete="tel" minLength="10" maxLength="13" required /><Field label="PIN code" name="postalCode" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength="6" required /><Field label="Address" name="address" autoComplete="street-address" className="field-span" required /><Field label="City" name="city" autoComplete="address-level2" required /><Field label="State" name="state" autoComplete="address-level1" required /></div>
      <span className="eyebrow payment-eyebrow">02 · Payment</span><h2>Choose how to pay.</h2><label className="payment-option"><input type="radio" name="paymentMethod" value="cod" defaultChecked /><span><strong>Cash on delivery</strong><small>Pay when your Mahirash order arrives.</small></span><i>COD</i></label>      <label className={`payment-option ${!paymentsAvailable ? "disabled-payment" : ""}`}><input type="radio" name="paymentMethod" value="razorpay" disabled={!paymentsAvailable} /><span><strong>UPI / Card / Net banking</strong><small>{paymentsAvailable ? "Secure online payment with Razorpay." : "Available when Razorpay test credentials are configured."}</small></span><i>RAZORPAY</i></label>
      {error && <div className="form-error" role="alert">{error}</div>}<button type="submit" className="button button-dark full-button" disabled={submitting}>{submitting ? "Placing your order…" : <>Place your order <FiArrowRight /></>}</button><p className="checkout-assurance"><FiShield /> Secure checkout · Your information is protected.</p>
    </form>
    <aside className="checkout-summary"><span className="eyebrow">Your selection</span><h2>Order summary</h2>{cart.map(item => <div className="checkout-line" key={item.id}><img src={resolveImageUrl(item.image)} alt="" /><span>{item.name}<small>{item.size} ml × {item.quantity}</small></span><strong>{money(item.price * item.quantity)}</strong></div>)}<label className="coupon-inline">Coupon code<input placeholder="MAHIRASH10" value={coupon} onChange={event => setCoupon(event.target.value)} /></label>{coupon && !discount && <p className="error-text small-error">Use MAHIRASH10 for 10% off.</p>}<SummaryRow label="Subtotal" value={money(subtotal)} /><SummaryRow label="Delivery" value={shipping ? money(shipping) : "Complimentary"} />{discount > 0 && <SummaryRow label="Discount" value={`−${money(discount)}`} />}<div className="summary-total"><span>Total</span><strong>{money(subtotal - discount + shipping)}</strong></div><p className="checkout-assurance"><FiTruck /> Free delivery on orders over ₹8,000.</p></aside>
    </section>
  </main>;
}

async function openRazorpay(order, address, navigate, clearCart, setToast, setError) {
  try {
    if (!window.Razorpay) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = resolve;
        script.onerror = () => reject(new Error("Secure payment checkout could not be loaded."));
        document.body.appendChild(script);
      });
    }
    const { data } = await api.post(`/payments/razorpay/${order._id}`);
    const checkout = new window.Razorpay({
      key: data.keyId,
      order_id: data.razorpayOrderId,
      amount: data.amount,
      currency: data.currency,
      name: "Mahirash",
      description: `Fragrance order ${order.orderNumber}`,
      prefill: { name: address.name, email: address.email, contact: address.phone },
      theme: { color: "#d99aaa" },
      handler: async response => {
        try {
          await api.post("/payments/razorpay/verify", { ...response, orderId: order._id });
          clearCart();
          setToast(`Payment received. Order ${order.orderNumber} is confirmed.`);
          navigate("/account");
        } catch (error) { setError(getErrorMessage(error)); }
      },
      modal: { ondismiss: () => setError("Payment wasn't completed. Your order is still awaiting payment.") }
    });
    checkout.open();
  } catch (error) { setError(getErrorMessage(error)); }
}

function Field({ label, name, className = "", ...props }) { return <label className={`form-field ${className}`}><span>{label}</span><input name={name} placeholder={label} {...props} /></label>; }

export function WishlistPage() {
  const { wishlist } = useShop();
  return <main className="page-main"><div className="page-banner"><span className="eyebrow">Saved with love</span><h1>Your wishlist.</h1><p>A place for the scents you’re thinking about.</p></div><section className="section"><ProductGrid products={wishlist} /></section></main>;
}

export function AuthPage() {
  const location = useLocation();
  const [mode, setMode] = useState(location.pathname === "/register" ? "register" : "login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  useEffect(() => setMode(location.pathname === "/register" ? "register" : "login"), [location.pathname]);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const { data } = await api.post(`/auth/${mode}`, body);
      localStorage.setItem("mahirash-token", data.token);
      localStorage.setItem("mahirash-user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("mahirash:auth"));
      navigate(params.get("next") || "/account");
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  }
  return <main className="page-main auth-page"><section className="auth-card"><span className="eyebrow">The Mahirash circle</span><h1>{mode === "login" ? "Welcome back." : "Come on in."}</h1><p>{mode === "login" ? "Your favorite fragrances are right where you left them." : "Create an account to keep your favorites close."}</p><form onSubmit={submit}>{mode === "register" && <Field label="Your name" name="name" autoComplete="name" minLength="2" required />}<Field label="Email address" name="email" type="email" autoComplete="email" required /><Field label="Password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength="8" required />{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-dark full-button" disabled={busy}>{busy ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}</button></form><p className="auth-switch">{mode === "login" ? "New to Mahirash?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>{mode === "login" && <Link className="forgot-link" to="/forgot-password">Forgot your password?</Link>}</section></main>;
}

export function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    const email = new FormData(event.currentTarget).get("email");
    try { setMessage((await api.post("/auth/forgot-password", { email })).data.message); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  }
  return <main className="page-main auth-page"><section className="auth-card"><span className="eyebrow">A fresh start</span><h1>Forgot your password?</h1><p>Enter your account email and we’ll send a secure reset link if password reset is configured.</p><form onSubmit={submit}><Field label="Email address" name="email" type="email" required />{error && <div className="form-error" role="alert">{error}</div>}{message && <div className="form-success" role="status">{message}</div>}<button className="button button-dark full-button" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button></form><Link className="forgot-link" to="/login">Back to sign in</Link></section></main>;
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    const password = new FormData(event.currentTarget).get("password");
    try {
      const { data } = await api.post("/auth/reset-password", { email: params.get("email"), token: params.get("token"), password });
      setMessage(data.message);
      window.setTimeout(() => navigate("/login"), 1300);
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  }
  return <main className="page-main auth-page"><section className="auth-card"><span className="eyebrow">A fresh start</span><h1>Choose a new password.</h1><p>Make it at least 8 characters. Your reset link expires after 30 minutes.</p><form onSubmit={submit}><Field label="New password" name="password" type="password" minLength="8" required />{error && <div className="form-error" role="alert">{error}</div>}{message && <div className="form-success" role="status">{message}</div>}<button className="button button-dark full-button" disabled={busy}>{busy ? "Updating…" : "Reset password"}</button></form></section></main>;
}

export function AccountPage() {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("mahirash-user") || "null"); } catch { return null; } });
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [addressOpen, setAddressOpen] = useState(false);
  const [addressBusy, setAddressBusy] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem("mahirash-token")) return;
    Promise.all([api.get("/auth/me"), api.get("/orders/mine")]).then(([profile, orderResult]) => {
      setUser(profile.data.user); localStorage.setItem("mahirash-user", JSON.stringify(profile.data.user)); setOrders(orderResult.data.orders || []);
    }).catch(requestError => setError(getErrorMessage(requestError)));
  }, []);
  function logout() { localStorage.removeItem("mahirash-token"); localStorage.removeItem("mahirash-user"); window.dispatchEvent(new Event("mahirash:auth")); setUser(null); setOrders([]); }
  async function addAddress(event) {
    event.preventDefault(); setAddressBusy(true); setError("");
    const form = event.currentTarget;
    const address = Object.fromEntries(new FormData(form));
    try {
      const { data } = await api.post("/auth/addresses", address);
      setUser(current => {
        const next = { ...current, addresses: data.addresses };
        localStorage.setItem("mahirash-user", JSON.stringify(next));
        return next;
      });
      setAddressOpen(false);
      form.reset();
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setAddressBusy(false); }
  }
  async function removeAddress(id) {
    try {
      const { data } = await api.delete(`/auth/addresses/${id}`);
      setUser(current => {
        const next = { ...current, addresses: data.addresses };
        localStorage.setItem("mahirash-user", JSON.stringify(next));
        return next;
      });
    } catch (requestError) { setError(getErrorMessage(requestError)); }
  }
  if (!localStorage.getItem("mahirash-token")) return <main className="page-main auth-page"><section className="auth-card"><span className="eyebrow">A little more personal</span><h1>Your Mahirash.</h1><p>Sign in to find your orders, saved addresses and favorite fragrances.</p><Link className="button button-dark full-button" to="/login">Sign in or create an account</Link></section></main>;
  return <main className="page-main account-page"><div className="page-banner"><span className="eyebrow">The Mahirash circle</span><h1>Hello, {user?.name?.split(" ")[0] || "fragrance lover"}.</h1><p>Your fragrances and orders, all in one place.</p></div><section className="section account-content"><div className="account-heading"><div><span className="eyebrow">Your account</span><h2>{user?.name || "Your profile"}</h2><p>{user?.email}</p></div><button className="button button-outline" onClick={logout}>Sign out</button></div>{error && <div className="form-error">{error}</div>}<div className="account-section-heading"><h2>Your orders</h2><span>{orders.length} orders</span></div>{orders.length ? <div className="order-list">{orders.map(order => <article className="order-card" key={order._id}><div><span className="eyebrow">Order {order.orderNumber}</span><p>{new Date(order.createdAt).toLocaleDateString("en-IN")} · {order.items.length} items</p></div><span className="order-status">{order.status}</span><strong>{money(order.total)}</strong></article>)}</div> : <div className="empty-state"><span className="empty-state-icon">✳</span><h3>No orders just yet.</h3><p>Your next favorite is waiting to be found.</p><Link to="/shop" className="button button-dark">Explore fragrances</Link></div>}<div className="account-section-heading address-section-heading"><h2>Saved addresses</h2><button className="underlined-link address-add-button" onClick={() => setAddressOpen(!addressOpen)}>{addressOpen ? "Close" : "Add address"}</button></div>{addressOpen && <form className="admin-product-form address-form" onSubmit={addAddress}><Field label="Recipient name" name="name" required /><Field label="Phone number" name="phone" type="tel" required /><Field label="Street address" name="address" className="field-span" required /><Field label="City" name="city" required /><Field label="State" name="state" required /><Field label="PIN code" name="postalCode" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength="6" required /><button className="button button-dark" disabled={addressBusy}>{addressBusy ? "Saving…" : "Save address"}</button></form>}{user?.addresses?.length ? user.addresses.map(address => <article className="saved-address" key={address._id}><div><strong>{address.name} {address.isDefault && <span>Default</span>}</strong><p>{address.address}, {address.city}, {address.state} {address.postalCode}</p><small>{address.phone}</small></div><button className="remove-link" onClick={() => removeAddress(address._id)}>Remove</button></article>) : <p className="muted-copy">No saved addresses yet.</p>}</section></main>;
}

export function AdminPage() {
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("overview");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [busy, setBusy] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [notice, setNotice] = useState("");

  async function loadAdmin() {
    try {
      const [overviewResponse, orderResponse, productResponse] = await Promise.all([api.get("/admin/overview"), api.get("/admin/orders"), api.get("/admin/products")]);
      setOverview(overviewResponse.data); setOrders(orderResponse.data.orders); setProducts(productResponse.data.products); setError("");
    } catch (requestError) { setError(getErrorMessage(requestError)); }
  }
  useEffect(() => { loadAdmin(); }, []);
  async function changeTab(nextTab) {
    setTab(nextTab);
    if (nextTab === "customers" && !customers.length) {
      try { setCustomers((await api.get("/admin/customers")).data.customers); }
      catch (requestError) { setError(getErrorMessage(requestError)); }
    }
  }
  async function updateOrder(id, status) {
    try { await api.patch(`/admin/orders/${id}`, { status }); await loadAdmin(); setNotice("Order status updated."); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
  }
  async function createProduct(event) {
    event.preventDefault(); setBusy(true); setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    body.price = Number(body.price); body.stock = Number(body.stock);
    body.image = uploadedImage?.key || body.image || editingProduct?.image || heroImage;
    if (uploadedImage) {
      body.imageContentType = uploadedImage.contentType;
      body.imageSize = uploadedImage.size;
    } else if (editingProduct && body.image === editingProduct.image) {
      body.imageContentType = editingProduct.imageContentType;
      body.imageSize = editingProduct.imageSize;
    } else {
      delete body.imageContentType;
      delete body.imageSize;
    }
    try {
      if (editingProduct) {
        await api.patch(`/admin/products/${editingProduct._id}`, body);
        setNotice("Fragrance details updated.");
      } else {
        await api.post("/admin/products", body);
        setNotice("Fragrance added to the catalog.");
      }
      setFormOpen(false); setEditingProduct(null); setUploadedImage(null); await loadAdmin();
    }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  }
  async function uploadImage(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const supportedTypes = ["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"];
    if (!supportedTypes.includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError("Choose a JPEG, PNG, WebP, GIF, or AVIF image under 8 MB.");
      input.value = "";
      return;
    }
    setImageUploading(true); setError("");
    try {
      const upload = new FormData();
      upload.append("image", file);
      const { data } = await api.post("/admin/products/upload", upload, { timeout: 60000 });
      setUploadedImage(data.image);
      setNotice("Image uploaded. Save the fragrance to keep it.");
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setImageUploading(false); input.value = ""; }
  }
  async function deleteProduct(id) {
    if (!window.confirm("Remove this fragrance from the catalog?")) return;
    try { await api.delete(`/admin/products/${id}`); await loadAdmin(); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
  }
  if (!localStorage.getItem("mahirash-token")) return <Navigate to="/login?next=/admin" replace />;
  return <main className="page-main admin-page"><div className="page-banner"><span className="eyebrow">Mahirash · Private</span><h1>Studio dashboard.</h1><p>Manage your fragrance house.</p></div><section className="section admin-content">{error && <div className="form-error" role="alert">{error}</div>}{notice && <div className="form-success" role="status">{notice}</div>}<nav className="admin-tabs">{["overview", "products", "orders", "customers"].map(item => <button className={tab === item ? "active" : ""} onClick={() => changeTab(item)} key={item}>{item}</button>)}</nav>
    {tab === "overview" && <>{overview ? <div className="admin-stat-grid">{[["Total sales", money(overview.totalSales)], ["Orders", overview.totalOrders], ["Customers", overview.totalCustomers], ["Products", overview.totalProducts]].map(([label, value]) => <article className="admin-stat" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div> : !error && <p className="loading-message">Gathering your store overview…</p>}{products.some(product => product.stock <= 5) && <div className="form-error" role="status">Low stock alert: {products.filter(product => product.stock <= 5).map(product => `${product.name} (${product.stock})`).join(", ")}</div>}<div className="admin-panel"><h2>Recent orders</h2><AdminOrders orders={orders.slice(0, 5)} onStatusChange={updateOrder} /></div></>}
    {tab === "products" && <div className="admin-panel"><div className="admin-panel-title"><h2>Product catalog</h2><button className="button button-dark" onClick={() => { setEditingProduct(null); setUploadedImage(null); setFormOpen(!formOpen); }}>{formOpen ? "Close form" : "Add fragrance"}</button></div>{formOpen && <form className="admin-product-form" onSubmit={createProduct}><Field label="Product name" name="name" defaultValue={editingProduct?.name || ""} required /><label className="form-field"><span>Category</span><select name="category" defaultValue={editingProduct?.category || "Floral"}><option>Floral</option><option>Luxury</option><option>Oud</option><option>Everyday</option><option>Woody</option></select></label><label className="form-field"><span>Gender</span><select name="gender" defaultValue={editingProduct?.gender || "Unisex"}><option>Unisex</option><option>Women</option><option>Men</option></select></label><Field label="Price (INR)" name="price" type="number" min="1" defaultValue={editingProduct?.price || ""} required /><Field label="Stock" name="stock" type="number" min="0" defaultValue={editingProduct?.stock ?? ""} required /><Field label="Image URL (optional)" name="image" type="url" /><label className="form-field"><span>Upload image to S3</span><input type="file" accept="image/avif,image/gif,image/jpeg,image/png,image/webp" onChange={uploadImage} /></label>{imageUploading && <span className="muted-copy">Uploading image…</span>}{uploadedImage && <span className="form-success">Image ready to save.</span>}<Field label="Description" name="description" className="field-span" defaultValue={editingProduct?.description || ""} required /><button className="button button-dark" disabled={busy || imageUploading}>{busy ? "Saving…" : editingProduct ? "Update fragrance" : "Save fragrance"}</button></form>}{products.some(product => product.stock <= 5) && <div className="form-error" role="status">Low stock: {products.filter(product => product.stock <= 5).map(product => `${product.name} (${product.stock})`).join(", ")}</div>}<div className="admin-product-list">{products.map(product => <div className="admin-product-row" key={product._id}><img src={resolveImageUrl(product.image)} alt="" /><span>{product.name}<small>{product.category} · {product.stock} in stock</small></span><strong>{money(product.price)}</strong><button className="remove-link" onClick={() => { setEditingProduct(product); setUploadedImage(null); setFormOpen(true); }}>Edit</button><button className="remove-link" onClick={() => deleteProduct(product._id)}>Delete</button></div>)}</div></div>}
    {tab === "orders" && <div className="admin-panel"><h2>All orders</h2><AdminOrders orders={orders} onStatusChange={updateOrder} /></div>}
    {tab === "customers" && <div className="admin-panel"><h2>Customer list</h2>{customers.length ? customers.map(customer => <div className="customer-row" key={customer._id}><span className="review-initials">{customer.name?.[0]}</span><span>{customer.name}<small>{customer.email}</small></span><span>{customer.orderCount} orders</span></div>) : <p className="muted-copy">No customers found yet.</p>}</div>}
  </section></main>;
}

function AdminOrders({ orders, onStatusChange }) {
  if (!orders.length) return <p className="muted-copy">No orders to show yet.</p>;
  return <div className="admin-order-list">{orders.map(order => <div className="admin-order-row" key={order._id}><span><strong>{order.orderNumber}</strong><small>{order.shippingAddress?.name || "Customer"} · {new Date(order.createdAt).toLocaleDateString("en-IN")}</small></span><strong>{money(order.total)}</strong><select value={order.status} onChange={event => onStatusChange(order._id, event.target.value)} aria-label={`Set status for ${order.orderNumber}`}>{["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map(status => <option key={status}>{status}</option>)}</select></div>)}</div>;
}

export function InfoPage({ title, text }) {
  return <main className="page-main"><div className="page-banner"><span className="eyebrow">Mahirash · Customer care</span><h1>{title}</h1><p>{text}</p></div><section className="section info-content"><h2>Here for you.</h2><p>For help with an order, delivery, or choosing a fragrance, write to <a href="mailto:hello@mahirash.com">hello@mahirash.com</a>. Our team will be delighted to help.</p><Link className="button button-dark" to="/shop">Continue exploring</Link></section></main>;
}

export function NotFound() {
  return <main className="page-main not-found"><span className="eyebrow">A little detour</span><h1>This scent trail ends here.</h1><p>Let's find our way back to something lovely.</p><Link to="/" className="button button-dark">Back to Mahirash <FiArrowRight /></Link></main>;
}
