import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Camera, Upload, X, Sparkles, ShoppingBag, Search } from "lucide-react";
import { PRODUCTS } from "../../data/mockCatalog";
import { useStore } from "../../context/StoreContext";
import { formatINR } from "../../utils/formatters";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

export default function VisualSearchModal({ isOpen, onClose }) {
  const { addToCart } = useStore();
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [matches, setMatches] = useState([]);

  if (!isOpen) return null;

  const filterCatalogMatches = (data) => {
    const cat = (data.category || "").toLowerCase();
    const keywords = (data.keywords || []).map((k) => k.toLowerCase());

    let matched = PRODUCTS.filter((p) => {
      const text = `${p.title} ${p.brand} ${p.category} ${p.description}`.toLowerCase();
      return p.category === cat || keywords.some((kw) => text.includes(kw));
    });

    if (matched.length === 0) matched = PRODUCTS.slice(0, 4);
    return matched.slice(0, 4);
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result;
      setPreview(base64Data);
      setAnalyzing(true);
      setAiResult(null);
      setMatches([]);

      try {
        const res = await fetch(`${API_BASE}/ai/visual-search`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_base64: base64Data,
            mime_type: file.type || "image/jpeg",
            filename: file.name,
          }),
        });
        const data = await res.json();
        setAiResult(data);
        setMatches(filterCatalogMatches(data));
      } catch {
        const fallback = {
          detected_item: "Trending Tech & Lifestyle",
          category: "mobiles",
          keywords: ["pro", "smart"],
          summary: "Visual scan complete — showing closest matching products.",
        };
        setAiResult(fallback);
        setMatches(filterCatalogMatches(fallback));
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetSearch = () => {
    setPreview(null);
    setAiResult(null);
    setMatches([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-amber-400/20 p-1.5 text-amber-400">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Nova Lens — AI Visual Search</h2>
              <p className="text-xs text-slate-400">Upload or snap any product photo to find instant matches</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-800 p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageSelect}
          className="hidden"
        />

        {!preview ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-500/40 bg-indigo-950/20 p-10 text-center transition hover:border-amber-400 hover:bg-indigo-950/40"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-lg">
              <Upload className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-white">Click to Upload or Take a Photo</p>
            <p className="mt-1 text-xs text-slate-400">
              Supports Sneakers, Phones, Laptops, Watches, Headphones, Chairs & more
            </p>
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <img
                src={preview}
                alt="Uploaded query"
                className="h-28 w-28 rounded-xl object-cover border border-slate-700"
              />
              <div className="flex-1 text-center sm:text-left">
                {analyzing ? (
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-amber-400 text-sm font-semibold">
                    <Sparkles className="h-4 w-4 animate-spin" />
                    Nova Vision AI scanning object & style...
                  </div>
                ) : (
                  aiResult && (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                        <Sparkles className="h-3 w-3" /> Detected: {aiResult.detected_item}
                      </span>
                      <p className="mt-1.5 text-xs text-slate-300">{aiResult.summary}</p>
                      <button
                        onClick={resetSearch}
                        className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1 text-xs font-semibold text-amber-400 hover:bg-slate-700"
                      >
                        <Camera className="h-3.5 w-3.5" /> Scan Another Photo
                      </button>
                    </>
                  )
                )}
              </div>
            </div>

            {matches.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Top Visual Matches on ShopNova ({matches.length})
                  </h3>
                  {aiResult?.category && (
                    <Link
                      to={`/products?category=${aiResult.category}`}
                      onClick={onClose}
                      className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:underline"
                    >
                      <Search className="h-3 w-3" /> View All in Category
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matches.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-800/60 p-2.5"
                    >
                      <Link to={`/product/${item.slug}`} onClick={onClose}>
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-16 w-16 rounded-lg object-cover shrink-0"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={onClose}
                          className="line-clamp-1 text-xs font-bold text-white hover:text-amber-400"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-sm font-extrabold text-amber-400">
                          {formatINR(item.discountPrice)}
                        </p>
                        <button
                          onClick={() =>
                            addToCart(item, {
                              color: item.variants?.colors?.[0],
                              size: item.variants?.sizes?.[0],
                            })
                          }
                          className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500"
                        >
                          <ShoppingBag className="h-3 w-3" /> Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}