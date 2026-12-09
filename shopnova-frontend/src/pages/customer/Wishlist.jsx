import { Link } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import ProductCard from "../../components/product/ProductCard";

export default function Wishlist() {
  const { wishlist } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-slate-900">
          <Heart className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-extrabold">Your Wishlist is Empty</h2>
        <p className="text-sm text-slate-500">Tap the heart icon on any product to save it for later.</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-950 px-6 py-3 text-sm font-bold text-white dark:bg-amber-400 dark:text-slate-950"
        >
          Discover Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-extrabold">My Wishlist ({wishlist.length})</h1>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}