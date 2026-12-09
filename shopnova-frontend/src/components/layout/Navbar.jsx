import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search, ShoppingCart, Heart, User, Sun, Moon, Store, Sparkles,
  Package, LogOut, ChevronDown, Camera, TrendingUp, ArrowUpRight,
  Tag, Coins, Crown, Wallet, MapPin, Gift, Bell, Headphones, Megaphone
} from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { CATEGORIES, PRODUCTS } from "../../data/mockCatalog";
import { formatINR } from "../../utils/formatters";
import NovaAIChatDrawer from "../ai/NovaAIChatDrawer";
import VisualSearchModal from "../ai/VisualSearchModal";

const TRENDING_SEARCHES = [
  "5G Smartphones under 20000",
  "Gaming Laptop RTX",
  "ANC Wireless Headphones",
  "Smartwatch AMOLED",
  "Running Shoes",
  "Air Fryer & Kitchen",
];

export default function Navbar() {
  const { darkMode, setDarkMode, user, logoutUser, cart, wishlist } = useStore();
  const cartCount = (cart || []).reduce((sum, item) => sum + (item.quantity || 1), 0);
  const [query, setQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [visualOpen, setVisualOpen] = useState(false);
  const navigate = useNavigate();
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setShowDropdown(false);
    navigate("/products?q=" + encodeURIComponent(query.trim()));
  };

  const quickMatches = query.trim()
    ? PRODUCTS.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }).slice(0, 4)
    : [];

  const displayName = (user?.full_name || user?.name || "Ravindra").split(" ")[0];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-indigo-900/20 bg-indigo-950 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-indigo-950 font-black text-xl">S</div>
            <div>
              <span className="text-xl font-extrabold">Shop<span className="text-amber-400">Nova</span></span>
              <p className="text-[10px] tracking-widest text-indigo-300 uppercase">Smart Marketplace</p>
            </div>
          </Link>

          {/* Search Input + Live Autocomplete Dropdown */}
          <div ref={searchBoxRef} className="relative hidden flex-1 max-w-2xl md:block">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={query}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder="Search for Products, Brands and More..."
                className="w-full rounded-xl bg-white/10 py-2.5 pl-4 pr-20 text-sm text-white placeholder-indigo-200 outline-none ring-1 ring-white/15 focus:bg-white focus:text-slate-900"
              />
              <button
                type="button"
                onClick={() => setVisualOpen(true)}
                title="Search by Photo (Nova Lens)"
                className="absolute right-10 top-1.5 rounded-lg p-1.5 text-amber-400 hover:bg-black/10 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
              </button>
              <button type="submit" className="absolute right-1.5 top-1.5 rounded-lg bg-amber-400 p-1.5 text-indigo-950 cursor-pointer">
                <Search className="h-4 w-4" />
              </button>
            </form>

            {showDropdown && (
              <div className="absolute left-0 right-0 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 z-50">
                {query.trim() ? (
                  <div className="p-2 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDropdown(false);
                        navigate("/products?q=" + encodeURIComponent(query.trim()));
                      }}
                      className="flex w-full items-center justify-between rounded-xl bg-amber-400/15 px-3 py-2 text-xs font-bold text-indigo-900 dark:text-amber-300 hover:bg-amber-400/25 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Search className="h-3.5 w-3.5 text-amber-500" />
                        Search all results for &quot;{query.trim()}&quot;
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>

                    {quickMatches.map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.slug}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <img src={item.image} alt={item.title} className="h-10 w-10 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{item.title}</p>
                          <p className="text-[11px] text-slate-500">{item.brand} • {item.rating}★</p>
                        </div>
                        <span className="text-xs font-black text-emerald-600 dark:text-amber-400">
                          {formatINR(item.discountPrice)}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 space-y-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <TrendingUp className="h-3.5 w-3.5 text-amber-500" /> Trending Searches
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {TRENDING_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            setShowDropdown(false);
                            navigate("/products?q=" + encodeURIComponent(term));
                          }}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium hover:border-amber-400 cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Actions: Nova AI, Ravindra (Your Account), More, Cart */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setVisualOpen(true)}
              title="AI Visual Search"
              className="md:hidden rounded-xl bg-white/10 p-2 text-amber-300 hover:bg-white/20"
            >
              <Camera className="h-4 w-4" />
            </button>

            <button
              onClick={() => setAiOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-900 px-3 py-2 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30 hover:bg-indigo-800 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Nova AI
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="rounded-xl p-2 text-indigo-200 hover:bg-white/10 cursor-pointer"
            >
              {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Flipkart-Style "Ravindra ⌄" (Your Account Mega Menu) */}
            <div
              className="relative"
              onMouseEnter={() => setProfileOpen(true)}
              onMouseLeave={() => setProfileOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-indigo-950 hover:bg-amber-300 cursor-pointer"
              >
                <User className="h-4 w-4" />
                <span>{user ? displayName : "Ravindra"}</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 pt-2 w-60 z-50">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl">
                    <div className="border-b border-slate-100 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between">
                      <span className="text-xs font-extrabold">Your Account</span>
                      {!user && (
                        <Link
                          to="/login"
                          onClick={() => setProfileOpen(false)}
                          className="text-[11px] font-bold text-indigo-600 dark:text-amber-400 hover:underline"
                        >
                          Login / Sign Up
                        </Link>
                      )}
                    </div>

                    <div className="py-1 text-xs font-medium">
                      <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <User className="h-4 w-4 text-indigo-500" /> My Profile
                      </Link>
                      <Link to="/orders" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Package className="h-4 w-4 text-indigo-500" /> Orders
                      </Link>
                      <Link to="/cart" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Tag className="h-4 w-4 text-emerald-500" /> Coupons <span className="ml-auto rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-500">NOVA10</span>
                      </Link>
                      <Link to="/" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Coins className="h-4 w-4 text-amber-500" /> SuperCoin <span className="ml-auto font-extrabold text-amber-500">250</span>
                      </Link>
                      <Link to="/" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Crown className="h-4 w-4 text-amber-500" /> ShopNova Plus Zone
                      </Link>
                      <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Wallet className="h-4 w-4 text-indigo-500" /> Saved Cards & Wallet
                      </Link>
                      <Link to="/" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <MapPin className="h-4 w-4 text-indigo-500" /> Saved Addresses
                      </Link>
                      <Link to="/wishlist" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Heart className="h-4 w-4 text-rose-500" /> Wishlist
                        {wishlist.length > 0 && (
                          <span className="ml-auto rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-500">
                            {wishlist.length}
                          </span>
                        )}
                      </Link>
                      <Link to="/cart" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Gift className="h-4 w-4 text-purple-500" /> Gift Cards
                      </Link>
                      <Link to="/orders" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Bell className="h-4 w-4 text-indigo-500" /> Notifications
                      </Link>
                      {user && (
                        <button
                          onClick={() => {
                            logoutUser();
                            setProfileOpen(false);
                          }}
                          className="flex w-full items-center gap-3 border-t border-slate-100 dark:border-slate-800 px-4 py-2.5 text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" /> Logout
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Flipkart-Style "More ⌄" Dropdown */}
            <div
              className="relative hidden lg:block"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMoreOpen(!moreOpen)}
                className="flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-100 hover:bg-white/10 cursor-pointer"
              >
                <span>More</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
              </button>

              {moreOpen && (
                <div className="absolute right-0 pt-2 w-56 z-50">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl py-1 text-xs font-medium">
                    <div className="border-b border-slate-100 dark:border-slate-800 px-4 py-2 text-xs font-extrabold">
                      More
                    </div>
                    <Link to="/seller/dashboard" onClick={() => setMoreOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                      <Store className="h-4 w-4 text-amber-500" /> Become a Seller
                    </Link>
                    <Link to="/admin/dashboard" onClick={() => setMoreOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                      <Sparkles className="h-4 w-4 text-indigo-500" /> Admin Console
                    </Link>
                    <Link to="/profile" onClick={() => setMoreOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                      <Bell className="h-4 w-4 text-indigo-500" /> Notification Settings
                    </Link>
                    <Link
                      to="/help"
                      onClick={() => setMoreOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Headphones className="h-4 w-4 text-emerald-500" /> 24x7 Customer Care
                    </Link>
                    <Link to="/seller/dashboard" onClick={() => setMoreOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                      <Megaphone className="h-4 w-4 text-rose-500" /> Advertise on ShopNova
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link to="/cart" className="relative flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20">
              <ShoppingCart className="h-5 w-5 text-amber-400" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="rounded-full bg-amber-400 px-1.5 text-xs font-extrabold text-indigo-950">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        <nav className="border-t border-white/10 bg-indigo-900/60">
          <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2 text-xs font-medium text-indigo-100">
            <Link to="/products" className="shrink-0 font-bold text-amber-400">All Products</Link>
            {CATEGORIES.map((cat) => (
              <Link key={cat.id} to={"/products?category=" + cat.slug} className="shrink-0 hover:text-amber-300">{cat.name}</Link>
            ))}
          </div>
        </nav>
      </header>
      <NovaAIChatDrawer isOpen={aiOpen} onClose={() => setAiOpen(false)} />
      <VisualSearchModal isOpen={visualOpen} onClose={() => setVisualOpen(false)} />
    </>
  );
}