import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client.js";
import { demoProducts } from "../data/products.js";

const ShopContext = createContext(null);
const readStored = key => {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
};

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(demoProducts);
  const [cart, setCart] = useState(() => readStored("mahirash-cart"));
  const [wishlist, setWishlist] = useState(() => readStored("mahirash-wishlist"));
  const [apiStatus, setApiStatus] = useState("connecting");
  const [paymentsAvailable, setPaymentsAvailable] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/products").then(({ data }) => {
      if (active && Array.isArray(data.products) && data.products.length) {
        setProducts(data.products);
        setApiStatus("online");
      } else if (active) {
        setApiStatus("demo");
      }
    }).catch(() => { if (active) setApiStatus("demo"); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const syncWishlist = () => {
      if (!localStorage.getItem("mahirash-token")) return;
      api.get("/auth/wishlist").then(({ data }) => {
        if (active && Array.isArray(data.products)) setWishlist(data.products);
      }).catch(() => {
        if (active) setToast("Your saved fragrances are available locally; account sync needs attention.");
      });
    };
    api.get("/health").then(({ data }) => {
      if (active) setPaymentsAvailable(Boolean(data.payments));
    }).catch(() => { if (active) setPaymentsAvailable(false); });
    syncWishlist();
    window.addEventListener("mahirash:auth", syncWishlist);
    return () => {
      active = false;
      window.removeEventListener("mahirash:auth", syncWishlist);
    };
  }, []);

  useEffect(() => localStorage.setItem("mahirash-cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("mahirash-wishlist", JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const addToCart = useCallback((product, quantity = 1, size = 50) => {
    setCart(current => {
      const id = `${product._id}-${size}`;
      const existing = current.find(item => item.id === id);
      return existing
        ? current.map(item => item.id === id ? { ...item, quantity: item.quantity + quantity } : item)
        : [...current, { id, productId: product._id, name: product.name, price: product.price, image: product.image, quantity, size }];
    });
    setToast(`${product.name} added to your bag`);
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    setCart(current => quantity <= 0
      ? current.filter(item => item.id !== id)
      : current.map(item => item.id === id ? { ...item, quantity } : item));
  }, []);
  const removeFromCart = useCallback(id => setCart(current => current.filter(item => item.id !== id)), []);
  const toggleWishlist = useCallback(product => {
    const exists = wishlist.some(item => item._id === product._id);
    const next = exists ? wishlist.filter(item => item._id !== product._id) : [...wishlist, product];
    setWishlist(next);
    setToast(exists ? "Removed from your wishlist" : "Saved to your wishlist");
    if (localStorage.getItem("mahirash-token") && apiStatus === "online") {
      api.put("/auth/wishlist", { productIds: next.map(item => item._id) }).catch(() => {
        setToast("Wishlist sync failed. Your saved items are still on this device.");
      });
    }
  }, [wishlist, apiStatus]);

  const value = useMemo(() => ({
    products, cart, wishlist, apiStatus, paymentsAvailable, toast, addToCart, updateQuantity, removeFromCart, toggleWishlist,
    clearCart: () => setCart([]), setToast
  }), [products, cart, wishlist, apiStatus, paymentsAvailable, toast, addToCart, updateQuantity, removeFromCart, toggleWishlist]);
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used within ShopProvider");
  return context;
};
