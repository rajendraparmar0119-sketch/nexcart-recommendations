'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { ShoppingBag, Clock, CheckCircle, Truck, Package, AlertCircle } from 'lucide-react';

interface OrderItem { id: number; quantity: number; price_at_time: number; product?: { name: string } }
interface Order {
  id: number; user_id: number; total_amount: number; status: string;
  shipping_address: string; created_at: string; items: OrderItem[];
}

const STATUS_FLOW = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  paid: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  processing: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  shipped: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  delivered: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const STATUS_ICONS: Record<string, React.ElementType> = {
  pending: Clock, paid: CheckCircle, processing: Package,
  shipped: Truck, delivered: CheckCircle, cancelled: AlertCircle,
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/admin/all');
      setOrders(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const updateStatus = async (orderId: number, status: string) => {
    setUpdatingId(orderId);
    try {
      const res = await api.patch(`/orders/admin/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: res.data.status } : o));
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const stats = STATUS_FLOW.map(s => ({ status: s, count: orders.filter(o => o.status === s).length }));

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Orders</h1>
          <p className="text-slate-400 text-sm mt-1">{orders.length} total orders across all customers</p>
        </div>
        <button onClick={fetchOrders} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors">
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map(({ status, count }) => {
          const Icon = STATUS_ICONS[status] || Clock;
          return (
            <div key={status} className={`bg-slate-900 border rounded-xl p-4 cursor-pointer transition-all ${filter === status ? 'border-blue-500 ring-1 ring-blue-500' : 'border-white/10 hover:border-white/20'}`} onClick={() => setFilter(filter === status ? 'all' : status)}>
              <Icon size={18} className={STATUS_STYLES[status]?.split(' ')[1] || 'text-slate-400'} />
              <p className="text-2xl font-black text-white mt-2">{count}</p>
              <p className="text-xs text-slate-400 capitalize mt-0.5">{status}</p>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilter('all')} className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>All ({orders.length})</button>
        {STATUS_FLOW.map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-sm font-bold capitalize transition-colors ${filter === s ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>{s}</button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag size={48} className="text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No orders found</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map(order => {
              const StatusIcon = STATUS_ICONS[order.status] || Clock;
              const isExpanded = expandedId === order.id;
              return (
                <div key={order.id} className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
                      <ShoppingBag size={18} className="text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="text-white font-bold">Order #{order.id}</p>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border capitalize ${STATUS_STYLES[order.status] || 'bg-slate-700 text-slate-300'}`}>
                          <StatusIcon size={11} /> {order.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm mt-1">User #{order.user_id} · {order.items.length} item(s) · ${order.total_amount.toFixed(2)}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{new Date(order.created_at).toLocaleString()} · {order.shipping_address}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => setExpandedId(isExpanded ? null : order.id)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg transition-colors">
                        {isExpanded ? 'Collapse' : 'Details'}
                      </button>
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        className="bg-slate-800 text-slate-300 text-xs font-bold rounded-lg px-3 py-1.5 border border-white/10 focus:outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50"
                      >
                        {STATUS_FLOW.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Expanded Items */}
                  {isExpanded && order.items.length > 0 && (
                    <div className="mt-4 bg-slate-800/50 rounded-xl p-4 border border-white/5">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Order Items</p>
                      <div className="space-y-2">
                        {order.items.map(item => (
                          <div key={item.id} className="flex items-center justify-between text-sm">
                            <span className="text-slate-300">{item.product?.name || `Product #${item.id}`}</span>
                            <span className="text-slate-400">×{item.quantity} · <span className="text-white font-bold">${(item.price_at_time * item.quantity).toFixed(2)}</span></span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 pt-3 border-t border-white/10 flex justify-between text-sm">
                        <span className="text-slate-400 font-bold">Total</span>
                        <span className="text-white font-black">${order.total_amount.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
