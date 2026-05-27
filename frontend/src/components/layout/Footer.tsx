import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
      {/* Newsletter Section */}
      <div className="bg-slate-900/50 py-12 border-b border-slate-800/50">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-md">
            <h3 className="text-white text-2xl font-black tracking-tight mb-2">Join the NexCart Elite</h3>
            <p className="text-slate-400 font-medium">Get exclusive access to secret deals and early product launches directly in your inbox.</p>
          </div>
          <div className="flex w-full md:w-auto max-w-lg relative group">
            <input 
              type="email" 
              placeholder="Enter your email address" 
              className="w-full bg-slate-950/50 border border-slate-800 py-4 px-6 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-white font-medium placeholder:text-slate-600"
            />
            <button className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-500 text-white px-6 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center gap-2">
              Subscribe <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-600/20 group-hover:scale-105 transition-transform">
                N
              </div>
              <span className="text-2xl font-black tracking-tighter text-white">
                NexCart
              </span>
            </Link>
            <p className="text-slate-400 font-medium leading-relaxed max-w-sm">
              Redefining the digital marketplace with AI-driven recommendations and world-class logistics. Experience the future of e-commerce today.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-slate-500 hover:text-white hover:bg-blue-600 hover:border-blue-500 transition-all group active:scale-90">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="#" className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-slate-500 hover:text-white hover:bg-blue-600 hover:border-blue-500 transition-all group active:scale-90">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
              </a>
              <a href="#" className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-slate-500 hover:text-white hover:bg-rose-500 hover:border-rose-400 transition-all group active:scale-90">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="#" className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-slate-500 hover:text-white hover:bg-rose-600 hover:border-rose-500 transition-all group active:scale-90">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
              </a>
            </div>
          </div>

          {/* Quick Links Sections */}
          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-8">Shop Categories</h3>
            <ul className="space-y-4 text-sm font-bold">
              <li><Link href="/products?category=electronics" className="text-slate-400 hover:text-blue-400 transition-colors">Digital Life</Link></li>
              <li><Link href="/products?category=clothing" className="text-slate-400 hover:text-blue-400 transition-colors">Trend & Style</Link></li>
              <li><Link href="/products?category=home" className="text-slate-400 hover:text-blue-400 transition-colors">Smart Living</Link></li>
              <li><Link href="/products?category=beauty" className="text-slate-400 hover:text-blue-400 transition-colors">Aura & Glow</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-8">Support Center</h3>
            <ul className="space-y-4 text-sm font-bold">
              <li><Link href="/support" className="text-slate-400 hover:text-blue-400 transition-colors">Help Center</Link></li>
              <li><Link href="/orders" className="text-slate-400 hover:text-blue-400 transition-colors">Order Tracker</Link></li>
              <li><Link href="/shipping" className="text-slate-400 hover:text-blue-400 transition-colors">NexCart Logistics</Link></li>
              <li><Link href="/returns" className="text-slate-400 hover:text-blue-400 transition-colors">Returns Suite</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-8">Contact Us</h3>
            <ul className="space-y-4 text-sm font-bold">
              <li className="flex items-start gap-4">
                <MapPin size={18} className="text-blue-500 shrink-0" />
                <span className="text-slate-400">NexCart HQ, Silicon Valley<br/>California, US</span>
              </li>
              <li className="flex items-center gap-4">
                <Phone size={18} className="text-blue-500 shrink-0" />
                <span className="text-slate-400">+1 800 NEX-CART</span>
              </li>
              <li className="flex items-center gap-4 text-white">
                <Mail size={18} className="text-blue-500 shrink-0" />
                <span className="hover:text-blue-400 transition-colors cursor-pointer font-black">nexus@nexcart.io</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="pt-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-slate-600">
            <span className="hover:text-slate-400 transition-colors cursor-pointer">Privacy Charter</span>
            <span className="hover:text-slate-400 transition-colors cursor-pointer">Terms of Operation</span>
            <span className="hover:text-slate-400 transition-colors cursor-pointer">Accessibility</span>
          </div>
          <p className="text-slate-700 text-[11px] font-black uppercase tracking-widest">
            &copy; {new Date().getFullYear()} NEXCART INFRASTRUCTURE. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
