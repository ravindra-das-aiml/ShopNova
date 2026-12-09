import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft, ChevronRight, ArrowRight, Flame,
  Smartphone, Laptop, Shirt, Home as HomeIcon, Headphones, Dumbbell,
  Play, ShoppingCart, Gift, RotateCw, CheckCircle2, Zap, ShoppingBag,
  Watch, Coffee, Bike, X, Crosshair, Plus, Search, Building2, Sparkle
} from "lucide-react";
import { PRODUCTS } from "../../data/mockCatalog";
import { useStore } from "../../context/StoreContext";
import { formatINR } from "../../utils/formatters";
import ProductCard from "../../components/product/ProductCard";

const FLIPKART_CATEGORIES = [
  { label: "For You", slug: "all", icon: ShoppingBag, active: true },
  { label: "Fashion", slug: "fashion", icon: Shirt },
  { label: "Mobiles", slug: "mobiles", icon: Smartphone },
  { label: "Electronics", slug: "electronics", icon: Laptop },
  { label: "Beauty", slug: "fashion", icon: Sparkle },
  { label: "Home", slug: "home", icon: HomeIcon },
  { label: "Appliances", slug: "appliances", icon: Coffee },
  { label: "Audio", slug: "audio", icon: Headphones },
  { label: "Sports", slug: "sports", icon: Dumbbell },
  { label: "Furniture", slug: "home", icon: HomeIcon },
  { label: "Gadgets", slug: "electronics", icon: Watch },
  { label: "2 Wheelers", slug: "sports", icon: Bike },
  { label: "Top Deals", slug: "all", icon: Zap },
];

const VISUAL_PROMO_CARDS = [
  {
    tag: "WINDOWS 11 • AI READY",
    title: "Power through your day",
    priceLine: "From ₹44,990*",
    sub: "Up to 19 hours battery life • OLED Display",
    image: PRODUCTS[4]?.image || "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
    bg: "from-sky-100 via-blue-50 to-indigo-100 text-slate-900",
    bank: "HDFC & SBI • 10% Instant Discount",
    link: "/products?category=electronics",
  },
  {
    tag: "SHOPNOVA EXCLUSIVE",
    title: "NovaPhone X1 Pro | Sale is live",
    priceLine: "From ₹14,999*",
    sub: "Vibrant 6.7\" AMOLED | 6000 mAh Battery",
    image: PRODUCTS[0]?.image || "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600",
    bg: "from-slate-950 via-indigo-950 to-blue-950 text-white",
    bank: "ICICI & Axis Bank • Up to ₹4,500 Off",
    link: "/products?category=mobiles",
  },
  {
    tag: "PRO GAMING & STUDIO",
    title: "Game without compromise",
    priceLine: "From ₹79,990*",
    sub: "RTX Graphics • 165Hz Ultra-Smooth Refresh",
    image: PRODUCTS[5]?.image || "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600",
    bg: "from-emerald-100 via-teal-50 to-cyan-100 text-slate-900",
    bank: "No-Cost EMI • Extra ₹5,000 Exchange",
    link: "/products?category=electronics",
  },
  {
    tag: "STUDIO SOUND FEST",
    title: "ANC Wireless Headphones",
    priceLine: "From ₹1,999*",
    sub: "42dB Hybrid Noise Cancellation • 50H Playtime",
    image: PRODUCTS[16]?.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    bg: "from-amber-100 via-orange-50 to-yellow-100 text-slate-900",
    bank: "Use Code NOVA10 for Extra 10% Off",
    link: "/products?category=audio",
  },
];

const SPIN_REWARDS = [
  { label: "10% OFF (NOVA10)", code: "NOVA10", color: "#f59e0b" },
  { label: "+150 SuperCoins", code: "COINS150", color: "#6366f1" },
  { label: "FREE Express Ship", code: "FREESHIP", color: "#10b981" },
  { label: "₹500 Tech Voucher", code: "TECH500", color: "#ec4899" },
  { label: "+250 SuperCoins", code: "COINS250", color: "#8b5cf6" },
  { label: "15% VIP Deal", code: "VIP15", color: "#06b6d4" },
];

const DEFAULT_ADDRESSES = [
  {
    id: 1,
    tag: "HOME",
    name: "Ravindra Das",
    line: "Alang, Sabour Block, Bhagalpur, Bihar",
    pincode: "813210",
  },
  {
    id: 2,
    tag: "WORK",
    name: "Ravindra Das",
    line: "Tech Hub Campus, Kharar / Mohali Road, Punjab",
    pincode: "140301",
  },
  {
    id: 3,
    tag: "OTHER",
    name: "Ravindra Das",
    line: "Sector 62, Electronic City, Noida, UP",
    pincode: "201309",
  },
];

