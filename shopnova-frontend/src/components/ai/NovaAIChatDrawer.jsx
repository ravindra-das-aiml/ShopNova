import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { useCompare } from "../../context/CompareContext";
import { PRODUCTS } from "../../data/mockCatalog";
import { aiAPI } from "../../services/api";
import { Sparkles, X, Send, ShoppingCart, Bot, Mic, MicOff, Scale, ExternalLink } from "lucide-react";

const INITIAL_CHIPS = [
  "Best 5G phone?",
  "Coding laptop",
  "Under ₹3,000 deals",
  "Home gym gear",
  "WFH desk setup",
  "Kitchen appliances",
  "Best ANC headphones",
  "Discount coupon",
];

export default function NovaAIChatDrawer({ isOpen, onClose }) {
  const { products, addToCart } = useStore();
  const { toggleCompare, isInCompare, setIsCompareOpen } = useCompare();
  const fullCatalog = PRODUCTS.length >= (products?.length || 0) ? PRODUCTS : products;

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [chips, setChips] = useState(INITIAL_CHIPS);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Namaste! Main Nova AI Concierge hoon 🚀 — mujhse budget deals (jaise 'under 3000'), phones, laptops, gym gear, ya kisi bhi product ke baare mein bolkar ya likhkar poochein!",
      recommendations: [],
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isOpen) return null;

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is supported in Chrome / Edge browsers.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setInput(spokenText);
      handleSend(null, spokenText);
    };
    recognition.start();
  };

  const handleSend = async (e, quickPrompt = null) => {
    if (e) e.preventDefault();
    const text = (quickPrompt || input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await aiAPI.chat(text, fullCatalog);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: res.reply,
          recommendations: res.recommendations || [],
        },
      ]);
      if (res.suggestions?.length) {
        setChips(res.suggestions);
      }
    } catch {
      const fallbackItems = fullCatalog.slice(0, 3);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Yeh rahe ShopNova ke top-rated picks! Checkout par coupon NOVA10 lagakar 10% instant discount paayein.",
          recommendations: fallbackItems,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCompare = (item) => {
    const fullItem = fullCatalog.find((p) => p.id === item.id) || item;
    if (!isInCompare(fullItem.id)) {
      toggleCompare(fullItem);
    }
    onClose();
    setIsCompareOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs">
      <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full flex flex-col text-white shadow-2xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Nova AI Shopping Concierge</h3>
              <p className="text-[11px] text-emerald-400">Online • Voice + Smart Catalog AI</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={"flex flex-col " + (m.role === "user" ? "items-end" : "items-start")}>
              <div
                className={
                  "max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed " +
                  (m.role === "user"
                    ? "bg-amber-400 text-slate-950 font-medium"
                    : "bg-slate-900 border border-slate-800 text-slate-100")
                }
              >
                {m.role === "ai" && (
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-semibold mb-1">
                    <Bot className="w-3.5 h-3.5" /> Nova AI
                  </div>
                )}
                {m.text}
              </div>

              {m.recommendations && m.recommendations.length > 0 && (
                <div className="mt-2.5 w-[88%] space-y-2">
                  {m.recommendations.map((item) => {
                    const fullItem = fullCatalog.find((p) => p.id === item.id) || item;
                    return (
                      <div
                        key={item.id}
                        className="bg-slate-900/90 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-2.5 flex items-center justify-between gap-2.5 transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={fullItem.image}
                            alt={fullItem.title}
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate text-white">{fullItem.title}</div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs font-bold text-amber-400">
                                ₹{Number(fullItem.discountPrice || fullItem.price || 0).toLocaleString("en-IN")}
                              </span>
                              {fullItem.slug && (
                                <Link
                                  to={`/product/${fullItem.slug}`}
                                  onClick={onClose}
                                  className="text-[10px] text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                                >
                                  View <ExternalLink className="w-2.5 h-2.5" />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 shrink-0">
                          <button
                            onClick={() =>
                              addToCart(fullItem, {
                                color: fullItem.variants?.colors?.[0],
                                size: fullItem.variants?.sizes?.[0],
                              })
                            }
                            className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center justify-center gap-1"
                          >
                            <ShoppingCart className="w-3 h-3" /> Add
                          </button>
                          <button
                            onClick={() => handleQuickCompare(fullItem)}
                            className="bg-slate-800 hover:bg-slate-700 text-indigo-300 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center justify-center gap-1"
                          >
                            <Scale className="w-2.5 h-2.5" /> Compare
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {loading && <div className="text-xs text-amber-400 animate-pulse">Nova AI analyzing 28+ products...</div>}
          <div ref={messagesEndRef} />
        </div>

        {/* Dynamic Multi-Topic Suggestion Chips */}
        <div className="px-4 py-2 border-t border-slate-900 flex gap-2 overflow-x-auto">
          {chips.map((q) => (
            <button
              key={q}
              onClick={() => handleSend(null, q)}
              className="shrink-0 text-xs bg-slate-900 hover:bg-indigo-950 border border-slate-800 hover:border-amber-400/50 px-3 py-1.5 rounded-full text-slate-200 transition"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-900 flex gap-2">
          <button
            type="button"
            onClick={handleVoiceInput}
            title="Speak to Nova AI"
            className={`px-3 rounded-xl flex items-center justify-center transition ${
              listening
                ? "bg-rose-500 text-white animate-pulse"
                : "bg-slate-800 hover:bg-slate-700 text-amber-400"
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? "Listening... Speak now" : "Ask by budget, need, or speak..."}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-4 rounded-xl flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}