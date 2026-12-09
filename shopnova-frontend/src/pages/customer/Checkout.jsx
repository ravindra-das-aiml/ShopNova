import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { orderAPI } from "../../services/api";
import { ShieldCheck, CreditCard, Truck, Tag, CheckCircle2, ArrowLeft } from "lucide-react";

export default function Checkout() {
  const { cart, user, placeOrder } = useStore();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [address, setAddress] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    street: "",
    city: "Bhagalpur",
    state: "Bihar",
    pincode: "813210",
  });

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const total = subtotal - discount + shipping;

  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === "NOVA10") {
      setCouponApplied(true);
      setError("");
    } else {
      setCouponApplied(false);
      setError("Invalid coupon. Try NOVA10 for 10% off!");
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/auth");
      return;
    }
    if (cart.length === 0) return;

    setLoading(true);
    setError("");

    try {
      const payload = {
        items: cart.map((item) => ({
          product_id: Number(item.id),
          quantity: item.quantity,
        })),
        shipping_address: address,
        payment_method: paymentMethod,
        coupon_code: couponApplied ? "NOVA10" : null,
      };

      const orderRes = await orderAPI.checkout(payload);

      // If Online Razorpay Payment is chosen, verify payment in dev/test mode
      if (paymentMethod === "RAZORPAY") {
        await orderAPI.verifyPayment({
          order_number: orderRes.order_number,
          razorpay_order_id: orderRes.razorpay_order_id,
          razorpay_payment_id: `pay_sim_${Date.now()}`,
          razorpay_signature: "dev_verified_signature",
        });
      }

      // Clear local cart & sync local orders state
      placeOrder({
        id: orderRes.order_number,
        total: orderRes.total_amount,
        paymentMethod,
        shippingAddress: address,
      });

      navigate("/orders");
    } catch (err) {
      setError(err.message || "Checkout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-white px-4">
        <p className="text-slate-400 mb-4">Your cart is empty.</p>
        <button
          onClick={() => navigate("/products")}
          className="bg-amber-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white">
      <button
        onClick={() => navigate("/cart")}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Cart
      </button>

      <h1 className="text-2xl font-bold mb-6">Secure Checkout</h1>

      {!user && (
        <div className="mb-6 p-4 rounded-xl bg-amber-400/10 border border-amber-400/40 flex items-center justify-between">
          <span className="text-sm text-amber-300">
            Please login to save your order to your ShopNova account.
          </span>
          <button
            onClick={() => navigate("/auth")}
            className="bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg"
          >
            Login Now
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-amber-400" /> Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={address.full_name}
                onChange={(e) => setAddress({ ...address, full_name: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-400"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number"
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-400"
              />
              <input
                type="text"
                required
                placeholder="House No, Street, Landmark"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-400"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-400"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  required
                  placeholder="Pincode"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-400" /> Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod("RAZORPAY")}
                className={`p-4 rounded-xl border text-left transition ${
                  paymentMethod === "RAZORPAY"
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-slate-800 bg-slate-950"
                }`}
              >
                <div className="font-semibold text-sm">Razorpay Online (UPI / Card)</div>
                <div className="text-xs text-slate-400 mt-1">Instant confirmation & +2x SuperCoins</div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`p-4 rounded-xl border text-left transition ${
                  paymentMethod === "COD"
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-slate-800 bg-slate-950"
                }`}
              >
                <div className="font-semibold text-sm">Cash on Delivery (COD)</div>
                <div className="text-xs text-slate-400 mt-1">Pay cash/UPI when order arrives</div>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-5">
          <h2 className="text-lg font-semibold">Price Details</h2>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Coupon (Try NOVA10)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs uppercase outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
            >
              Apply
            </button>
          </div>

          {couponApplied && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> NOVA10 applied (10% OFF)
            </div>
          )}

          <div className="space-y-2.5 text-sm border-t border-slate-800 pt-4">
            <div className="flex justify-between text-slate-400">
              <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Coupon Discount</span>
                <span>-₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>Delivery Fee</span>
              <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-slate-800 pt-3">
              <span>Total Payable</span>
              <span className="text-amber-400">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-3.5 rounded-xl transition disabled:opacity-50"
          >
            {loading
              ? "Processing Order..."
              : paymentMethod === "RAZORPAY"
              ? `Pay ₹${total.toLocaleString("en-IN")}`
              : `Place COD Order • ₹${total.toLocaleString("en-IN")}`}
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Safe & Encrypted Payments</span>
          </div>
        </div>
      </form>
    </div>
  );
}