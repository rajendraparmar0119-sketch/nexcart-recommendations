'use client';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles, Zap } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    title: "The Future of Computing",
    subtitle: "Up to 40% Off on Next-Gen Gaming Laptops",
    description: "Experience unparalleled performance with the new RTX 50-series powered machines. Limited time offer.",
    cta: "Shop Gaming",
    bg: "bg-slate-900",
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=1200",
    accent: "text-blue-400",
    badge: "Limited Edition"
  },
  {
    id: 2,
    title: "Urban Style Reimagined",
    subtitle: "New Spring Collection Now Live",
    description: "Discover the perfect blend of comfort and aesthetics with our curated fashion picks for the season.",
    cta: "Explore Fashion",
    bg: "bg-emerald-950",
    image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=1200",
    accent: "text-emerald-400",
    badge: "New Arrival"
  },
  {
    id: 3,
    title: "Smart Home, Smarter Living",
    subtitle: "Upgrade Your Space with AI",
    description: "Control your entire ecosystem with a single touch. Explore our range of connected home devices.",
    cta: "View Smart Home",
    bg: "bg-blue-950",
    image: "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&q=80&w=1200",
    accent: "text-cyan-400",
    badge: "Trending"
  }
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % SLIDES.length);
  const prev = () => setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  return (
    <div className="relative h-[650px] w-full overflow-hidden bg-slate-900">
      {SLIDES.map((slide, index) => (
        <div 
          key={slide.id}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out px-4 py-20 flex items-center ${
            index === current ? 'opacity-100 scale-100 translate-x-0' : 'opacity-0 scale-105 translate-x-10 pointer-events-none'
          }`}
        >
           {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <img src={slide.image} alt="" className="w-full h-full object-cover opacity-40" />
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.bg} via-transparent to-transparent`}></div>
          </div>

          <div className="container mx-auto relative z-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-6 animate-in fade-in slide-in-from-left duration-700">
                 <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] bg-white/10 backdrop-blur-md border border-white/10 text-white`}>
                   {slide.badge}
                 </span>
                 <Sparkles size={14} className={slide.accent} />
              </div>
              
              <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] mb-8 animate-in fade-in slide-in-from-left duration-1000">
                {slide.title}
              </h1>
              
              <p className={`text-2xl md:text-3xl font-bold ${slide.accent} mb-6 tracking-tight animate-in fade-in slide-in-from-left duration-700 delay-200`}>
                {slide.subtitle}
              </p>
              
              <p className="text-lg text-slate-300 mb-10 max-w-lg font-medium leading-relaxed animate-in fade-in slide-in-from-left duration-700 delay-300">
                {slide.description}
              </p>
              
              <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
                <button className="bg-white text-slate-900 px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-blue-600 hover:text-white transition-all shadow-2xl shadow-white/10 active:scale-95 group">
                  {slide.cta}
                  <ShoppingBag size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-white/20 transition-all active:scale-95">
                  Learn More
                  <Zap size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Controls */}
      <div className="absolute bottom-10 right-10 z-20 flex gap-4">
        <button 
          onClick={prev}
          className="w-14 h-14 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-all active:scale-90"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={next}
          className="w-14 h-14 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-all active:scale-90"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-10 left-10 z-20 flex gap-2">
        {SLIDES.map((_, i) => (
          <button 
            key={i}
            onClick={() => setCurrent(i)}
            className={`transition-all duration-500 rounded-full ${i === current ? 'w-12 h-2 bg-blue-500' : 'w-2 h-2 bg-white/30 hover:bg-white/50'}`}
          />
        ))}
      </div>
    </div>
  );
}
