import React, { createContext, useContext, useState, useEffect } from "react";
import * as catalog from "../data/mockCatalog";
import { authAPI, productAPI } from "../services/api";

const StoreContext = createContext();

export function StoreProvider({ children }) {
  const initialProducts =
    catalog.PRODUCTS || catalog.INITIAL_PRODUCTS || catalog.default || [];
  const [products, setProducts] = useState(initialProducts);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("shopnova_cart");
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      // Automatically repair price from catalog if any item had 0
      return parsed
        .filter((i) => i && typeof i.quantity === "number")
        .map((i) => {
          const match = initialProducts.find((p) => p.id === i.id);
          const resolvedPrice = Number(
            i.price || i.discountPrice || match?.discountPrice || match?.price || 0
          );
          return { ...i, price: resolvedPrice };
        });
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem("shopnova_wishlist");
    return saved ? JSON.parse(saved) : [];
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("shopnova_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem("shopnova_orders");
    return saved ? JSON.parse(saved) : [];
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    localStorage.setItem("shopnova_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("shopnova_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) localStorage.setItem("shopnova_user", JSON.stringify(user));
    else localStorage.removeItem("shopnova_user");
  }, [user]);

  useEffect(() => {
    localStorage.setItem("shopnova_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    const token = localStorage.getItem("shopnova_token");
    if (token && !user) {
      authAPI.getProfile()
        .then((profile) => setUser(profile))
        .catch(() => {
          localStorage.removeItem("shopnova_token");
          setUser(null);
        });
    }
  }, []);

  useEffect(() => {
    productAPI.getAll()
      .then((dbProducts) => {
        if (dbProducts && dbProducts.length > 0) {
          const formatted = dbProducts.map((p) => ({
            id: p.id,
            title: p.title,
            brand: p.brand,
            category: "Electronics",
            price: Number(p.discount_price),
            discountPrice: Number(p.discount_price),
            originalPrice: Number(p.base_price),
            discount: Math.round(((p.base_price - p.discount_price) / p.base_price) * 100),
            rating: Number(p.avg_rating) || 4.5,
            reviews: p.total_reviews || 120,
            image: p.image_url,
            stock: p.stock_quantity,
            description: p.description,
            specs: p.specifications || {},
          }));
          setProducts(formatted);
        }
      })
      .catch((err) => console.log("Using local catalog fallback:", err.message));
  }, []);

  const addToCart = (product, qty = 1, variant = {}) => {
    if (!product || !product.id) return;
    const safeQty = typeof qty === "number" && !isNaN(qty) && qty > 0 ? Math.floor(qty) : 1;
    const catalogMatch = products.find((p) => p.id === product.id);
    const safePrice = Number(
      product.price ||
      product.discountPrice ||
      product.discount_price ||
      catalogMatch?.price ||
      catalogMatch?.discountPrice ||
      0
    );

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const currentQty = typeof existing.quantity === "number" ? existing.quantity : 1;
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, price: safePrice, quantity: currentQty + safeQty }
            : item
        );
      }
      return [
        ...prev,
        {
          ...catalogMatch,
          ...product,
          price: safePrice,
          quantity: safeQty,
          variant: variant && typeof variant === "object" && !variant.nativeEvent ? variant : {},
        },
      ];
    });
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((item) => item.id !== id));

  const updateCartQty = (id, qty) => {
    const safeQty = Number(qty);
    if (isNaN(safeQty) || safeQty <= 0) return removeFromCart(id);
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: safeQty } : item)));
  };

  const toggleWishlist = (product) => {
    setWishlist((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.filter((item) => item.id !== product.id)
        : [...prev, product]
    );
  };

  const isInWishlist = (productId) =>
    wishlist.some((item) => item.id === productId);

  const loginWithBackend = async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem("shopnova_token", res.access_token);
    localStorage.setItem("shopnova_refresh_token", res.refresh_token);
    setUser(res.user);
    return res.user;
  };

  const registerWithBackend = async (payload) => {
    const res = await authAPI.register(payload);
    localStorage.setItem("shopnova_token", res.access_token);
    localStorage.setItem("shopnova_refresh_token", res.refresh_token);
    setUser(res.user);
    return res.user;
  };

  const logoutUser = () => {
    localStorage.removeItem("shopnova_token");
    localStorage.removeItem("shopnova_refresh_token");
    localStorage.removeItem("shopnova_user");
    setUser(null);
  };

  const placeOrder = (orderData) => {
    const newOrder = {
      id: orderData?.id || `SN-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString("en-IN"),
      status: "Confirmed",
      items: cart,
      ...orderData,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        setProducts,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        updateQuantity: updateCartQty,
        wishlist,
        toggleWishlist,
        isInWishlist,
        user,
        setUser,
        loginWithBackend,
        registerWithBackend,
        logoutUser,
        orders,
        setOrders,
        placeOrder,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        darkMode,
        setDarkMode,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);