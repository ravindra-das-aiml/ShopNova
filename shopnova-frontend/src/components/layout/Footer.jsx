import { Link } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Headphones } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300 dark:border-slate-800">
      <div className="border-b border-slate-800">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
          <div className="flex items-center gap-3">
            <Truck className="h-8 w-8 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">Express Delivery</h4>
              <p className="text-xs text-slate-400">Across 19,000+ Indian pincodes</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">100% Secure Payments</h4>
              <p className="text-xs text-slate-400">Razorpay UPI, Cards & COD</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="h-8 w-8 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">7-Day Easy Returns</h4>
              <p className="text-xs text-slate-400">Hassle-free doorstep pickup</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Headphones className="h-8 w-8 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">24/7 Nova AI Support</h4>
              <p className="text-xs text-slate-400">Instant help & order tracking</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <span className="text-xl font-extrabold text-white">
            Shop<span className="text-amber-400">Nova</span>
          </span>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            India&apos;s next-generation multi-vendor digital marketplace empowering local sellers and smart shoppers.
          </p>
        </div>

        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-white">Partner With Us</h5>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link to="/seller/dashboard" className="hover:text-amber-400">Sell on ShopNova</Link></li>
            <li><Link to="/delivery/dashboard" className="hover:text-amber-400">Become a Delivery Partner</Link></li>
            <li><Link to="/admin/dashboard" className="hover:text-amber-400">Admin Console</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-white">Customer Care</h5>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link to="/orders" className="hover:text-amber-400">Track Your Order</Link></li>
            <li><Link to="/help" className="hover:text-amber-400">Help Center & FAQ</Link></li>
            <li><Link to="/help" className="hover:text-amber-400">Returns & Refunds</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-white">Policies</h5>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link to="/help" className="hover:text-amber-400">Privacy Policy</Link></li>
            <li><Link to="/help" className="hover:text-amber-400">Terms & Conditions</Link></li>
            <li><Link to="/help" className="hover:text-amber-400">Security & Compliance</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ShopNova Marketplace Pvt. Ltd. All rights reserved.
      </div>
    </footer>
  );
}