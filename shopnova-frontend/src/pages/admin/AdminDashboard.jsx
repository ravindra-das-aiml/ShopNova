import React, { useEffect, useState } from "react";
import { dashboardAPI } from "../../services/api";
import { Shield, Users, Package, ShoppingCart, IndianRupee } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total_users: 0,
    total_products: 0,
    total_orders: 0,
    total_gmv: 0,
    recent_orders: [],
  });

  useEffect(() => {
    dashboardAPI.getAdminOverview().then(setStats).catch(console.error);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white space-y-8">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Shield className="w-6 h-6 text-amber-400" /> ShopNova Admin Command Center
      </h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><Users className="w-4 h-4 text-sky-400" /> Total Users</div>
          <div className="text-2xl font-bold mt-2">{stats.total_users}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><Package className="w-4 h-4 text-amber-400" /> Total Products</div>
          <div className="text-2xl font-bold mt-2">{stats.total_products}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><ShoppingCart className="w-4 h-4 text-emerald-400" /> Total Orders</div>
          <div className="text-2xl font-bold mt-2">{stats.total_orders}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><IndianRupee className="w-4 h-4 text-amber-400" /> Platform GMV</div>
          <div className="text-2xl font-bold mt-2 text-amber-400">₹{Number(stats.total_gmv).toLocaleString("en-IN")}</div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Marketplace Transactions</h2>
        <div className="space-y-3">
          {stats.recent_orders.map((o) => (
            <div key={o.order_number} className="flex items-center justify-between bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-sm">
              <span className="font-mono font-bold text-amber-400">{o.order_number}</span>
              <span className="text-xs text-slate-400">{o.payment_method} • {o.payment_status.toUpperCase()}</span>
              <span className="font-bold">₹{o.total.toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}