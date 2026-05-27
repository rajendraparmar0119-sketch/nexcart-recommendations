"use client";

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCart } from "@/lib/features/cartSlice";
import { AppDispatch, RootState } from "@/lib/store";
import Link from "next/link";
import { Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import api from "@/lib/api";

export default function CartPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading } = useSelector((state: RootState) => state.cart);
  const [isRemoving, setIsRemoving] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleRemove = async (itemId: number) => {
    setIsRemoving(itemId);
    try {
      await api.delete(`/cart/${itemId}`);
      dispatch(fetchCart());
    } catch (err) {
      console.error("Failed to remove item", err);
    } finally {
      setIsRemoving(null);
    }
  };

  const calculateTotal = () => {
    return items.reduce((total: number, item: any) => {
      return total + (item.product?.price * item.quantity || 0);
    }, 0);
  };

  if (loading && items.length === 0) {
    return (
      <div className="container mx-auto px-4 flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-8">Your Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
          <p className="text-slate-500 mb-8 max-w-md mx-auto">Looks like you haven't added anything to your cart yet. Explore our curated catalog to discover amazing products.</p>
          <Link href="/products" className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-600/30">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item: any) => (
              <div key={item.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex gap-6 items-center">
                <div className="w-24 h-24 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {item.product?.image_url ? (
                    <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover mix-blend-multiply" />
                  ) : (
                    <ShoppingBag size={32} className="text-slate-300" />
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{item.product?.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">Quantity: {item.quantity}</p>
                    </div>
                    <p className="text-lg font-bold text-slate-800">${(item.product?.price * item.quantity).toFixed(2)}</p>
                  </div>
                  
                  <div className="flex justify-end mt-4">
                    <button 
                      onClick={() => handleRemove(item.id)}
                      disabled={isRemoving === item.id}
                      className="text-sm text-rose-500 hover:text-rose-600 font-medium flex items-center transition-colors px-3 py-1.5 rounded-lg hover:bg-rose-50"
                    >
                      {isRemoving === item.id ? (
                        <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mr-1"></div>
                      ) : (
                        <Trash2 size={16} className="mr-1" />
                      )}
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Order Summary</h2>
              
              <div className="space-y-4 text-slate-600 mb-6 border-b border-slate-100 pb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-800">${calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-medium text-emerald-600">Free</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (Estimated)</span>
                  <span className="font-medium text-slate-800">${(calculateTotal() * 0.08).toFixed(2)}</span>
                </div>
              </div>
              
              <div className="flex justify-between items-end mb-8">
                <span className="text-lg font-bold text-slate-800">Total</span>
                <span className="text-3xl font-extrabold text-blue-600 border-b-2 border-blue-600/30">
                  ${(calculateTotal() * 1.08).toFixed(2)}
                </span>
              </div>
              
              <Link 
                href="/checkout"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center p-4 rounded-xl font-bold transition-all active:scale-95 group"
              >
                Proceed to Checkout
                <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
