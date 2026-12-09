import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { orderAPI } from "../../services/api";
import { Package, Award, LogOut, CheckCircle2, Navigation, MapPin, Truck, Phone, X, Sparkles } from "lucide-react";

function LiveTrackingModal({ order, onClose }) {
  const [progress, setProgress] = useState(68);
  const [etaMins, setEtaMins] = useState(18);

  useEffect(() => {
    if (!order) return;
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 95 ? 68 : prev + 1));
      setEtaMins((prev) => (prev <= 4 ? 18 : prev - 1));
    }, 2500);
    return () => clearInterval(timer);
  }, [order]);

  if (!order) return null;

  const riderX = 60 + (progress / 100) * 380;
  const riderY = 155 - Math.sin((progress / 100) * Math.PI) * 75;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-400">
              <Navigation className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Live Order Radar • #{order.id}</h3>
              <p className="text-xs text-emerald-400">Out for Delivery • Arriving in ~{etaMins} mins</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl bg-slate-800 p-2 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive Animated Route Map */}
        <div className="relative bg-slate-950 p-4">
          <svg viewBox="0 0 500 210" className="w-full h-52 rounded-2xl border border-slate-800 bg-[#0b1222]">
            {/* City Grid Lines */}
            <g stroke="#1e293b" strokeWidth="1">
              <line x1="0" y1="50" x2="500" y2="50" />
              <line x1="0" y1="105" x2="500" y2="105" />
              <line x1="0" y1="160" x2="500" y2="160" />
              <line x1="120" y1="0" x2="120" y2="210" />
              <line x1="250" y1="0" x2="250" y2="210" />
              <line x1="380" y1="0" x2="380" y2="210" />
            </g>

            {/* Full Route Path */}
            <path
              d="M 60 155 Q 250 10 440 155"
              fill="none"
              stroke="#334155"
              strokeWidth="6"
              strokeDasharray="8 6"
              strokeLinecap="round"
            />

            {/* Active Completed Route */}
            <path
              d="M 60 155 Q 250 10 440 155"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="460"
              strokeDashoffset={460 - (progress / 100) * 460}
            />

            {/* Warehouse Pin */}
            <circle cx="60" cy="155" r="9" fill="#6366f1" />
            <text x="32" y="182" fill="#94a3b8" fontSize="11" fontWeight="bold">Dispatch Hub</text>

            {/* Destination Home Pin */}
            <circle cx="440" cy="155" r="10" fill="#10b981" />
            <text x="405" y="182" fill="#34d399" fontSize="11" fontWeight="bold">Your Doorstep</text>

            {/* Live Moving Rider Marker */}
            <g transform={`translate(${riderX}, ${riderY})`}>
              <circle r="16" fill="#fbbf24" fillOpacity="0.25" />
              <circle r="9" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.5" />
            </g>
          </svg>

          {/* Live Rider Card */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-400">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Rohan Verma • ShopNova Express Partner</p>
                <p className="text-[11px] text-slate-400">4.9★ Rated • Vaccinated • Live GPS Active ({progress}% route done)</p>
              </div>
            </div>
            <a
              href="tel:+919876543210"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/25"
            >
              <Phone className="h-3.5 w-3.5" /> Call Rider
            </a>
          </div>

          {/* Milestone Timeline */}
          <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[11px]">
            {["Order Confirmed", "Packed at Hub", "Out for Delivery", "Delivered"].map((step, i) => {
              const active = i <= 2;
              return (
                <div
                  key={step}
                  className={`rounded-xl border p-2 ${
                    active
                      ? "border-amber-400/40 bg-amber-400/10 text-amber-300 font-semibold"
                      : "border-slate-800 bg-slate-900/50 text-slate-500"
                  }`}
                >
                  {step}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrdersAndProfile() {
  const { user, logoutUser, orders, setOrders } = useStore();
  const [loading, setLoading] = useState(true);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    orderAPI.getMyOrders()
      .then((dbOrders) => {
        if (Array.isArray(dbOrders) && dbOrders.length > 0) {
          setOrders(dbOrders);
        }
      })
      .catch((err) => console.log("Order fetch error:", err.message))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  const displayOrders = orders.length > 0 ? orders : [
    {
      id: "SN-2026-8841",
      date: "Today, 09:30 PM",
      paymentMethod: "Razorpay / UPI",
      payment_status: "paid",
      total: 58999,
      items: [
        {
          title: "NovaPhone X1 Pro 5G (Titanium Black, 256 GB)",
          quantity: 1,
          price: 58999,
          status: "Out for Delivery",
        },
      ],
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 text-white">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 font-black text-2xl flex items-center justify-center">
            {(user.full_name || user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold">{user.full_name || user.name}</h1>
            <p className="text-sm text-slate-400">{user.email} {user.phone ? `• ${user.phone}` : ""}</p>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-amber-300 uppercase font-semibold">
                {user.role || "customer"}
              </span>
              <span className="text-xs flex items-center gap-1 text-emerald-400 font-medium">
                <Award className="w-3.5 h-3.5" /> {user.loyalty_points || 120} SuperCoins
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            logoutUser();
            navigate("/");
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-sm font-medium"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
        <Package className="w-5 h-5 text-amber-400" /> My Orders & Live Tracking ({displayOrders.length})
      </h2>

      {loading ? (
        <div className="text-slate-400 text-sm">Loading your orders...</div>
      ) : (
        <div className="space-y-4">
          {displayOrders.map((order) => (
            <div
              key={order.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-xs text-slate-400">Order ID: </span>
                  <span className="font-mono font-bold text-amber-400">{order.id}</span>
                  <span className="text-xs text-slate-500 ml-3">{order.date}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">
                    {order.payment_method || order.paymentMethod}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {order.payment_status === "paid" ? "Paid & Confirmed" : "Confirmed"}
                  </span>
                  <button
                    onClick={() => setTrackingOrder(order)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Track Live on Map
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-12 h-12 rounded-lg object-cover bg-slate-950"
                        />
                      )}
                      <div>
                        <div className="text-sm font-medium">{item.title}</div>
                        <div className="text-xs text-slate-400">
                          Qty: {item.quantity} × ₹{(item.unit_price || item.price)?.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-amber-300 font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> {item.status || "Out for Delivery"}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-800 text-sm">
                <span className="text-slate-400">Total Paid</span>
                <span className="font-bold text-base text-white">
                  ₹{Number(order.total).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <LiveTrackingModal order={trackingOrder} onClose={() => setTrackingOrder(null)} />
    </div>
  );
}

export { OrdersAndProfile as OrdersPage, OrdersAndProfile as ProfilePage };