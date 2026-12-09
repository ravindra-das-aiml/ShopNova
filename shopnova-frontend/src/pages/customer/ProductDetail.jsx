import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Star, ShoppingBag, Zap, Heart, ShieldCheck, Truck, Store, CheckCircle2,
  MapPin, Banknote, RotateCcw, Clock, Tag, CreditCard, RefreshCw, BellRing,
  Sparkles, Plus, Check
} from "lucide-react";
import { PRODUCTS } from "../../data/mockCatalog";
import { useStore } from "../../context/StoreContext";
import { formatINR, calcDiscountPercent } from "../../utils/formatters";
import ProductCard from "../../components/product/ProductCard";
import ProductReviewsSection from "../../components/product/ProductReviewsSection";

const PINCODE_ZONES = {
  "110": { city: "New Delhi, Delhi", speed: "Same-Day Express (By 9 PM Today)", days: 0, hub: "Okhla Dark Store" },
  "400": { city: "Mumbai, Maharashtra", speed: "Same-Day Express (By 9 PM Today)", days: 0, hub: "Bhiwandi Fulfillment Hub" },
  "560": { city: "Bengaluru, Karnataka", speed: "2-Hour Quick Delivery Available", days: 0, hub: "Koramangala Dark Store" },
  "700": { city: "Kolkata, West Bengal", speed: "Next-Day Express Delivery", days: 1, hub: "Salt Lake Regional Hub" },
  "800": { city: "Patna, Bihar", speed: "Next-Day Express Delivery", days: 1, hub: "Patna Central Hub" },
  "812": { city: "Bhagalpur, Bihar", speed: "Express 2-Day Delivery", days: 2, hub: "Bhagalpur City Hub" },
  "813": { city: "Sabour / Bhagalpur, Bihar", speed: "Express 2-Day Delivery", days: 2, hub: "Bhagalpur City Hub" },
  "500": { city: "Hyderabad, Telangana", speed: "Same-Day Express Delivery", days: 0, hub: "Gachibowli Hub" },
  "600": { city: "Chennai, Tamil Nadu", speed: "Next-Day Express Delivery", days: 1, hub: "Guindy Hub" },
  "302": { city: "Jaipur, Rajasthan", speed: "Next-Day Express Delivery", days: 1, hub: "Jaipur Logistics Hub" },
};

