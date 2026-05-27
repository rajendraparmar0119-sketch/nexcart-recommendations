'use client';
import { ShoppingBag, Star, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function FeaturedProductsSection({ products = [] }: { products?: any[] }) {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-16">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Featured <span className="text-blue-600">NexCart Originals</span></h2>
            <p className="text-slate-500 font-medium mt-2">Curated top-of-the-line products for enthusiasts.</p>
          </div>
          <Link href="/products" className="hidden md:flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors group">
            Browse All <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {products.map((product, i) => {
            const badges = ["Bestseller", "Pro Choice", "Eco-Friendly", "New Tech", "Trending", "Essential", "Family Pick"];
            const badge = badges[i % badges.length];
            const rating = 4.7 + Math.random() * 0.3;
            const reviews = Math.floor(Math.random() * 1000) + 100;

            return (
              <div key={product.id} className="group relative">
                <div className="aspect-[4/5] bg-slate-50 rounded-[2.5rem] overflow-hidden mb-6 border border-slate-100 transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-slate-200 group-hover:-translate-y-2">
                    <img 
                      src={product.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    />
                    <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-xl">
                      {badge}
                    </div>
                    <button className="absolute bottom-6 right-6 w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-blue-600 shadow-2xl active:scale-90">
                      <ShoppingBag size={24} />
                    </button>
                </div>
                
                <div>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill={i < Math.floor(rating) ? "#3b82f6" : "none"} className={i < Math.floor(rating) ? "text-blue-500" : "text-slate-200"} />
                      ))}
                      <span className="text-xs font-bold text-slate-400 ml-2">{reviews} reviews</span>
                    </div>
                    <h3 className="text-xl font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors mb-2 line-clamp-1">{product.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black text-slate-900 font-mono tracking-tighter">${product.price.toLocaleString()}</span>
                      <Link href={`/products/${product.id}`} className="text-xs font-black uppercase tracking-widest text-blue-600 hover:text-blue-700">Details &rarr;</Link>
                    </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