export default function Home() {
  const { user, addToCart } = useStore();
  const [recentProducts, setRecentProducts] = useState([]);
  const [activeReel, setActiveReel] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const promoScrollRef = useRef(null);
  const recentScrollRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auto-slide Promo Cards every 3.5 seconds like Flipkart Hero Carousel
  useEffect(() => {
    const interval = setInterval(() => {
      const el = promoScrollRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 20) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 440, behavior: "smooth" });
      }
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const [addressDrawerOpen, setAddressDrawerOpen] = useState(false);
  const [addresses, setAddresses] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("shopnova_addresses") || "null");
      return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_ADDRESSES;
    } catch {
      return DEFAULT_ADDRESSES;
    }
  });
  const [selectedAddrId, setSelectedAddrId] = useState(() => {
    return Number(localStorage.getItem("shopnova_selected_addr_id") || "1");
  });
  const [addrSearch, setAddrSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTag, setNewTag] = useState("HOME");
  const [newLine, setNewLine] = useState("");
  const [newPincode, setNewPincode] = useState("");
  const [detectingLoc, setDetectingLoc] = useState(false);

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddrId) || addresses[0];

  const handleSelectAddress = (addr) => {
    setSelectedAddrId(addr.id);
    localStorage.setItem("shopnova_selected_addr_id", String(addr.id));
    localStorage.setItem("shopnova_pincode", addr.pincode);
    setAddressDrawerOpen(false);
  };

  const handleUseCurrentLocation = () => {
    setDetectingLoc(true);
    setTimeout(() => {
      const gpsAddr = {
        id: Date.now(),
        tag: "GPS",
        name: user?.full_name || user?.name || "Ravindra Das",
        line: "Current GPS Location • Sabour, Bhagalpur, Bihar",
        pincode: "813210",
      };
      const updated = [gpsAddr, ...addresses];
      setAddresses(updated);
      localStorage.setItem("shopnova_addresses", JSON.stringify(updated));
      handleSelectAddress(gpsAddr);
      setDetectingLoc(false);
    }, 700);
  };

  const handleSaveNewAddress = (e) => {
    e.preventDefault();
    if (!newLine.trim() || !/^\d{6}$/.test(newPincode.trim())) return;
    const created = {
      id: Date.now(),
      tag: newTag,
      name: newName.trim() || user?.full_name || user?.name || "Ravindra Das",
      line: newLine.trim(),
      pincode: newPincode.trim(),
    };
    const updated = [created, ...addresses];
    setAddresses(updated);
    localStorage.setItem("shopnova_addresses", JSON.stringify(updated));
    setNewName("");
    setNewLine("");
    setNewPincode("");
    setShowAddForm(false);
    handleSelectAddress(created);
  };

  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonReward, setWonReward] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shopnova_spin_reward") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      const storedIds = JSON.parse(localStorage.getItem("shopnova_recent_ids") || "[]");
      const matched = storedIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter(Boolean);
      setRecentProducts(matched.length > 0 ? matched : PRODUCTS.slice(0, 8));
    } catch {
      setRecentProducts(PRODUCTS.slice(0, 8));
    }
  }, []);

  const scrollRow = (ref, dir) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  const handleSpinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    const chosenIndex = Math.floor(Math.random() * SPIN_REWARDS.length);
    const extraSpins = 5 * 360;
    const segmentAngle = 360 / SPIN_REWARDS.length;
    const finalAngle = rotation + extraSpins + (360 - chosenIndex * segmentAngle);
    setRotation(finalAngle);

    setTimeout(() => {
      setSpinning(false);
      const prize = SPIN_REWARDS[chosenIndex];
      setWonReward(prize);
      localStorage.setItem("shopnova_spin_reward", JSON.stringify(prize));
    }, 3200);
  };

  const firstName = (user?.full_name || user?.name || "Ravindra").split(" ")[0];

  const reelProducts = [
    { ...PRODUCTS[0], reelTag: "60s Camera & Gaming Test", views: "42.8K views" },
    { ...PRODUCTS[4], reelTag: "Coding & OLED Display Tour", views: "29.4K views" },
    { ...PRODUCTS[16], reelTag: "42dB ANC Bass Unboxing", views: "51.2K views" },
    { ...PRODUCTS[24], reelTag: "Home Gym Setup Guide", views: "19.6K views" },
  ].filter((p) => p && p.id);

  const filteredAddresses = addresses.filter(
    (a) =>
      a.name.toLowerCase().includes(addrSearch.toLowerCase()) ||
      a.line.toLowerCase().includes(addrSearch.toLowerCase()) ||
      a.pincode.includes(addrSearch)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-2 pb-12 space-y-6">
      {/* 1. Flipkart-Style Collapsing Top Pills + Delivery Address Row */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isScrolled ? "max-h-0 opacity-0 pointer-events-none" : "max-h-24 opacity-100 pb-2.5 border-b border-slate-200 dark:border-slate-800"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950 shadow-xs">
              <Zap className="h-3.5 w-3.5 fill-slate-950" /> ShopNova
            </span>
            <Link
              to="/products?category=appliances"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-bold hover:border-amber-400 transition"
            >
              🏠 Home & Kitchen
            </Link>
            <Link
              to="/products?category=sports"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-bold hover:border-amber-400 transition"
            >
              ⚡ Quick Fitness
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setAddressDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-transparent hover:border-slate-300 dark:hover:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            <Building2 className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <span className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-black uppercase">
              {selectedAddress.tag}
            </span>
            <span className="max-w-[210px] sm:max-w-[290px] truncate font-bold text-slate-900 dark:text-white">
              {selectedAddress.line} ({selectedAddress.pincode})
            </span>
            <span className="text-amber-500 font-black">›</span>
          </button>
        </div>
      </div>

      {/* 2. Flipkart-Style Sticky Category Icon Strip */}
      <div
        className={`sticky top-[93px] z-30 -mx-4 px-4 transition-all duration-300 border-b border-slate-200 dark:border-slate-800 ${
          isScrolled
            ? "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-md py-1.5"
            : "bg-transparent py-2"
        }`}
      >
        <div className="flex items-center justify-between gap-3 overflow-x-auto">
          {FLIPKART_CATEGORIES.map((cat) => {
            const IconComp = cat.icon;
            return (
              <Link
                key={cat.label}
                to={cat.slug === "all" ? "/products" : `/products?category=${cat.slug}`}
                className={`group flex shrink-0 flex-col items-center px-2.5 text-center transition-all duration-300 border-b-2 ${
                  isScrolled ? "gap-0.5 py-0.5" : "gap-1.5 py-1"
                } ${
                  cat.active
                    ? "border-indigo-600 dark:border-amber-400 text-indigo-600 dark:text-amber-400"
                    : "border-transparent text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-amber-400"
                }`}
              >
                <div
                  className={`flex items-center justify-center rounded-2xl transition-all duration-300 ${
                    isScrolled ? "h-0 w-0 opacity-0 overflow-hidden" : "h-11 w-11 opacity-100"
                  } ${
                    cat.active
                      ? "bg-indigo-600/15 dark:bg-amber-400/20"
                      : "bg-slate-100 dark:bg-slate-900 group-hover:scale-105"
                  }`}
                >
                  <IconComp className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold whitespace-nowrap">{cat.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 3. Side-by-Side Auto-Sliding Visual Promo Cards Carousel */}
      <section className="relative group">
        <div
          ref={promoScrollRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2"
        >
          {VISUAL_PROMO_CARDS.map((card, idx) => (
            <Link
              key={idx}
              to={card.link}
              className={`relative flex min-w-[310px] sm:min-w-[430px] flex-1 overflow-hidden rounded-2xl bg-gradient-to-r ${card.bg} p-5 shadow-md transition hover:shadow-xl`}
            >
              <div className="z-10 flex flex-col justify-between max-w-[58%] space-y-2">
                <div>
                  <span className="inline-block rounded bg-black/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
                    {card.tag}
                  </span>
                  <h2 className="mt-2 text-lg sm:text-xl font-extrabold leading-tight">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-base sm:text-lg font-black">{card.priceLine}</p>
                  <p className="mt-0.5 text-[11px] opacity-80 line-clamp-1">{card.sub}</p>
                </div>

                <div className="pt-2">
                  <span className="inline-block rounded-lg bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-slate-900 shadow-xs">
                    {card.bank}
                  </span>
                </div>
              </div>

              <div className="ml-auto flex w-[40%] items-center justify-center">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-36 w-36 sm:h-40 sm:w-40 rounded-2xl object-cover shadow-lg transition duration-300 group-hover:scale-105"
                />
              </div>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollRow(promoScrollRef, -1)}
          className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg border border-slate-200 hover:bg-amber-400 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollRow(promoScrollRef, 1)}
          className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg border border-slate-200 hover:bg-amber-400 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </section>

      {/* 4. Bold Orange-Amber Flipkart Strip */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 p-4 sm:p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3.5 text-white">
          <h2 className="text-lg sm:text-xl font-black tracking-tight drop-shadow-xs">
            {firstName}, still looking for these?
          </h2>
          <Link
            to="/products"
            className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white hover:bg-white/30 backdrop-blur"
          >
            View All →
          </Link>
        </div>

        <div className="relative">
          <div
            ref={recentScrollRef}
            className="flex gap-3.5 overflow-x-auto scroll-smooth pb-1"
          >
            {recentProducts.map((item) => {
              const savedAmt = Math.max(0, item.basePrice - item.discountPrice);
              const offPct = Math.round((savedAmt / item.basePrice) * 100);
              return (
                <Link
                  key={item.id}
                  to={`/product/${item.slug}`}
                  className="group min-w-[165px] sm:min-w-[195px] rounded-2xl bg-white p-2.5 text-slate-900 shadow-md transition hover:-translate-y-1"
                >
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100 mb-2">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                    <span className="absolute left-2 top-2 rounded-md bg-blue-600 px-2 py-0.5 text-[10px] font-black text-white shadow-xs">
                      {offPct >= 15 ? `↓${offPct}%` : `₹${savedAmt.toLocaleString("en-IN")} off`}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 line-clamp-1">{item.title}</p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="text-sm font-black text-slate-950">{formatINR(item.discountPrice)}</span>
                    <span className="text-[11px] text-slate-400 line-through">{formatINR(item.basePrice)}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollRow(recentScrollRef, 1)}
            aria-label="Scroll Right"
            className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-xl hover:bg-slate-100 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* 5. ShopNova Live Reels */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <Play className="h-5 w-5 fill-rose-500 text-rose-500" /> ShopNova Live Reels & Unboxings
            </h2>
            <p className="text-xs text-slate-500">Tap any creator reel to preview specs & add directly to cart</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {reelProducts.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveReel(item)}
              className="group relative h-72 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-lg cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />

              <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" /> LIVE • {item.views}
              </div>

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/25 backdrop-blur-md text-white transition group-hover:scale-110 group-hover:bg-amber-400 group-hover:text-slate-950">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </div>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white space-y-1.5">
                <span className="inline-block rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold backdrop-blur">
                  {item.reelTag}
                </span>
                <p className="text-xs font-bold line-clamp-1">{item.title}</p>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-sm font-black text-amber-400">{formatINR(item.discountPrice)}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(item, 1, {
                        color: item.variants?.colors?.[0],
                        size: item.variants?.sizes?.[0],
                      });
                    }}
                    className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-slate-950 hover:bg-amber-300 flex items-center gap-1 cursor-pointer"
                  >
                    <ShoppingCart className="h-3 w-3" /> Buy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Daily Spin-to-Win Loyalty & SuperCoins Wheel */}
      <section className="rounded-3xl border border-amber-400/30 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 p-6 sm:p-8 text-white shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="space-y-3 max-w-lg text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
            <Gift className="h-3.5 w-3.5" /> SHOPNOVA DAILY REWARDS
          </span>
          <h2 className="text-2xl sm:text-3xl font-black">Spin & Win Instant SuperCoins or VIP Coupons!</h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Try your daily luck to unlock extra discounts, free express shipping, and bonus SuperCoins redeemable at checkout.
          </p>

          {wonReward ? (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              You Unlocked: <span className="text-amber-300">{wonReward.label}</span> (Code: <span className="font-mono underline">{wonReward.code}</span>)
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSpinWheel}
              disabled={spinning}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 shadow-lg hover:bg-amber-300 cursor-pointer"
            >
              <RotateCw className={"h-4 w-4 " + (spinning ? "animate-spin" : "")} />
              {spinning ? "Spinning Wheel..." : "Spin Now (Free)"}
            </button>
          )}
        </div>

        <div className="relative flex items-center justify-center">
          <div className="absolute -top-3 z-10 h-0 w-0 border-x-8 border-t-14 border-x-transparent border-t-amber-400 drop-shadow" />
          <div
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: "transform 3.2s cubic-bezier(0.17, 0.67, 0.12, 0.99)",
            }}
            className="relative h-48 w-48 rounded-full border-4 border-amber-400 bg-slate-900 shadow-2xl flex items-center justify-center overflow-hidden"
          >
            {SPIN_REWARDS.map((seg, i) => (
              <div
                key={seg.code}
                style={{
                  transform: `rotate(${i * 60}deg)`,
                  backgroundColor: seg.color,
                }}
                className="absolute top-0 left-1/2 -ml-12 h-24 w-24 origin-bottom opacity-85 flex items-start justify-center pt-2 text-[9px] font-black text-white text-center px-1"
              >
                {seg.code}
              </div>
            ))}
            <button
              type="button"
              onClick={handleSpinWheel}
              className="z-10 flex h-14 w-14 items-center justify-center rounded-full bg-slate-950 border-2 border-amber-400 text-[11px] font-black text-amber-400 shadow-md cursor-pointer"
            >
              SPIN
            </button>
          </div>
        </div>
      </section>

      {/* 7. Trending Deals Full Catalog */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Flame className="h-6 w-6 text-amber-500" />
            <h2 className="text-xl font-bold tracking-tight">Trending Deals on ShopNova</h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:underline dark:text-amber-400"
          >
            See All Deals <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Flipkart-Style Right Slide-Over "Select delivery address" Drawer */}
      {addressDrawerOpen && (
        <div
          onClick={() => setAddressDrawerOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-white text-slate-900 shadow-2xl dark:bg-slate-950 dark:text-slate-100"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
              <h3 className="text-base font-extrabold">Select delivery address</h3>
              <button
                type="button"
                onClick={() => setAddressDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={addrSearch}
                  onChange={(e) => setAddrSearch(e.target.value)}
                  placeholder="Search by area, street name, pin code"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-indigo-600 dark:focus:border-amber-400"
                />
              </div>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={detectingLoc}
                className="flex items-center gap-2 text-xs font-extrabold text-indigo-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                <Crosshair className={"h-4 w-4 " + (detectingLoc ? "animate-spin" : "")} />
                {detectingLoc ? "Detecting GPS Location..." : "Use my current location"}
              </button>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500">Saved addresses</span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> {showAddForm ? "Cancel" : "Add New"}
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleSaveNewAddress}
                  className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Full Name"
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none"
                    />
                    <select
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold outline-none"
                    >
                      <option value="HOME">HOME</option>
                      <option value="WORK">WORK</option>
                      <option value="HOSTEL">HOSTEL</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={newLine}
                    onChange={(e) => setNewLine(e.target.value)}
                    placeholder="House / Hostel, Village / Area, City, State"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={newPincode}
                      onChange={(e) => setNewPincode(e.target.value.replace(/\D/g, ""))}
                      placeholder="6-Digit Pincode (e.g. 813210)"
                      className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                    >
                      Save & Select
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {filteredAddresses.map((addr) => {
                  const isSelected = addr.id === selectedAddress.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => handleSelectAddress(addr)}
                      className={`rounded-2xl border p-3.5 transition cursor-pointer ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/70 dark:border-amber-400 dark:bg-amber-400/10"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <HomeIcon className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                        <span className="text-xs font-extrabold">{addr.name}</span>
                        <span className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold">
                          {addr.tag}
                        </span>
                        {isSelected && (
                          <span className="rounded-md bg-indigo-600/15 dark:bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold text-indigo-600 dark:text-amber-300">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {addr.line} — <strong>{addr.pincode}</strong>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Creator Reel Quick Modal */}
      {activeReel && (
        <div
          onClick={() => setActiveReel(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-white shadow-2xl"
          >
            <div className="relative h-80">
              <img src={activeReel.image} alt={activeReel.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/40" />
              <span className="absolute left-4 top-4 rounded-full bg-rose-600 px-3 py-1 text-[10px] font-black">
                {activeReel.reelTag}
              </span>
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-lg font-extrabold">{activeReel.title}</h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">{activeReel.description}</p>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between gap-3 bg-slate-950">
              <div>
                <span className="text-xs text-slate-400 block">Creator Deal Price</span>
                <span className="text-lg font-black text-amber-400">{formatINR(activeReel.discountPrice)}</span>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/product/${activeReel.slug}`}
                  onClick={() => setActiveReel(null)}
                  className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-bold hover:bg-slate-800"
                >
                  Details
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeReel, 1);
                    setActiveReel(null);
                  }}
                  className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}