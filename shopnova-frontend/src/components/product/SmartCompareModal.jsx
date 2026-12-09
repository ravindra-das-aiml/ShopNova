import { useState, useEffect } from "react";
import { Scale, X, Sparkles, Star, ShoppingBag, Trash2 } from "lucide-react";
import { useCompare } from "../../context/CompareContext";
import { useStore } from "../../context/StoreContext";
import { formatINR } from "../../utils/formatters";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

export default function SmartCompareModal() {
  const { compareItems, removeCompare, clearCompare, isCompareOpen, setIsCompareOpen } = useCompare();
  const { addToCart } = useStore();
  const [aiVerdict, setAiVerdict] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    setAiVerdict("");
  }, [compareItems]);

  if (compareItems.length === 0) return null;

  const allSpecKeys = Array.from(
    new Set(compareItems.flatMap((p) => Object.keys(p.specs || {})))
  );

  const handleAskNovaCompare = async () => {
    setLoadingAI(true);
    setAiVerdict("");
    try {
      const res = await fetch(`${API_BASE}/ai/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: compareItems }),
      });
      const data = await res.json();
      setAiVerdict(data.verdict || "Comparison complete.");
    } catch {
      const [p1, p2] = compareItems;
      const winner = p1.rating >= (p2?.rating || 0) ? p1 : p2;
      setAiVerdict(
        `🏆 Winner: ${winner.title} (${winner.rating}★) offers stronger overall value and user satisfaction.`
      );
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <>
      {/* Floating Bottom Compare Tray */}
      <div className="fixed bottom-4 left-1/2 z-40 w-[94%] max-w-2xl -translate-x-1/2 rounded-2xl border border-indigo-500/40 bg-slate-900/95 p-3 text-white shadow-2xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="flex items-center gap-1.5 rounded-lg bg-indigo-600/30 px-2.5 py-1 text-xs font-bold text-indigo-300">
              <Scale className="h-3.5 w-3.5" /> Compare ({compareItems.length}/3)
            </span>
            {compareItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs"
              >
                <img src={item.image} alt="" className="h-5 w-5 rounded object-cover" />
                <span className="max-w-[90px] truncate">{item.title}</span>
                <button
                  onClick={() => removeCompare(item.id)}
                  className="text-slate-400 hover:text-rose-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearCompare}
              className="rounded-lg px-2 py-1.5 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
            <button
              disabled={compareItems.length < 2}
              onClick={() => setIsCompareOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {compareItems.length < 2 ? "Add 1 More" : "Compare Now"}
            </button>
          </div>
        </div>
      </div>

      {/* Full Side-by-Side Comparison Modal */}
      {isCompareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-400" />
                <h2 className="text-lg font-bold">AI Smart Product Comparison</h2>
              </div>
              <button
                onClick={() => setIsCompareOpen(false)}
                className="rounded-lg bg-slate-800 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Ask Nova AI Banner */}
            <div className="mt-4 rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/80 to-purple-950/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" /> Confused which one to buy?
                  </p>
                  <p className="text-xs text-slate-300">
                    Let Nova AI analyze specs, price & ratings to pick the winner for you.
                  </p>
                </div>
                <button
                  onClick={handleAskNovaCompare}
                  disabled={loadingAI}
                  className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow transition hover:bg-amber-300 disabled:opacity-50"
                >
                  {loadingAI ? "Nova AI Analyzing..." : "Ask Nova AI: Who Wins?"}
                </button>
              </div>

              {aiVerdict && (
                <div className="mt-3 whitespace-pre-line rounded-xl border border-slate-700/80 bg-slate-950/80 p-3.5 text-xs leading-relaxed text-slate-200">
                  {aiVerdict}
                </div>
              )}
            </div>

            {/* Comparison Table */}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="p-3 text-slate-400">Feature</th>
                    {compareItems.map((p) => (
                      <th key={p.id} className="min-w-[180px] p-3 align-top">
                        <div className="relative">
                          <button
                            onClick={() => removeCompare(p.id)}
                            className="absolute right-0 top-0 rounded bg-slate-800 p-1 text-slate-400 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-24 w-24 rounded-xl object-cover"
                          />
                          <p className="mt-2 text-[11px] font-semibold text-indigo-400">{p.brand}</p>
                          <p className="mt-0.5 line-clamp-2 text-sm font-bold text-white">{p.title}</p>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  <tr>
                    <td className="p-3 font-semibold text-slate-400">Offer Price</td>
                    {compareItems.map((p) => (
                      <td key={p.id} className="p-3 text-base font-bold text-amber-400">
                        {formatINR(p.discountPrice)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-400">Rating</td>
                    {compareItems.map((p) => (
                      <td key={p.id} className="p-3">
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 font-bold text-white">
                          {p.rating} <Star className="h-3 w-3 fill-white" />
                        </span>{" "}
                        <span className="text-slate-400">({p.reviewsCount.toLocaleString()})</span>
                      </td>
                    ))}
                  </tr>
                  {allSpecKeys.map((key) => (
                    <tr key={key}>
                      <td className="p-3 font-semibold text-slate-400">{key}</td>
                      {compareItems.map((p) => (
                        <td key={p.id} className="p-3 text-slate-200">
                          {p.specs?.[key] || "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="p-3 font-semibold text-slate-400">Action</td>
                    {compareItems.map((p) => (
                      <td key={p.id} className="p-3">
                        <button
                          onClick={() =>
                            addToCart(p, {
                              color: p.variants?.colors?.[0],
                              size: p.variants?.sizes?.[0],
                            })
                          }
                          className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 font-bold text-slate-950 hover:bg-amber-400"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}