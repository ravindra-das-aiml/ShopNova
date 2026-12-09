import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HelpCircle, Package, Truck, RotateCcw, CreditCard, ShieldCheck,
  UserCheck, MessageSquare, Send, CheckCircle2, Clock, MapPin,
  FileText, PhoneCall, ChevronRight, Sparkles, AlertCircle, Calendar
} from "lucide-react";
import { PRODUCTS } from "../../data/mockCatalog";
import { useStore } from "../../context/StoreContext";
import { formatINR } from "../../utils/formatters";

const HELP_TOPICS = [
  { id: "delivery", label: "Delivery related", icon: Truck },
  { id: "login", label: "Login and my account", icon: UserCheck },
  { id: "refunds", label: "Refunds related", icon: RotateCcw },
  { id: "emi", label: "ShopNova EMI & Pay Later", icon: CreditCard },
  { id: "payment", label: "Payment & UPI", icon: ShieldCheck },
  { id: "returns", label: "Returns & Pickup related", icon: Package },
  { id: "cancel", label: "Cancellation related", icon: AlertCircle },
];

const QUICK_CHAT_PROMPTS = [
  "Where is my order?",
  "Get delivery agent's number",
  "Is faster delivery possible?",
  "Get my bill or invoice",
];

export default function HelpCenter() {
  const { user } = useStore();
  const [selectedTopic, setSelectedTopic] = useState("delivery");
  const [selectedOrderIdx, setSelectedOrderIdx] = useState(0);
  const [deliveryDate, setDeliveryDate] = useState("Tomorrow, 11 AM – 4 PM");
  const [dateChanged, setDateChanged] = useState(false);

  const sampleOrders = [
    {
      orderId: "SNV-2026-8841",
      product: PRODUCTS[0],
      status: "Out For Delivery",
      step: 3,
      address: "Alang, Sabour Block, Bhagalpur, Bihar - 813210",
      agent: "Vikram Kumar (+91 98350-44120)",
      paymentMode: "UPI • Paid",
    },
    {
      orderId: "SNV-2026-7729",
      product: PRODUCTS[4],
      status: "Shipped",
      step: 2,
      address: "Tech Hub Campus, Kharar / Mohali Road - 140301",
      agent: "Assigned upon arrival at hub",
      paymentMode: "HDFC Credit Card EMI",
    },
    {
      orderId: "SNV-2026-6510",
      product: PRODUCTS[16],
      status: "Delivered",
      step: 4,
      address: "Alang, Sabour Block, Bhagalpur, Bihar - 813210",
      agent: "Delivered by Rajesh Sharma",
      paymentMode: "SuperCoins + UPI",
    },
  ].filter((o) => o.product);

  const activeOrder = sampleOrders[selectedOrderIdx] || sampleOrders[0];

  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: `Hi ${(user?.name || "Ravindra").split(" ")[0]}! I'm Nova Support Assistant. Select a quick option below or type your query for Order #${activeOrder.orderId}.`,
      time: "Just now",
    },
  ]);
  const [chatInput, setChatInput] = useState("");

  const handleQuickPrompt = (promptText) => {
    const userMsg = { sender: "user", text: promptText, time: "Now" };
    let replyText = "";

    if (promptText.includes("Where is my order")) {
      replyText = `Your ${activeOrder.product.title} (Order #${activeOrder.orderId}) is currently "${activeOrder.status}" and scheduled for ${deliveryDate} at ${activeOrder.address}.`;
    } else if (promptText.includes("agent")) {
      replyText = `Delivery Executive for Order #${activeOrder.orderId}: ${activeOrder.agent}. You can call directly once the parcel is Out for Delivery.`;
    } else if (promptText.includes("faster")) {
      replyText = `Priority Express Delivery is already active on Order #${activeOrder.orderId}! You can also reschedule your slot using the "Change Date" button in the tracker.`;
    } else if (promptText.includes("bill") || promptText.includes("invoice")) {
      replyText = `Tax Invoice #INV-${activeOrder.orderId} for ${formatINR(activeOrder.product.discountPrice)} has been generated and sent to your registered email. You can also download it from My Orders.`;
    } else {
      replyText = `We have logged your request regarding "${promptText}" for Order #${activeOrder.orderId}. A senior specialist will update you within 15 minutes.`;
    }

    setChatMessages((prev) => [
      ...prev,
      userMsg,
      { sender: "bot", text: replyText, time: "Now" },
    ]);
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    handleQuickPrompt(chatInput.trim());
    setChatInput("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      {/* Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-indigo-600 dark:text-amber-400" />
            ShopNova 24x7 Help Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track orders, manage returns & refunds, download invoices, or chat live with Nova AI Support
          </p>
        </div>
        <Link
          to="/orders"
          className="rounded-xl bg-indigo-600 dark:bg-amber-400 px-4 py-2 text-xs font-extrabold text-white dark:text-slate-950 hover:opacity-90"
        >
          View All My Orders →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Type of Issue & Help Topics */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">
              Help Topics
            </h2>
            <div className="space-y-1">
              {HELP_TOPICS.map((topic) => {
                const IconComp = topic.icon;
                const active = selectedTopic === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopic(topic.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white dark:bg-amber-400 dark:text-slate-950"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <IconComp className="h-4 w-4 shrink-0" />
                      {topic.label}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 opacity-70" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Level Escalation Matrix (Like Flipkart Help Center) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100">
              Resolution Escalation Matrix
            </h3>
            <div className="space-y-2 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                <strong className="text-indigo-600 dark:text-amber-400 block">Level 1 • Nova Virtual Assistant</strong>
                Instant order tracking, invoice download & slot changes (24x7)
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                <strong className="text-indigo-600 dark:text-amber-400 block">Level 2 • Customer Support Specialist</strong>
                Callback within 15 mins for refunds & pickup escalations
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                <strong className="text-indigo-600 dark:text-amber-400 block">Level 3 • Grievance Redressal Officer</strong>
                Guaranteed resolution within 48 hours
              </div>
            </div>
          </div>
        </aside>

        {/* Center Column: Select Order + Step-by-Step Live Order Tracker */}
        <div className="lg:col-span-5 space-y-5">
          {/* Which item are you facing an issue with? */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs space-y-3">
            <h2 className="text-sm font-extrabold">
              Which item are you facing an issue with?
            </h2>
            <div className="space-y-2.5">
              {sampleOrders.map((ord, idx) => {
                const isSelected = idx === selectedOrderIdx;
                return (
                  <div
                    key={ord.orderId}
                    onClick={() => {
                      setSelectedOrderIdx(idx);
                      setDateChanged(false);
                    }}
                    className={`flex items-center gap-3 rounded-xl border p-3 transition cursor-pointer ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/70 dark:border-amber-400 dark:bg-amber-400/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-400"
                    }`}
                  >
                    <img
                      src={ord.product.image}
                      alt={ord.product.title}
                      className="h-12 w-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{ord.product.title}</p>
                      <p className="text-[11px] text-slate-500">Order #{ord.orderId}</p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold ${
                          ord.status === "Delivered"
                            ? "text-emerald-500"
                            : "text-amber-500"
                        }`}
                      >
                        ● {ord.status}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Order Tracking Timeline + Change Date */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-slate-400">LIVE TRACKER</span>
                <h3 className="text-sm font-extrabold">Order #{activeOrder.orderId}</h3>
              </div>
              {activeOrder.step < 4 && (
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryDate("Sunday, 10 AM – 2 PM");
                    setDateChanged(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-600/30 dark:border-amber-400/40 px-2.5 py-1 text-[11px] font-bold text-indigo-600 dark:text-amber-400 hover:bg-amber-400/10 cursor-pointer"
                >
                  <Calendar className="h-3 w-3" /> {dateChanged ? "Slot Updated ✓" : "Change Date"}
                </button>
              )}
            </div>

            <div className="space-y-3 border-l-2 border-emerald-500 pl-4 ml-2 text-xs">
              <div>
                <p className="font-bold text-emerald-500 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Order Confirmed
                </p>
                <p className="text-[11px] text-slate-500">Seller packed & verified quality check</p>
              </div>
              <div>
                <p className={`font-bold flex items-center gap-1.5 ${activeOrder.step >= 2 ? "text-emerald-500" : "text-slate-400"}`}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Shipped via ShopNova Express
                </p>
                <p className="text-[11px] text-slate-500">Dispatched from Mother Hub</p>
              </div>
              <div>
                <p className={`font-bold flex items-center gap-1.5 ${activeOrder.step >= 3 ? "text-amber-500" : "text-slate-400"}`}>
                  <Clock className="h-3.5 w-3.5" /> {activeOrder.status}
                </p>
                <p className="text-[11px] text-slate-500">Expected: {deliveryDate}</p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1.5 text-xs">
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Delivery Address:</strong> {activeOrder.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-500 shrink-0" />
                <span><strong>Payment:</strong> {activeOrder.paymentMode} ({formatINR(activeOrder.product.discountPrice)})</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Order Support Chat ("Chat with us") */}
        <div className="lg:col-span-4">
          <div className="flex h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg">
            {/* Chat Header */}
            <div className="flex items-center justify-between bg-indigo-950 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-indigo-950 font-black">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold">24x7 Support Chat</h3>
                  <p className="text-[10px] text-emerald-400">● Online • Instant Resolution</p>
                </div>
              </div>
              <a
                href="tel:18002089898"
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold hover:bg-white/20"
              >
                <PhoneCall className="h-3 w-3 text-amber-400" /> Call
              </a>
            </div>

            {/* Active Product Context Strip */}
            <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5">
              <img
                src={activeOrder.product.image}
                alt={activeOrder.product.title}
                className="h-9 w-9 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">{activeOrder.product.title}</p>
                <p className="text-[10px] text-slate-500">#{activeOrder.orderId} • {activeOrder.status}</p>
              </div>
            </div>

            {/* Chat Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                    msg.sender === "user"
                      ? "ml-auto bg-indigo-600 text-white dark:bg-amber-400 dark:text-slate-950 font-semibold"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  }`}
                >
                  <span>{msg.text}</span>
                  <span className="mt-1 text-[9px] opacity-60 self-end">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Quick Tap Buttons (Flipkart Style) */}
            <div className="border-t border-slate-200 dark:border-slate-800 px-3 py-2 flex flex-wrap gap-1.5 bg-slate-50/70 dark:bg-slate-950/70">
              {QUICK_CHAT_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleQuickPrompt(q)}
                  className="rounded-full border border-indigo-500/30 dark:border-amber-400/40 bg-white dark:bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-indigo-700 dark:text-amber-300 hover:bg-amber-400/15 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Message Input */}
            <form
              onSubmit={handleSendChat}
              className="flex items-center gap-2 border-t border-slate-200 dark:border-slate-800 p-2.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about delivery, refund, or invoice..."
                className="flex-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-400 p-2 text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}