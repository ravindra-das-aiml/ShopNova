import { Link } from "react-router-dom";
import { Heart, Star, ShoppingBag, Scale } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { useCompare } from "../../context/CompareContext";
import { formatINR, calcDiscountPercent } from "../../utils/formatters";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const { toggleCompare, isInCompare } = useCompare();
  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);
  const discount = calcDiscountPercent(product.basePrice, product.discountPrice);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    addToCart(product, {
      color: product.variants?.colors?.[0],
      size: product.variants?.sizes?.[0],
    });
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="absolute right-5 top-5 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle Wishlist"
          className="rounded-full bg-white/90 p-2 text-slate-500 shadow-sm backdrop-blur transition hover:scale-110 hover:text-rose-500 dark:bg-slate-800/90 dark:text-slate-300"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
        </button>
        <button
          onClick={() => toggleCompare(product)}
          aria-label="Compare Product"
          title="Compare with AI"
          className={`rounded-full p-2 shadow-sm backdrop-blur transition hover:scale-110 ${
            compared
              ? "bg-amber-400 text-slate-950"
              : "bg-white/90 text-slate-500 hover:text-indigo-500 dark:bg-slate-800/90 dark:text-slate-300"
          }`}
        >
          <Scale className="h-4 w-4" />
        </button>
      </div>

      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
          <img
            src={product.image}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {discount > 0 && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
              {discount}% OFF
            </span>
          )}
        </div>

        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {product.brand}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-slate-800 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-amber-400">
            {product.title}
          </h3>
        </div>
      </Link>

      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white">
            {product.rating} <Star className="h-3 w-3 fill-white" />
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            ({product.reviewsCount.toLocaleString()})
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-slate-900 dark:text-white">
            {formatINR(product.discountPrice)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-slate-400 line-through">
              {formatINR(product.basePrice)}
            </span>
          )}
        </div>

        <button
          onClick={handleQuickAdd}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-950 py-2 text-xs font-semibold text-white transition hover:bg-indigo-800 active:scale-[0.98] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Add to Cart
        </button>
      </div>
    </div>
  );
}