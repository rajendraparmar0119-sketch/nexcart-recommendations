"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { AppDispatch, RootState } from "@/lib/store";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import api from "@/lib/api";
import { fetchCart } from "@/lib/features/cartSlice";
import { trackEvent } from "@/lib/useAnalytics";

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { items } = useSelector((state: RootState) => state.cart);
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [address, setAddress] = useState("");

  const calculateTotal = () => {
    return items.reduce((total: number, item: any) => {
      return total + (item.product?.price * item.quantity || 0);
    }, 0);
  };

  const finalTotal = calculateTotal() * 1.08;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    
    setLoading(true);
    try {
      await api.post("/orders/", { shipping_address: address });
      setSuccess(true);
      
      // Track purchase event for analytics
      items.forEach((item: any) => {
        trackEvent({ product_id: item.product_id, event_type: "purchase" });
      });

      dispatch(fetchCart()); // Fetch cart to clear it locally
      
      // Simulate redirection after success
      setTimeout(() => {
        router.push("/profile");
      }, 3000);
    } catch (err) {
      console.error("Failed to place order", err);
      alert("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !success) {
    router.replace("/cart");
    return null;
  }

  if (success) {
    return (
      <div className="container mx-auto px-4 py-24 min-h-[70vh] flex items-center justify-center">
        <div className="bg-white p-12 rounded-3xl shadow-xl shadow-emerald-500/10 border border-emerald-100 max-w-lg text-center">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
            <CheckCircle2 size={48} />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Order Confirmed!</h1>
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            Thank you for shopping with us. Your amazing products are being prepared for shipment. You will be redirected to your profile to track your order.
          </p>
          <div className="inline-flex items-center text-emerald-600 font-semibold">
            <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent flex items-center justify-center rounded-full animate-spin mr-2"></div>
            Redirecting to Home...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-8">
        <div>
          <form onSubmit={handleCheckout} className="space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                <Truck className="mr-2 text-blue-500" /> Shipping Details
              </h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Delivery Address</label>
                <textarea
                  required
                  rows={4}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Example St, City, Country"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                ></textarea>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                <ShieldCheck className="mr-2 text-emerald-500" /> Payment
              </h2>
              <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-medium flex items-start">
                 <span className="mr-2 mt-0.5">ⓘ</span> This is a simulated checkout. Simply click 'Complete Order' below to process the test transaction.
               </div>
            </div>

            <button
              type="submit"
              disabled={loading || !address}
              className={`w-full py-4 rounded-xl font-bold text-lg text-white transition-all shadow-lg active:scale-95 ${
                loading || !address ? "bg-slate-300 shadow-none cursor-not-allowed" : "bg-blue-600 hover:bg-blue-500 shadow-blue-500/30"
              }`}
            >
              {loading ? "Processing..." : `Complete Order ($${finalTotal.toFixed(2)})`}
            </button>
          </form>
        </div>

        <div>
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 sticky top-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6 pb-4 border-b border-slate-200">Order Items</h2>
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
              {items.map((item: any) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-slate-600 line-clamp-1 pr-4">{item.quantity}x {item.product?.name}</span>
                  <span className="font-semibold text-slate-800">${(item.product?.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div className="space-y-3 pt-4 border-t border-slate-200 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax</span>
                <span>${(calculateTotal() * 0.08).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-slate-900 mt-4 pt-4 border-t border-slate-200">
                <span>Total</span>
                <span>${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
