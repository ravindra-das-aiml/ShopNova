import { useState } from "react";
import { Store, Package, IndianRupee, PlusCircle, CheckCircle2 } from "lucide-react";
import { PRODUCTS } from "../../data/mockCatalog";
import { formatINR } from "../../utils/formatters";

export default function SellerDashboard() {
  const [sellerProducts, setSellerProducts] = useState(PRODUCTS.slice(0, 4));
  const [newProduct, setNewProduct] = useState({ title: "", brand: "", price: "", stock: "" });
  const [sellerOrders, setSellerOrders] = useState([
    { id: "SUB-901", item: "NovaPhone X1 Pro 5G", qty: 1, amount: 58999, status: "Confirmed" },
    { id: "SUB-902", item: "ChronoFit Apex Smartwatch", qty: 2, amount: 6998, status: "Packed" },
  ]);

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.title || !newProduct.price) return;
    const item = {
      id: Date.now(),
      title: newProduct.title,
      brand: newProduct.brand || "ShopNova Seller",
      discountPrice: Number(newProduct.price),
      stock: Number(newProduct.stock) || 10,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80",
    };
    setSellerProducts([item, ...sellerProducts]);
    setNewProduct({ title: "", brand: "", price: "", stock: "" });
  };

  const updateOrderStatus = (id, nextStatus) => {
    setSellerOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> KYC APPROVED SELLER
          </span>
          <h1 className="mt-1 text-2xl font-extrabold">Seller Hub — CloudRetail India</h1>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <IndianRupee className="h-6 w-6 text-emerald-500" />
          <p className="mt-2 text-2xl font-black">{formatINR(248500)}</p>
          <p className="text-xs text-slate-500">Net Seller Earnings (After 8% Commission)</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Package className="h-6 w-6 text-indigo-600 dark:text-amber-400" />
          <p className="mt-2 text-2xl font-black">{sellerOrders.length}</p>
          <p className="text-xs text-slate-500">Active Orders to Fulfill</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Store className="h-6 w-6 text-amber-500" />
          <p className="mt-2 text-2xl font-black">{sellerProducts.length}</p>
          <p className="text-xs text-slate-500">Live Catalog Products</p>
        </div>
      </div>

      {/* Add New Product Form */}
      <form
        onSubmit={handleAddProduct}
        className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4"
      >
        <h2 className="flex items-center gap-2 text-base font-bold">
          <PlusCircle className="h-5 w-5 text-indigo-600 dark:text-amber-400" /> Add New Product to Catalog
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <input
            required
            placeholder="Product Title"
            value={newProduct.title}
            onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
            className="rounded-xl border border-slate-300 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-slate-700"
          />
          <input
            placeholder="Brand Name"
            value={newProduct.brand}
            onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
            className="rounded-xl border border-slate-300 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-slate-700"
          />
          <input
            required
            type="number"
            placeholder="Selling Price (₹)"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            className="rounded-xl border border-slate-300 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-slate-700"
          />
          <button
            type="submit"
            className="rounded-xl bg-amber-400 py-2 text-sm font-bold text-indigo-950 hover:bg-amber-300"
          >
            + Publish Product
          </button>
        </div>
      </form>

      {/* Incoming Seller Orders */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <h2 className="text-base font-bold">Incoming Orders</h2>
        <div className="space-y-3">
          {sellerOrders.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 dark:border-slate-800">
              <div>
                <p className="text-sm font-bold">{o.id} — {o.item}</p>
                <p className="text-xs text-slate-500">Qty: {o.qty} • Payout: {formatINR(o.amount)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-indigo-500/15 px-2.5 py-1 text-xs font-bold text-indigo-500">{o.status}</span>
                {o.status === "Confirmed" && (
                  <button
                    onClick={() => updateOrderStatus(o.id, "Packed")}
                    className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-indigo-950"
                  >
                    Mark Packed
                  </button>
                )}
                {o.status === "Packed" && (
                  <button
                    onClick={() => updateOrderStatus(o.id, "Shipped")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Handover to Delivery
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}