const EXCHANGE_DEVICES = [
  { label: "No Exchange", value: 0 },
  { label: "Old Smartphone (Good Condition)", value: 4500 },
  { label: "Flagship Phone / Laptop (Mint)", value: 9500 },
  { label: "Budget Phone / Old Gadget", value: 2000 },
];

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];
  const [selectedImg, setSelectedImg] = useState(product.images?.[0] || product.image);
  const [selectedColor, setSelectedColor] = useState(product.variants?.colors?.[0] || "");
  const [selectedSize, setSelectedSize] = useState(product.variants?.sizes?.[0] || "");
  const [pincode, setPincode] = useState(() => localStorage.getItem("shopnova_pincode") || "");
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [pincodeError, setPincodeError] = useState("");

  // Flipkart + AI Advanced States
  const [timeLeft, setTimeLeft] = useState(8441);
  const [exchangeValue, setExchangeValue] = useState(0);
  const [priceAlertSet, setPriceAlertSet] = useState(false);
  const [bargainCode, setBargainCode] = useState("");
  const [bundleChecked, setBundleChecked] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 8441));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setSelectedImg(product.images?.[0] || product.image);
    setSelectedColor(product.variants?.colors?.[0] || "");
    setSelectedSize(product.variants?.sizes?.[0] || "");
    setExchangeValue(0);
    setPriceAlertSet(false);
    setBargainCode("");
    setBundleChecked(true);

    // Save to Recently Viewed history for Home Page strip
    try {
      const prev = JSON.parse(localStorage.getItem("shopnova_recent_ids") || "[]");
      const updated = [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8);
      localStorage.setItem("shopnova_recent_ids", JSON.stringify(updated));
    } catch {}

    if (/^\d{6}$/.test(pincode)) {
      evaluatePincode(pincode);
    } else {
      setDeliveryInfo(null);
      setPincodeError("");
    }
  }, [product]);

  const discount = calcDiscountPercent(product.basePrice, product.discountPrice);
  const wishlisted = isInWishlist(product.id);
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const bundleItem =
    PRODUCTS.find((p) => p.id !== product.id && p.discountPrice < product.discountPrice) ||
    PRODUCTS.find((p) => p.id !== product.id) ||
    product;

  const bankInstantOff = Math.min(2500, Math.round(product.discountPrice * 0.08));
  const wowDealPrice = Math.max(499, product.discountPrice - bankInstantOff - exchangeValue);
  const monthlyEmi = Math.round(product.discountPrice / 6);

  const hrs = String(Math.floor(timeLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");

  const handleBuyNow = () => {
    addToCart(product, 1, { color: selectedColor, size: selectedSize });
    navigate("/checkout");
  };

  const handleAddBundle = () => {
    addToCart(product, 1, { color: selectedColor, size: selectedSize });
    if (bundleChecked && bundleItem.id !== product.id) {
      addToCart(bundleItem, 1, {
        color: bundleItem.variants?.colors?.[0],
        size: bundleItem.variants?.sizes?.[0],
      });
    }
  };

  const evaluatePincode = (code) => {
    const prefix = code.slice(0, 3);
    const zone = PINCODE_ZONES[prefix] || {
      city: `Pincode ${code} (India Serviceable Zone)`,
      speed: "Standard Express Delivery (2–3 Days)",
      days: 2,
      hub: "Nearest Regional Dispatch Hub",
    };

    const etaDate = new Date();
    etaDate.setDate(etaDate.getDate() + zone.days);
    const formattedDate = etaDate.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });

    localStorage.setItem("shopnova_pincode", code);
    setPincodeError("");
    setDeliveryInfo({
      pincode: code,
      city: zone.city,
      speed: zone.speed,
      hub: zone.hub,
      eta: zone.days === 0 ? `Today (${formattedDate})` : formattedDate,
      freeDelivery: product.discountPrice >= 499,
      codAvailable: product.discountPrice <= 75000,
    });
  };

  const checkPincode = (e) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      evaluatePincode(pincode.trim());
    } else {
      setDeliveryInfo(null);
      setPincodeError("Please enter a valid 6-digit Indian pincode (e.g. 813210, 110001).");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Sticky Image & Action Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <img src={selectedImg} alt={product.title} className="h-full w-full object-cover" />
            <button
              onClick={() => toggleWishlist(product)}
              className="absolute right-4 top-4 rounded-full bg-white/90 p-2.5 shadow-md dark:bg-slate-800 cursor-pointer"
            >
              <Heart className={"h-5 w-5 " + (wishlisted ? "fill-rose-500 text-rose-500" : "text-slate-500")} />
            </button>
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImg(img)}
                  className={
                    "h-20 w-20 overflow-hidden rounded-xl border-2 cursor-pointer " +
                    (selectedImg === img ? "border-indigo-600 dark:border-amber-400" : "border-transparent opacity-70")
                  }
                >
                  <img src={img} alt="thumb" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => addToCart(product, 1, { color: selectedColor, size: selectedSize })}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-indigo-950 py-3.5 text-sm font-bold text-indigo-950 transition hover:bg-indigo-50 dark:border-amber-400 dark:text-amber-400 dark:hover:bg-slate-900 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-2 rounded-2xl bg-amber-400 py-3.5 text-sm font-bold text-indigo-950 shadow-lg transition hover:bg-amber-300 cursor-pointer"
            >
              <Zap className="h-4 w-4 fill-indigo-950" /> Buy Now
            </button>
          </div>

          {/* AI Bargain & Price-Drop Alert Bar */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setBargainCode("NOVA10")}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 py-2.5 text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              {bargainCode ? `Unlocked: ${bargainCode} (10% Off)` : "AI Bargain Deal"}
            </button>
            <button
              type="button"
              onClick={() => setPriceAlertSet(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:border-amber-400 cursor-pointer"
            >
              <BellRing className={"h-3.5 w-3.5 " + (priceAlertSet ? "text-emerald-400" : "text-amber-400")} />
              {priceAlertSet ? "Price-Drop Alert Active" : "Set Price Alert"}
            </button>
          </div>
        </div>

        {/* Right Details Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Flash Sale Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 px-4 py-2.5 text-white">
            <span className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <Clock className="h-4 w-4" /> SuperSaver Lightning Deal ends in
            </span>
            <div className="flex items-center gap-1.5 font-mono text-xs font-black">
              <span className="rounded bg-white/15 px-2 py-0.5">{hrs} Hrs</span> :
              <span className="rounded bg-white/15 px-2 py-0.5">{mins} Min</span> :
              <span className="rounded bg-amber-400 text-slate-950 px-2 py-0.5">{secs} Sec</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-400">
              {product.brand}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{product.title}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
                {product.rating} <Star className="h-3.5 w-3.5 fill-white" />
              </span>
              <span className="text-xs text-slate-500">
                {product.reviewsCount.toLocaleString()} Verified Ratings & Reviews
              </span>
              <span className="text-xs font-semibold text-emerald-600">
                In Stock ({product.stock} left)
              </span>
            </div>
          </div>

          {/* Price + WOW! Deal Box */}
          <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black">{formatINR(product.discountPrice)}</span>
              {discount > 0 && (
                <>
                  <span className="text-base text-slate-400 line-through">{formatINR(product.basePrice)}</span>
                  <span className="rounded-md bg-emerald-600/15 px-2 py-0.5 text-xs font-bold text-emerald-600">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-black uppercase text-white">
                  WOW! DEAL
                </span>
                <span className="text-xs font-bold">
                  Buy at <span className="text-sm font-black text-emerald-500">{formatINR(wowDealPrice)}</span>
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-300">
                No-Cost EMI from <strong>{formatINR(monthlyEmi)}/mo</strong>
              </span>
            </div>
          </div>

          {/* Bank Offers, EMI & Exchange Offer Card */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-emerald-500" /> Available Offers & Exchange
            </h3>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-emerald-500">
                  <CreditCard className="h-3.5 w-3.5" /> Instant Bank Cashback
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Flat <strong>{formatINR(bankInstantOff)} off</strong> on HDFC, SBI & Axis Credit Cards.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-500">
                  <Sparkles className="h-3.5 w-3.5" /> ShopNova Coupon + SuperCoins
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Use <strong>NOVA10</strong> for extra 10% off + earn 4% SuperCoins.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5 text-indigo-400" /> Exchange Old Device (Up to ₹9,500 off):
              </span>
              <select
                value={exchangeValue}
                onChange={(e) => setExchangeValue(Number(e.target.value))}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold outline-none"
              >
                {EXCHANGE_DEVICES.map((d) => (
                  <option key={d.label} value={d.value}>
                    {d.label} {d.value > 0 ? `(-₹${d.value.toLocaleString("en-IN")})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Variants */}
          <div className="space-y-4">
            {product.variants?.colors?.length > 0 && (
              <div>
                <span className="text-xs font-bold uppercase text-slate-500">Color: {selectedColor}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={
                        "rounded-xl border px-4 py-2 text-xs font-semibold transition cursor-pointer " +
                        (selectedColor === color
                          ? "border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-amber-400 dark:bg-amber-400/10 dark:text-amber-300"
                          : "border-slate-300 dark:border-slate-700")
                      }
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.variants?.sizes?.length > 0 && (
              <div>
                <span className="text-xs font-bold uppercase text-slate-500">Variant / Size: {selectedSize}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={
                        "rounded-xl border px-4 py-2 text-xs font-semibold transition cursor-pointer " +
                        (selectedSize === size
                          ? "border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-amber-400 dark:bg-amber-400/10 dark:text-amber-300"
                          : "border-slate-300 dark:border-slate-700")
                      }
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Live Pincode Delivery & Dark-Store Estimator */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <MapPin className="h-4 w-4 text-amber-500" /> Check Delivery & Speed
              </span>
              <div className="flex gap-1.5 text-[11px]">
                {["813210", "110001", "560001"].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setPincode(sample);
                      evaluatePincode(sample);
                    }}
                    className="rounded-md border border-slate-300 px-2 py-0.5 text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={checkPincode} className="flex items-center gap-2 max-w-md">
              <Truck className="h-5 w-5 text-indigo-600 dark:text-amber-400 shrink-0" />
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Pincode (e.g. 813210)"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-amber-400 dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="submit"
                className="rounded-xl bg-indigo-950 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800 dark:bg-amber-400 dark:text-slate-950 cursor-pointer"
              >
                Check
              </button>
            </form>

            {pincodeError && <p className="mt-2 text-xs font-medium text-rose-500">{pincodeError}</p>}

            {deliveryInfo && (
              <div className="mt-3.5 space-y-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Delivering to {deliveryInfo.city}
                  </span>
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300">
                    {deliveryInfo.speed}
                  </span>
                </div>

                <p className="text-slate-600 dark:text-slate-300">
                  Estimated Arrival: <strong className="text-slate-900 dark:text-white">{deliveryInfo.eta}</strong> • Dispatched from <strong>{deliveryInfo.hub}</strong>
                </p>

                <div className="flex flex-wrap gap-4 pt-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <Truck className="h-3.5 w-3.5" /> {deliveryInfo.freeDelivery ? "FREE Express Delivery" : "₹49 Delivery Fee"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Banknote className="h-3.5 w-3.5 text-amber-500" /> {deliveryInfo.codAvailable ? "Cash on Delivery Available" : "Prepaid Only"}
                  </span>
                  <span className="flex items-center gap-1">
                    <RotateCcw className="h-3.5 w-3.5 text-indigo-400" /> 7-Day Easy Replacement
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Store className="h-4 w-4 text-indigo-600 dark:text-amber-400" />
              Sold by <strong className="text-slate-800 dark:text-slate-200">{product.seller}</strong> (4.8★)
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> 1 Year Brand Warranty
            </span>
          </div>

          {/* Frequently Bought Together Bundle */}
          {bundleItem.id !== product.id && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <h3 className="text-sm font-bold">Frequently Bought Together</h3>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="flex items-center gap-2.5 flex-1">
                  <img src={product.image} alt={product.title} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="text-xs">
                    <p className="font-bold line-clamp-1">{product.title}</p>
                    <p className="text-amber-500 font-extrabold">{formatINR(product.discountPrice)}</p>
                  </div>
                </div>

                <Plus className="h-4 w-4 text-slate-400 shrink-0" />

                <div
                  onClick={() => setBundleChecked(!bundleChecked)}
                  className="flex items-center gap-2.5 flex-1 rounded-xl border border-slate-200 dark:border-slate-800 p-2 cursor-pointer"
                >
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded border ${
                      bundleChecked ? "bg-amber-400 border-amber-400 text-slate-950" : "border-slate-500"
                    }`}
                  >
                    {bundleChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                  <img src={bundleItem.image} alt={bundleItem.title} className="h-12 w-12 rounded-lg object-cover" />
                  <div className="text-xs min-w-0">
                    <p className="font-bold line-clamp-1">{bundleItem.title}</p>
                    <p className="text-emerald-500 font-extrabold">{formatINR(bundleItem.discountPrice)}</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddBundle}
                className="w-full rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 py-2.5 text-xs font-bold text-amber-400 cursor-pointer"
              >
                Add {bundleChecked ? "Both Items" : "1 Item"} to Cart •{" "}
                {formatINR(product.discountPrice + (bundleChecked ? bundleItem.discountPrice : 0))}
              </button>
            </div>
          )}

          {/* Description & Key Specifications */}
          <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="text-base font-bold">Product Description</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{product.description}</p>

            {product.specs && (
              <div>
                <h3 className="mb-3 text-base font-bold">Key Specifications</h3>
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                  {Object.entries(product.specs).map(([key, val], i) => (
                    <div
                      key={key}
                      className={
                        "grid grid-cols-3 px-4 py-2.5 text-xs " +
                        (i % 2 === 0 ? "bg-slate-50 dark:bg-slate-900/60" : "bg-white dark:bg-slate-900")
                      }
                    >
                      <span className="font-semibold text-slate-500">{key}</span>
                      <span className="col-span-2 font-medium">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ProductReviewsSection productId={product.id} />

      {related.length > 0 && (
        <section className="pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Similar Products You May Like</h2>
            <Link to="/products" className="text-xs font-bold text-indigo-600 dark:text-amber-400">
              View More
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}