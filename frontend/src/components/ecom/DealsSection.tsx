'use client';
import { useState, useEffect } from 'react';
import { Timer, Zap, ArrowRight, Star, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

export default function DealsSection({ products = [] }: { products?: any[] }) {
  const [timeLeft, setTimeLeft] = useState({
    hours: 14,
    minutes: 42,
    seconds: 59
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 bg-slate-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header with Timer */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl shadow-blue-600/30">
              <Zap size={32} fill="currentColor" />
            </div>
            <div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight">Today's <span className="text-blue-600">Flash Deals</span></h2>
              <p className="text-slate-500 font-medium mt-1">Limited time offers. Grab them before they're gone.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white p-4 rounded-[2rem] border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest px-4 border-r border-slate-100">
               <Timer size={16} /> Ends In
            </div>
            <div className="flex gap-4 px-4">
              {[
                { label: 'Hrs', value: timeLeft.hours },
                { label: 'Min', value: timeLeft.minutes },
                { label: 'Sec', value: timeLeft.seconds }
              ].map((time, i) => (
                <div key={i} className="flex flex-col items-center min-w-[40px]">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {time.value.toString().padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{time.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Deals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.slice(0, 4).map((product) => {
            // Simulate discount for visual flair
            const originalPrice = (product.price * 1.4).toFixed(2);
            const discount = "40% OFF";
            const rating = 4.5 + Math.random() * 0.5;
            const reviews = Math.floor(Math.random() * 500) + 50;

            return (
              <div key={product.id} className="group bg-white rounded-[2.5rem] p-6 border border-slate-100 hover:shadow-2xl hover:shadow-slate-200 transition-all duration-500 hover:-translate-y-2">
                <div className="relative aspect-square rounded-[2rem] overflow-hidden bg-slate-100 mb-6">
                   <img 
                      src={product.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                   />
                   <div className="absolute top-4 left-4 bg-rose-600 text-white font-black text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg shadow-rose-600/20">
                      {discount}
                   </div>
                   <div className="absolute bottom-4 left-4 right-4 translate-y-20 group-hover:translate-y-0 transition-transform duration-500">
                      <button className="w-full bg-white/95 backdrop-blur-md text-slate-900 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl active:scale-95">
                         Quick Add <ShoppingCart size={16} />
                      </button>
                   </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-1">
                     {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill={i < Math.floor(rating) ? "#3b82f6" : "none"} className={i < Math.floor(rating) ? "text-blue-500" : "text-slate-200"} />
                     ))}
                     <span className="text-[11px] font-bold text-slate-400 ml-1">({reviews})</span>
                  </div>
                  
                  <h3 className="text-xl font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors line-clamp-1">{product.name}</h3>
                  
                  <div className="flex items-end gap-3">
                     <span className="text-3xl font-black text-slate-900">${product.price}</span>
                     <span className="text-lg font-bold text-slate-300 line-through mb-1">${originalPrice}</span>
                  </div>
                  
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                     <div className="h-full bg-blue-600 w-3/4 animate-pulse"></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <span>75% Sold</span>
                     <span>24 Items Left</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-16 text-center">
           <Link href="/products" className="inline-flex items-center gap-3 bg-slate-900 text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all shadow-2xl active:scale-95 group">
              View All Flash Deals <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
           </Link>
        </div>
      </div>
    </section>
  );
}
