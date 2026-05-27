'use client';
import { useState, useEffect } from 'react';
import HeroCarousel from '../components/ecom/HeroCarousel';
import CategorySection from '../components/ecom/CategorySection';
import DealsSection from '../components/ecom/DealsSection';
import FeaturedProductsSection from '../components/ecom/FeaturedProductsSection';
import RecommendationCarousel from '../components/ecom/RecommendationCarousel';
import { ArrowRight, ShieldCheck, Truck, RotateCcw, HeadphonesIcon, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes, recRes] = await Promise.all([
          fetch('http://localhost:8000/api/v1/products/categories'),
          fetch('http://localhost:8000/api/v1/products/?limit=12'),
          fetch('http://localhost:8000/api/v1/recommendations/')
        ]);

        const catData = await catRes.json();
        const prodData = await prodRes.json();
        const recData = await recRes.json();

        setCategories(catData);
        setProducts(prodData);
        setRecommendations(recData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="font-black text-slate-400 uppercase tracking-widest text-xs">Initializing NexCart...</p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Slider Section */}
      <HeroCarousel />

      {/* Trust Badges - Amazon Style */}
      <div className="bg-white border-b border-slate-100 py-10">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
           {[
             { icon: Truck, title: "Free Express Shipping", desc: "On all orders over $99" },
             { icon: RotateCcw, title: "Easy Returns Suite", desc: "30-day money back guarantee" },
             { icon: ShieldCheck, title: "Secure NexVault Pay", desc: "100% protected transactions" },
             { icon: HeadphonesIcon, title: "24/7 Expert Support", desc: "Dedicated concierge service" }
           ].map((item, i) => (
             <div key={i} className="flex items-center gap-5 group cursor-default">
               <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                  <item.icon size={28} strokeWidth={1.5} />
               </div>
               <div>
                  <h4 className="font-black text-slate-900 text-sm uppercase tracking-wider">{item.title}</h4>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-0.5">{item.desc}</p>
               </div>
             </div>
           ))}
        </div>
      </div>

      {/* Categories Grid */}
      <CategorySection categories={categories} />

      {/* Flash Deals Section */}
      <DealsSection products={products.slice(0, 4)} />

      {/* Promotional Banner 1 */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
           <div className="relative h-[300px] rounded-[3rem] overflow-hidden group">
              <img 
                src="https://images.unsplash.com/photo-1491933382434-500287f9b54b?auto=format&fit=crop&q=80&w=1200" 
                alt="Accessories Promo" 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent flex items-center p-12 lg:p-20">
                 <div className="max-w-md">
                    <span className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-6 inline-block">Flash Access</span>
                    <h2 className="text-4xl lg:text-5xl font-black text-white leading-tight mb-6">Elevate your digital lifestyle with NexPro.</h2>
                    <button className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-blue-600 hover:text-white transition-all">
                       Explore Tech <ArrowRight size={16} />
                    </button>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* Featured Products Grid */}
      <FeaturedProductsSection products={products.slice(0, 8)} />

      {/* Personalized Recommendations Slider */}
      <RecommendationCarousel products={recommendations} />

      {/* Final CTA Section */}
      <section className="py-32 bg-slate-900 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
           <span className="text-emerald-400 font-black text-[10px] uppercase tracking-[0.3em] mb-6 inline-block">Join the ecosystem</span>
           <h2 className="text-5xl lg:text-7xl font-black text-white tracking-tighter mb-10 leading-[0.9]">
              Ready to experience <br/><span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent italic">Smart Shopping?</span>
           </h2>
           <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login" className="bg-blue-600 hover:bg-blue-500 text-white px-12 py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs transition-all shadow-2xl shadow-blue-600/40 active:scale-95">
                 Get Started Now
              </Link>
              <Link href="/products" className="bg-white/10 backdrop-blur-xl border border-white/10 text-white px-12 py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs transition-all hover:bg-white/20 active:scale-95">
                 View Catalogue
              </Link>
           </div>
        </div>
      </section>
    </div>
  );
}
