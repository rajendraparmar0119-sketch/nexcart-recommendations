'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { ShoppingBag, Users, Package, TrendingUp, ArrowRight, Clock, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';

interface StatsData {
  totalOrders: number; pendingOrders: number; deliveredOrders: number;
  totalUsers: number; totalProducts: number; totalRevenue: number;
}

export default function AdminDashboard() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [stats, setStats] = useState<StatsData>({ totalOrders: 0, pendingOrders: 0, deliveredOrders: 0, totalUsers: 0, totalProducts: 0, totalRevenue: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [ordersRes, usersRes, productsRes] = await Promise.allSettled([
          api.get('/orders/admin/all'),
          api.get('/users/'),
          api.get('/products/'),
        ]);

        const orders = ordersRes.status === 'fulfilled' ? ordersRes.value.data : [];
        const users = usersRes.status === 'fulfilled' ? usersRes.value.data : [];
        const products = productsRes.status === 'fulfilled' ? productsRes.value.data : [];

        setStats({
          totalOrders: orders.length,
          pendingOrders: orders.filter((o: any) => o.status === 'pending').length,
          deliveredOrders: orders.filter((o: any) => o.status === 'delivered').length,
          totalUsers: users.length,
          totalProducts: Array.isArray(products) ? products.length : (products.products?.length || 0),
          totalRevenue: orders.reduce((sum: number, o: any) => sum + (o.total_amount || 0), 0),
        });
        setRecentOrders(orders.slice(0, 5));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-yellow-500/20 text-yellow-400', paid: 'bg-blue-500/20 text-blue-400',
    shipped: 'bg-cyan-500/20 text-cyan-400', delivered: 'bg-emerald-500/20 text-emerald-400',
    cancelled: 'bg-red-500/20 text-red-400', processing: 'bg-purple-500/20 text-purple-400',
  };

  const statCards = [
    { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-emerald-400', bg: 'from-emerald-600/20 to-emerald-600/5', border: 'border-emerald-600/20' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-400', bg: 'from-blue-600/20 to-blue-600/5', border: 'border-blue-600/20', href: '/admin/orders' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock, color: 'text-yellow-400', bg: 'from-yellow-600/20 to-yellow-600/5', border: 'border-yellow-600/20', href: '/admin/orders' },
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-purple-400', bg: 'from-purple-600/20 to-purple-600/5', border: 'border-purple-600/20', href: '/admin/users' },
    { label: 'Products', value: stats.totalProducts, icon: Package, color: 'text-cyan-400', bg: 'from-cyan-600/20 to-cyan-600/5', border: 'border-cyan-600/20', href: '/admin/products' },
    { label: 'Delivered', value: stats.deliveredOrders, icon: CheckCircle, color: 'text-emerald-400', bg: 'from-emerald-600/20 to-emerald-600/5', border: 'border-emerald-600/20' },
  ];

  const quickLinks = [
    { name: 'Manage Orders', href: '/admin/orders', desc: 'View and update order statuses', icon: ShoppingBag, color: 'bg-blue-600' },
    { name: 'Manage Users', href: '/admin/users', desc: 'Control user access and roles', icon: Users, color: 'bg-purple-600' },
    { name: 'Manage Products', href: '/admin/products', desc: 'Add, edit, or remove products', icon: Package, color: 'bg-cyan-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-black text-white">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.full_name?.split(' ')[0] || 'Admin'} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">Here's what's happening with your store today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg, border, href }) => {
          const card = (
            <div className={`bg-gradient-to-br ${bg} border ${border} rounded-2xl p-5 group transition-all hover:scale-[1.02] ${href ? 'cursor-pointer' : ''}`}>
              <div className="flex items-center justify-between">
                <Icon size={20} className={color} />
                {href && <ArrowRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />}
              </div>
              <p className={`text-3xl font-black text-white mt-4 ${loading ? 'animate-pulse' : ''}`}>{loading ? '...' : value}</p>
              <p className="text-slate-400 text-sm mt-1">{label}</p>
            </div>
          );
          return href ? <Link key={label} href={href}>{card}</Link> : <div key={label}>{card}</div>;
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-white/10">
            <h2 className="font-black text-white">Recent Orders</h2>
            <Link href="/admin/orders" className="text-blue-400 hover:text-blue-300 text-sm font-bold flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>
          {loading ? (
            <div className="p-5 space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-12 bg-slate-800 rounded-xl animate-pulse" />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No orders yet</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {recentOrders.map(order => (
                <div key={order.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/2 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
                    <ShoppingBag size={16} className="text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-bold">Order #{order.id}</p>
                    <p className="text-slate-400 text-xs">User #{order.user_id} · {order.items?.length || 0} items</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-white font-bold text-sm">${order.total_amount?.toFixed(2)}</p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-lg capitalize ${STATUS_COLORS[order.status] || 'bg-slate-700 text-slate-300'}`}>{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h2 className="font-black text-white">Quick Actions</h2>
          {quickLinks.map(({ name, href, desc, icon: Icon, color }) => (
            <Link key={name} href={href} className="flex items-center gap-4 bg-slate-900 border border-white/10 rounded-2xl p-4 hover:border-white/20 transition-all group">
              <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center shrink-0`}>
                <Icon size={18} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm">{name}</p>
                <p className="text-slate-400 text-xs">{desc}</p>
              </div>
              <ArrowRight size={16} className="text-slate-600 group-hover:text-slate-400 transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
