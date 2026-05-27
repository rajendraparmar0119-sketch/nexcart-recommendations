'use client';
import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star, Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function RecommendationCarousel({ products = [] }: { products?: any[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight lg:text-4xl">
              Recommended <span className="text-blue-600">For You</span>
            </h2>
            <p className="text-slate-500 font-medium mt-2">Based on your interests and recent activity.</p>
          </div>
          <div className="flex gap-4">
             <button onClick={() => scroll('left')} className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-xl transition-all border border-slate-100 active:scale-90">
                <ChevronLeft size={20} />
             </button>
             <button onClick={() => scroll('right')} className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-xl transition-all border border-slate-100 active:scale-90">
                <ChevronRight size={20} />
             </button>
          </div>
        </div>

        <div 
          ref={scrollRef}
          className="flex gap-8 overflow-x-auto no-scrollbar pb-8 snap-x snap-mandatory"
        >
          {products.map((product) => (
            <div key={product.id} className="min-w-[300px] md:min-w-[350px] group snap-start">
               <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-slate-100 mb-6">
                  <img 
                     src={product.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"} 
                     alt={product.name} 
                     className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  <div className="absolute top-6 right-6 flex flex-col gap-3 translate-x-12 group-hover:translate-x-0 transition-transform duration-500 delay-75">
                     <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-rose-500 shadow-xl hover:scale-110 transition-transform">
                        <Heart size={18} />
                     </button>
                     <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-xl hover:scale-110 transition-transform">
                        <ShoppingBag size={18} />
                     </button>
                  </div>

                  <div className="absolute bottom-12 inset-x-8 translate-y-20 group-hover:translate-y-0 transition-transform duration-500">
                     <button className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl active:scale-95">
                        Discover More
                     </button>
                  </div>
               </div>

               <div>
                 <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-2">{product.category?.name || "General"}</p>
                 <h3 className="font-extrabold text-slate-900 text-lg mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">{product.name}</h3>
                 <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-slate-900">${product.price}</span>
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                       <Star size={14} fill="currentColor" /> 4.9
                    </div>
                 </div>
               </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
