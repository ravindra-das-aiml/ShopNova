import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, Sparkles, ShoppingCart, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function MobileBottomNav({ onOpenNovaAI }) {
  const location = useLocation();
  const { cartCount, user } = useStore();

  const isActive = (path) => location.pathname === path;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 flex items-center justify-around">
      <Link
        to="/"
        className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
          isActive('/') ? 'text-yellow-400' : 'text-slate-400'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </Link>

      <Link
        to="/products"
        className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
          isActive('/products') ? 'text-yellow-400' : 'text-slate-400'
        }`}
      >
        <ShoppingBag className="w-5 h-5" />
        <span>Explore</span>
      </Link>

      <button
        onClick={onOpenNovaAI}
        className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg -mt-4 border-2 border-slate-900"
      >
        <Sparkles className="w-5 h-5 text-yellow-300" />
        <span className="text-[10px] font-bold">Nova AI</span>
      </button>

      <Link
        to="/cart"
        className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
          isActive('/cart') ? 'text-yellow-400' : 'text-slate-400'
        }`}
      >
        <ShoppingCart className="w-5 h-5" />
        {cartCount > 0 && (
          <span className="absolute top-0 right-2 bg-yellow-400 text-slate-950 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
            {cartCount}
          </span>
        )}
        <span>Cart</span>
      </Link>

      <Link
        to={user ? '/dashboard' : '/login'}
        className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
          isActive('/dashboard') || isActive('/login') ? 'text-yellow-400' : 'text-slate-400'
        }`}
      >
        <User className="w-5 h-5" />
        <span>{user ? 'Account' : 'Login'}</span>
      </Link>
    </div>
  );
}