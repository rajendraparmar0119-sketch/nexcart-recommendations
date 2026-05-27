'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { TrendingUp, ShoppingBag, Users, DollarSign, BarChart2 } from 'lucide-react';

interface Order { id: number; status: string; total_amount: number; created_at: string; user_id: number; }

export default function AdminAnalyticsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ordRes, usrRes] = await Promise.allSettled([api.get('/orders/admin/all'), api.get('/users/')]);
        if (ordRes.status === 'fulfilled') setOrders(ordRes.value.data);
        if (usrRes.status === 'fulfilled') setUserCount(usrRes.value.data.length);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const totalRevenue = orders.reduce((s, o) => s + (o.total_amount || 0), 0);
  const avgOrderValue = orders.length ? totalRevenue / orders.length : 0;
  const deliveryRate = orders.length ? (orders.filter(o => o.status === 'delivered').length / orders.length) * 100 : 0;

  const statusBreakdown = ['pending','paid','processing','shipped','delivered','cancelled'].map(s => ({
    status: s,
    count: orders.filter(o => o.status === s).length,
    revenue: orders.filter(o => o.status === s).reduce((sum, o) => sum + o.total_amount, 0),
  }));

  const max = Math.max(...statusBreakdown.map(s => s.count), 1);

  const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-yellow-500', paid: 'bg-blue-500', processing: 'bg-purple-500',
    shipped: 'bg-cyan-500', delivered: 'bg-emerald-500', cancelled: 'bg-red-500',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Store performance overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-emerald-400' },
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-blue-400' },
          { label: 'Avg Order Value', value: `$${avgOrderValue.toFixed(2)}`, icon: TrendingUp, color: 'text-cyan-400' },
          { label: 'Delivery Rate', value: `${deliveryRate.toFixed(0)}%`, icon: BarChart2, color: 'text-purple-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-900 border border-white/10 rounded-2xl p-5">
            <Icon size={20} className={color} />
            <p className={`text-3xl font-black text-white mt-3 ${loading ? 'animate-pulse' : ''}`}>{loading ? '—' : value}</p>
            <p className="text-slate-400 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by Status */}
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h2 className="font-black text-white mb-6">Orders by Status</h2>
          <div className="space-y-4">
            {statusBreakdown.map(({ status, count, revenue }) => (
              <div key={status}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-slate-300 text-sm font-bold capitalize">{status}</span>
                  <span className="text-slate-400 text-xs">{count} orders · ${revenue.toFixed(0)}</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${STATUS_COLORS[status] || 'bg-slate-600'} rounded-full transition-all duration-700`}
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h2 className="font-black text-white mb-6">Platform Summary</h2>
          <div className="space-y-4">
            {[
              { label: 'Registered Users', value: userCount, icon: Users },
              { label: 'Total Orders Placed', value: orders.length, icon: ShoppingBag },
              { label: 'Orders Delivered', value: orders.filter(o => o.status === 'delivered').length, icon: TrendingUp },
              { label: 'Orders Cancelled', value: orders.filter(o => o.status === 'cancelled').length, icon: BarChart2 },
              { label: 'Revenue Generated', value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
                    <Icon size={15} className="text-slate-400" />
                  </div>
                  <span className="text-slate-300 text-sm">{label}</span>
                </div>
                <span className="text-white font-black">{loading ? '—' : value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
