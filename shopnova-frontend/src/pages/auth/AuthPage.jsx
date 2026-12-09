import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { ShieldCheck, Mail, Lock, User, Phone, Store, Truck, ArrowRight } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    store_name: "",
    gstin: "",
    vehicle_type: "Bike",
    vehicle_number: "",
  });

  const { loginWithBackend, registerWithBackend } = useStore();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const redirectByRole = (userRole) => {
    if (userRole === "seller") navigate("/seller");
    else if (userRole === "admin") navigate("/admin");
    else if (userRole === "delivery") navigate("/delivery");
    else navigate("/");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let loggedInUser;
      if (isLogin) {
        loggedInUser = await loginWithBackend(form.email, form.password);
      } else {
        const payload = {
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role,
          ...(role === "seller" && { store_name: form.store_name, gstin: form.gstin || null }),
          ...(role === "delivery" && {
            vehicle_type: form.vehicle_type,
            vehicle_number: form.vehicle_number,
          }),
        };
        loggedInUser = await registerWithBackend(payload);
      }
      redirectByRole(loggedInUser.role);
    } catch (err) {
      setError(err.message || "Authentication failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-xl">
            S
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              {isLogin ? "Welcome Back to ShopNova" : "Create ShopNova Account"}
            </h1>
            <p className="text-xs text-slate-400">Secured with JWT & Role-Based Access</p>
          </div>
        </div>

        {/* Toggle Login / Register */}
        <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl mb-6 border border-slate-800">
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(""); }}
            className={`py-2 text-sm font-semibold rounded-lg transition ${
              isLogin ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(""); }}
            className={`py-2 text-sm font-semibold rounded-lg transition ${
              !isLogin ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Select Account Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "customer", label: "Customer", icon: User },
                    { id: "seller", label: "Seller", icon: Store },
                    { id: "delivery", label: "Delivery", icon: Truck },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRole(item.id)}
                        className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition ${
                          role === item.id
                            ? "border-amber-400 bg-amber-400/10 text-amber-300"
                            : "border-slate-800 bg-slate-950 text-slate-400"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="full_name"
                  required
                  placeholder="Full Name"
                  value={form.full_name}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-amber-400 outline-none"
                />
              </div>

              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="Phone Number (10 digits)"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-amber-400 outline-none"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="email"
              name="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-amber-400 outline-none"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="password"
              name="password"
              required
              minLength={6}
              placeholder="Password (min 6 characters)"
              value={form.password}
              onChange={handleChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-amber-400 outline-none"
            />
          </div>

          {!isLogin && role === "seller" && (
            <>
              <input
                type="text"
                name="store_name"
                required
                placeholder="Store Name (e.g., NovaTech Electronics)"
                value={form.store_name}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 outline-none"
              />
              <input
                type="text"
                name="gstin"
                placeholder="GSTIN Number (Optional)"
                value={form.gstin}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 outline-none"
              />
            </>
          )}

          {!isLogin && role === "delivery" && (
            <div className="grid grid-cols-2 gap-2">
              <select
                name="vehicle_type"
                value={form.vehicle_type}
                onChange={handleChange}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
              >
                <option value="Bike">Bike / Scooter</option>
                <option value="EV">Electric Vehicle</option>
                <option value="Van">Mini Van</option>
              </select>
              <input
                type="text"
                name="vehicle_number"
                required
                placeholder="BR-10-AB-1234"
                value={form.vehicle_number}
                onChange={handleChange}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {loading ? "Please wait..." : isLogin ? "Login Securely" : "Create Account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Connected to ShopNova FastAPI & MySQL</span>
        </div>
      </div>
    </div>
  );
}