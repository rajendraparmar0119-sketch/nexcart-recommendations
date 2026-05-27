'use client';
import { ChevronRight, Laptop, Shirt, Home, Sparkles, Smartphone, Watch, Dumbbell, LayoutGrid } from 'lucide-react';
import Link from 'next/link';

const ICON_MAP: Record<string, any> = {
  'Electronics': Laptop,
  'Fashion': Shirt,
  'Home & Kitchen': Home,
  'Beauty': Sparkles,
  'Gadgets': Smartphone,
  'Accessories': Watch,
  'Fitness': Dumbbell,
  'Digital Life': Laptop,
  'Books': LayoutGrid
};

export default function CategorySection({ categories = [] }: { categories?: any[] }) {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight lg:text-4xl">
              Shop by <span className="text-blue-600">Department</span>
            </h2>
            <p className="text-slate-500 font-medium mt-2">Explore our wide range of premium products organized for you.</p>
          </div>
          <Link href="/products" className="hidden md:flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors group">
            All Categories <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
          {categories.map((cat, i) => {
            const Icon = ICON_MAP[cat.name] || LayoutGrid;
            // Cycle through some colors if they aren't provided
            const colors = ['bg-blue-500', 'bg-rose-500', 'bg-emerald-500', 'bg-amber-500', 'bg-indigo-500', 'bg-cyan-500', 'bg-orange-500', 'bg-purple-500'];
            const color = colors[i % colors.length];
            const shadow = color.replace('bg-', 'shadow-') + '/20';

            return (
              <Link 
                key={cat.id} 
                href={`/products?category=${cat.id}`}
                className="group flex flex-col items-center"
              >
                <div className={`w-full aspect-square mb-6 rounded-[2.5rem] ${color} flex items-center justify-center text-white transition-all duration-500 group-hover:-translate-y-3 group-hover:rotate-6 shadow-2xl ${shadow}`}>
                  <Icon size={40} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="font-black text-slate-900 text-sm mb-1">{cat.name}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Explore Dept</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
