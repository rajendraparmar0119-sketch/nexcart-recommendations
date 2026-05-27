"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { User, Package, Calendar, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";

export default function ProfilePage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserAndOrders = async () => {
      try {
        const ordersRes = await api.get("/orders/");
        setOrders(ordersRes.data);
      } catch (err) {
        console.error("Failed to fetch profile data", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserAndOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user && !loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Please log in to view your profile</h2>
        <Link href="/login" className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold transition-colors">
          Go to Login
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Profile Details Card */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 text-center sticky top-8">
            <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <User size={48} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-1">{user?.full_name || "Customer"}</h1>
            <p className="text-slate-500 mb-6">{user?.email}</p>
            
            <div className="flex flex-col gap-3 text-left">
              <div className="bg-slate-50 p-4 rounded-xl flex items-center">
                <Calendar size={18} className="text-slate-400 mr-3" />
                <div>
                  <p className="text-xs text-slate-500 font-medium">Age Group</p>
                  <p className="text-slate-800 font-medium">{user?.age_group || "Not specified"}</p>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl flex items-center">
                <Search size={18} className="text-slate-400 mr-3" />
                <div>
                  <p className="text-xs text-slate-500 font-medium">Role</p>
                  <p className="text-slate-800 font-medium">{user?.is_superuser ? "Administrator" : "Standard User"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order History */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-extrabold text-slate-800 mb-6 flex items-center">
            <Package className="mr-3 text-blue-600" size={28} />
            Order History
          </h2>
          
          <div className="space-y-6">
            {orders.length === 0 ? (
              <div className="bg-white p-10 rounded-3xl border border-slate-100 text-center shadow-sm">
                <Package size={40} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-700 mb-2">No orders yet</h3>
                <p className="text-slate-500 mb-6">When you place orders, they will appear here.</p>
                <Link href="/products" className="text-blue-600 font-semibold hover:underline">
                  Start Shopping
                </Link>
              </div>
            ) : (
              orders.map((order: any) => (
                <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="bg-slate-50 px-6 py-4 flex flex-wrap justify-between items-center border-b border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Order Placed</p>
                      <p className="text-slate-800 font-medium">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Total</p>
                      <p className="text-slate-800 font-bold">${order.total_amount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Order #</p>
                      <p className="text-slate-800 font-medium">{order.id}</p>
                    </div>
                    <div>
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                        ${order.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-700' : 
                          'bg-emerald-100 text-emerald-700'}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-start mb-6">
                      <MapPin className="text-slate-400 mt-1 mr-3 flex-shrink-0" size={20} />
                      <div>
                        <p className="text-sm font-semibold text-slate-800 mb-1">Shipping Address</p>
                        <p className="text-sm text-slate-600">{order.shipping_address}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {order.items?.map((item: any) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                            {item.product?.image_url ? (
                              <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover mix-blend-multiply p-2" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package size={20} className="text-slate-300" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">
                              <Link href={`/products/${item.product_id}`} className="hover:text-blue-600 transition-colors">
                                {item.product?.name}
                              </Link>
                            </p>
                            <p className="text-xs text-slate-500 mt-1">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-slate-800">${item.price_at_time.toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
