'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingCart, LogIn, LogOut, User as UserIcon, Search, Menu, X, ChevronDown, MapPin, Heart, Package } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../lib/store';
import { logout } from '../../lib/features/authSlice';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const router = useRouter();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    setIsProfileOpen(false);
    router.push('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      <header className={`z-50 w-full sticky top-0 transition-all duration-500 ease-in-out ${
        isScrolled ? '-translate-y-[38px] shadow-[0_20px_50px_rgba(0,0,0,0.5)]' : 'translate-y-0'
      }`}>
        {/* Top Utility Bar */}
        <div className="bg-slate-950 text-white h-[38px] flex items-center px-4 hidden md:flex border-b border-white/5">
          <div className="container mx-auto flex justify-between items-center text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer">
                <MapPin size={12} className="text-blue-500" />
                Deliver to Tech City
              </span>
              <span className="hover:text-white transition-colors cursor-pointer">Free Returns</span>
              <span className="hover:text-white transition-colors cursor-pointer">Customer Service</span>
            </div>
            <div className="flex items-center gap-6">
              <span className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5">
                <Globe size={12} className="text-blue-500" />
                EN / USD
              </span>
              <Link href="/sell" className="hover:text-white transition-colors">Sell on NexCart</Link>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="bg-slate-900 text-white py-3 border-b border-white/5 relative z-50">
          <div className="container mx-auto px-4 flex items-center gap-4 md:gap-8">
            <button className="md:hidden p-2 -ml-2 text-slate-300 hover:text-white transition-colors" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-600/20 group-hover:scale-105 transition-transform">N</div>
              <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent hidden sm:block">NexCart</span>
            </Link>
            <div className="flex-1 relative group max-w-2xl mx-auto">
              <form onSubmit={handleSearch} className="flex w-full group">
                <div className="hidden lg:flex items-center px-4 bg-slate-100 text-slate-600 rounded-l-xl border-r border-slate-200 text-xs font-bold whitespace-nowrap cursor-pointer hover:bg-slate-200 transition-colors">
                  All Departments <ChevronDown size={14} className="ml-1" />
                </div>
                <input type="text" placeholder="Search for anything you can imagine..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-slate-800/50 border-y border-x lg:border-l-0 border-slate-700 text-white pl-4 pr-12 py-3 lg:rounded-none rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-slate-800 transition-all font-medium placeholder:text-slate-500" />
                <button type="submit" className="absolute lg:relative right-2 lg:right-0 top-1/2 lg:top-0 -translate-y-1/2 lg:translate-y-0 lg:flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white px-5 lg:rounded-r-xl lg:rounded-l-none rounded-lg transition-all shadow-lg shadow-blue-600/20 active:scale-95">
                  <Search size={20} className="lg:scale-110" />
                </button>
              </form>
            </div>
            <div className="hidden md:flex items-center gap-6 lg:gap-8 shrink-0">
              {user ? (
                <div className="relative">
                  <button onMouseEnter={() => setIsProfileOpen(true)} className="flex flex-col items-start group focus:outline-none">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-0.5">Hello, {user.email?.split('@')[0] || 'Member'}</span>
                    <span className="text-sm font-black flex items-center gap-1 group-hover:text-blue-400 transition-colors">Account & Lists <ChevronDown size={14} /></span>
                  </button>
                  {isProfileOpen && (
                    <div onMouseLeave={() => setIsProfileOpen(false)} className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-slate-100 overflow-hidden transform animate-in fade-in slide-in-from-top-2 duration-200 z-[100]">
                      <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-white font-black text-lg">{user.email ? user.email.charAt(0).toUpperCase() : 'U'}</div>
                        <div className="truncate"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Premium Member</p><p className="text-sm font-black text-slate-900 truncate">{user.email}</p></div>
                      </div>
                      <div className="py-2">
                        <Link href="/profile" className="flex items-center justify-between px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"><div className="flex items-center gap-3"><UserIcon size={16} /> Profile</div></Link>
                        <Link href="/orders" className="flex items-center justify-between px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"><div className="flex items-center gap-3"><Package size={16} /> Track Orders</div></Link>
                        <Link href="/wishlist" className="flex items-center justify-between px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"><div className="flex items-center gap-3"><Heart size={16} /> Wishlist</div><span className="bg-slate-100 px-2 py-0.5 rounded text-[10px]">4 Items</span></Link>
                        {user?.is_superuser && <Link href="/admin" className="flex items-center gap-3 px-4 py-3 text-sm text-emerald-600 bg-emerald-50/50 hover:bg-emerald-50 transition-colors font-black border-y border-emerald-100 mt-2"><UserIcon size={16} className="text-emerald-500" /> Admin Control Panel</Link>}
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-black text-rose-600 hover:bg-rose-50 transition-colors text-left mt-1"><LogOut size={16} /> Sign Out</button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className="flex flex-col items-start group">
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest leading-none mb-0.5">Guest User</span>
                  <span className="text-sm font-black flex items-center gap-1 group-hover:text-blue-400 transition-colors">Sign In <ChevronDown size={14} /></span>
                </Link>
              )}
              <Link href="/orders" className="hidden lg:flex flex-col items-start hover:text-blue-400 transition-colors"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-0.5">Returns</span><span className="text-sm font-black">& Orders</span></Link>
              <Link href="/cart" className="relative group p-2">
                <div className="relative"><ShoppingCart size={28} className="group-hover:scale-110 transition-transform text-white" />{items.length > 0 && <span className="absolute -top-2.5 -right-2.5 bg-gradient-to-tr from-rose-500 to-orange-500 text-white text-[10px] rounded-full h-5 w-5 flex items-center justify-center font-black shadow-lg shadow-rose-500/40 ring-2 ring-slate-900">{items.length}</span>}</div>
              </Link>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Bar */}
        <div className={`bg-slate-800 text-white py-2 px-4 shadow-sm hidden md:block transition-colors duration-300 ${isScrolled ? 'bg-slate-900/98 backdrop-blur-md border-b border-white/5' : ''}`}>
          <div className="container mx-auto flex items-center gap-8">
            <button 
            className="flex items-center gap-1.5 font-black text-xs uppercase tracking-widest hover:text-blue-400 transition-colors shrink-0"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={16} /> All
          </button>
            <div className="flex items-center gap-6 text-[12px] font-bold whitespace-nowrap">
              <Link href="/products?deal=true" className="hover:text-amber-400 transition-colors text-amber-500 flex items-center gap-1">Todays Deals</Link>
              <Link href="/products?category=electronics" className="hover:text-blue-400 transition-colors">Electronics</Link>
              <Link href="/products?category=apparel" className="hover:text-blue-400 transition-colors">Fashion</Link>
              <Link href="/products?category=home" className="hover:text-blue-400 transition-colors">Home & Kitchen</Link>
              <Link href="/gift-cards" className="hover:text-blue-400 transition-colors">Gift Cards</Link>
              <Link href="/registry" className="hover:text-blue-400 transition-colors">Registry</Link>
            </div>
            <div className="ml-auto hidden xl:block"><p className="text-[11px] font-bold text-slate-400 mb-0">Shop with NexCart Early Access</p></div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Side Panel */}
      {isMobileMenuOpen && (
        <>
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] animate-in fade-in" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="fixed top-0 left-0 h-full w-[300px] bg-white z-[101] shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">
            <div className="bg-slate-900 p-6 flex items-center gap-4 text-white">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center font-black text-xl">{user?.email ? user.email.charAt(0).toUpperCase() : 'U'}</div>
              <div><p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Hello,</p><p className="font-black text-lg">{user?.email?.split('@')[0] || 'Member'}</p></div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="ml-auto p-2 hover:bg-white/10 rounded-full transition-all"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <div className="px-6 mb-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Account & Settings</h3>
                <ul className="space-y-4">
                  <li><Link href="/profile" className="flex items-center gap-3 font-bold text-slate-800 hover:text-blue-600 transition-colors"><UserIcon size={18} /> My Account</Link></li>
                  <li><Link href="/orders" className="flex items-center gap-3 font-bold text-slate-800 hover:text-blue-600 transition-colors"><Package size={18} /> My Orders</Link></li>
                  <li><Link href="/wishlist" className="flex items-center gap-3 font-bold text-slate-800 hover:text-blue-600 transition-colors"><Heart size={18} /> Wish List</Link></li>
                </ul>
              </div>
              <div className="px-6 border-t border-slate-100 pt-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Trending Categories</h3>
                <ul className="space-y-4">
                  <li><Link href="/products?category=electronics" className="font-bold text-slate-800 block">Electronics</Link></li>
                  <li><Link href="/products?category=apparel" className="font-bold text-slate-800 block">Fashion</Link></li>
                  <li><Link href="/products?category=home" className="font-bold text-slate-800 block">Home & Kitchen</Link></li>
                  <li><Link href="/products" className="font-bold text-blue-600 block">See All Categories &rarr;</Link></li>
                </ul>
              </div>
              {user?.is_superuser && (
                <div className="px-6 border-t border-slate-100 pt-6 mt-4">
                  <Link href="/admin" className="flex items-center gap-3 p-3 bg-emerald-50 text-emerald-600 rounded-xl font-black text-sm border border-emerald-100 mb-2"><UserIcon size={18} /> Admin Panel</Link>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-slate-100">
              {user ? (
                <button onClick={handleLogout} className="w-full py-4 bg-rose-50 text-rose-600 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-rose-100 transition-all"><LogOut size={16} /> Sign Out</button>
              ) : (
                <Link href="/login" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30"><LogIn size={16} /> Sign In / Register</Link>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

function Globe({ size, className }: { size: number, className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  );
}
