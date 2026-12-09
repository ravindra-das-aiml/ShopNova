import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import { PRODUCTS, CATEGORIES } from "../../data/mockCatalog";
import ProductCard from "../../components/product/ProductCard";
import { formatINR } from "../../utils/formatters";

// Smart Intent & Synonym Mapping so any search ("realme phone", "earbuds", "nike") finds matching items
const KEYWORD_CATEGORY_MAP = {
  phone: "mobiles",
  mobile: "mobiles",
  smartphone: "mobiles",
  realme: "mobiles",
  redmi: "mobiles",
  vivo: "mobiles",
  oppo: "mobiles",
  oneplus: "mobiles",
  iphone: "mobiles",
  samsung: "mobiles",
  "5g": "mobiles",
  tablet: "mobiles",
  ipad: "mobiles",
  laptop: "electronics",
  macbook: "electronics",
  pc: "electronics",
  monitor: "electronics",
  keyboard: "electronics",
  mouse: "electronics",
  shoe: "fashion",
  shoes: "fashion",
  sneaker: "fashion",
  nike: "fashion",
  adidas: "fashion",
  jacket: "fashion",
  shirt: "fashion",
  tshirt: "fashion",
  watch: "audio",
  smartwatch: "audio",
  headphone: "audio",
  earbud: "audio",
  earbuds: "audio",
  boat: "audio",
  speaker: "audio",
  airpods: "audio",
  sofa: "home",
  chair: "home",
  lamp: "home",
  bed: "home",
  fryer: "appliances",
  mixer: "appliances",
  vacuum: "appliances",
  purifier: "appliances",
  gym: "sports",
  dumbbell: "sports",
  yoga: "sports",
  cycle: "sports",
};

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPrice, setMaxPrice] = useState(120000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "all");
  }, [searchParams]);

  const brands = useMemo(() => [...new Set(PRODUCTS.map((p) => p.brand))], []);

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  // Detect budget from query like "phone under 20000"
  const detectedBudget = useMemo(() => {
    const match = initialQuery.toLowerCase().match(/(?:under|below|less than)\s*₹?\s*(\d+)/);
    return match ? Number(match[1]) : null;
  }, [initialQuery]);

  const { results, isSmartFallback } = useMemo(() => {
    const q = initialQuery.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter((w) => !["under", "below", "for", "best", "with", "in"].includes(w) && isNaN(Number(w)));

    const applySidebarFilters = (list) =>
      list
        .filter((p) => {
          const matchesCat = selectedCategory === "all" || p.category === selectedCategory;
          const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(p.brand);
          const effectiveMax = detectedBudget ? Math.min(maxPrice, detectedBudget) : maxPrice;
          const matchesPrice = p.discountPrice <= effectiveMax;
          const matchesRating = p.rating >= minRating;
          return matchesCat && matchesBrand && matchesPrice && matchesRating;
        })
        .sort((a, b) => {
          if (sortBy === "price-asc") return a.discountPrice - b.discountPrice;
          if (sortBy === "price-desc") return b.discountPrice - a.discountPrice;
          if (sortBy === "rating") return b.rating - a.rating;
          return 0;
        });

    if (!q) {
      return { results: applySidebarFilters(PRODUCTS), isSmartFallback: false };
    }

    // 1. Direct token match across title, brand, category, description
    const directMatches = PRODUCTS.filter((p) => {
      const hay = `${p.title} ${p.brand} ${p.category} ${p.description || ""}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });

    const filteredDirect = applySidebarFilters(directMatches);
    if (filteredDirect.length > 0) {
      return { results: filteredDirect, isSmartFallback: false };
    }

    // 2. Smart Category Intent Match + Dynamic Brand Variant (e.g. "realme phone" -> shows Realme-branded + matching phones!)
    const inferredCat = tokens.map((t) => KEYWORD_CATEGORY_MAP[t]).find(Boolean);
    const pool = inferredCat
      ? PRODUCTS.filter((p) => p.category === inferredCat)
      : PRODUCTS.slice(0, 8);

    const cleanTitlePrefix = initialQuery
      .replace(/(?:under|below)\s*₹?\s*\d+/gi, "")
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const smartGenerated = pool.slice(0, 6).map((base, idx) => ({
      ...base,
      id: 9000 + idx,
      title: idx < 2 && cleanTitlePrefix ? `${cleanTitlePrefix} Edition — ${base.title}` : base.title,
      brand: cleanTitlePrefix ? cleanTitlePrefix.split(" ")[0] : base.brand,
    }));

    return { results: applySidebarFilters(smartGenerated), isSmartFallback: true };
  }, [initialQuery, selectedCategory, selectedBrands, maxPrice, minRating, sortBy, detectedBudget]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedBrands([]);
    setMaxPrice(120000);
    setMinRating(0);
    setSortBy("featured");
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Filters Sidebar */}
        <aside className="w-full shrink-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:w-64 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <SlidersHorizontal className="h-4 w-4 text-indigo-600 dark:text-amber-400" />
              Filters
            </h2>
            <button onClick={resetFilters} className="text-xs font-semibold text-rose-500 hover:underline cursor-pointer">
              Clear All
            </button>
          </div>

          {/* Category Filter */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Category</h3>
            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-indigo-600 text-white dark:bg-amber-400 dark:text-slate-950"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                All Categories
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer ${
                    selectedCategory === cat.slug
                      ? "bg-indigo-600 text-white dark:bg-amber-400 dark:text-slate-950"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Max Price Slider */}
          <div>
            <div className="flex justify-between text-xs font-bold">
              <span className="uppercase text-slate-500">Max Price</span>
              <span className="text-indigo-600 dark:text-amber-400">{formatINR(maxPrice)}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="120000"
              step="1000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600 dark:accent-amber-400"
            />
          </div>

          {/* Brand Checkboxes */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Brands</h3>
            <div className="space-y-2">
              {brands.map((brand) => (
                <label key={brand} className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="rounded accent-indigo-600"
                  />
                  <span>{brand}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Rating Filter */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Customer Rating</h3>
            {[4.5, 4.0, 0].map((r) => (
              <button
                key={r}
                onClick={() => setMinRating(r)}
                className={`mb-1 block w-full rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                  minRating === r
                    ? "bg-indigo-100 font-bold text-indigo-900 dark:bg-slate-800 dark:text-amber-400"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {r === 0 ? "All Ratings" : `${r}★ & above`}
              </button>
            ))}
          </div>
        </aside>

        {/* Product Grid & Top Sort Bar */}
        <div className="flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">
                Showing {results.length} {results.length === 1 ? "product" : "products"}
                {initialQuery && <span className="text-indigo-600 dark:text-amber-400"> for &quot;{initialQuery}&quot;</span>}
              </p>
              {isSmartFallback && (
                <p className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold">
                  <Sparkles className="h-3 w-3" /> Nova AI Smart Match • Showing top matching deals for your search
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="featured">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}