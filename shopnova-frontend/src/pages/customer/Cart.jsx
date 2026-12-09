import React from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";

export default function Cart() {
  const store = useStore();
  const cart = store?.cart || [];
  const navigate = useNavigate();

  const handleQtyChange = (item, delta) => {
    const newQty = (item.quantity || 1) + delta;
    if (store.updateQuantity) {
      store.updateQuantity(item.id, newQty);
    } else if (store.addToCart && delta > 0) {
      store.addToCart(item, 1);
    } else if (store.removeFromCart && newQty <= 0) {
      store.removeFromCart(item.id);
    }
  };

  const handleRemove = (id) => {
    if (store.removeFromCart) {
      store.removeFromCart(id);
    }
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || item.discount_price || 0) * (item.quantity || 1),
    0
  );
  const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-white px-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4">
          <ShoppingBag className="w-8 h-8 text-amber-400" />
        </div>
        <h2 className="text-xl font-bold mb-2">Your ShopNova Cart is Empty</h2>
        <p className="text-slate-400 text-sm mb-6">Add products from our catalog to start shopping.</p>
        <button
          onClick={() => navigate("/products")}
          className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm"
        >
          Explore Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white">
      <h1 className="text-2xl font-bold mb-6">
        Shopping Cart ({cart.reduce((s, i) => s + (i.quantity || 1), 0)} Items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => {
            const unitPrice = Number(item.price || item.discount_price || 0);
            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.image || item.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300"}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover bg-slate-950"
                  />
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{item.brand || "ShopNova Assured"}</p>
                    <p className="text-amber-400 font-bold mt-1.5">
                      ₹{unitPrice.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl">
                    <button
                      onClick={() => handleQtyChange(item, -1)}
                      className="p-2 text-slate-400 hover:text-white"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.quantity || 1}</span>
                    <button
                      onClick={() => handleQtyChange(item, 1)}
                      className="p-2 text-slate-400 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleRemove(item.id)}
                    className="p-2 rounded-xl text-red-400 hover:bg-red-500/10"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-4">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <div className="space-y-2.5 text-sm border-t border-slate-800 pt-4">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Delivery Charges</span>
              <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
            </div>
            <div className="flex justify-between font-bold text-base border-t border-slate-800 pt-3">
              <span>Total Amount</span>
              <span className="text-amber-400">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            onClick={() => navigate("/checkout")}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Safe & Secure Checkout</span>
          </div>
        </div>
      </div>
    </div>
  );
}