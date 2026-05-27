'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../lib/api';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ email: '', password: '', full_name: '', age_group: '25-34' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/users/', formData);
      router.push('/login?registered=true');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full sm:mx-auto sm:max-w-md">
      <div className="flex justify-center mb-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-blue-600/20 group-hover:scale-105 transition-transform">
            N
          </div>
          <span className="text-3xl font-black tracking-tighter bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">
            NexCart
          </span>
        </Link>
      </div>
      <h2 className="text-center text-4xl font-extrabold text-slate-900 tracking-tight">Join NexCart</h2>
      <p className="mt-3 text-center text-sm text-slate-600 font-medium italic">Get personalized product recommendations instantly</p>
      
      <div className="mt-8 bg-white py-10 px-6 shadow-xl shadow-slate-200/50 sm:rounded-2xl sm:px-12 border border-slate-100">
        <form className="space-y-5" onSubmit={handleRegister}>
          {error && <div className="bg-rose-50 text-rose-600 p-4 rounded-xl text-sm font-medium border border-rose-100">{error}</div>}
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input type="text" className="block w-full bg-white text-slate-900 placeholder:text-slate-400 border-slate-200 rounded-xl shadow-sm p-3 border focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="John Doe" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
            <input type="email" required className="block w-full bg-white text-slate-900 placeholder:text-slate-400 border-slate-200 rounded-xl shadow-sm p-3 border focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>

           <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Age Group (For better recommendations)</label>
            <select className="block w-full border-slate-200 rounded-xl shadow-sm p-3 border focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white font-medium text-slate-900" value={formData.age_group} onChange={(e) => setFormData({...formData, age_group: e.target.value})}>
              <option value="18-24">18-24</option>
              <option value="25-34">25-34</option>
              <option value="35-44">35-44</option>
              <option value="45+">45+</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input type="password" required minLength={6} className="block w-full bg-white text-slate-900 placeholder:text-slate-400 border-slate-200 rounded-xl shadow-sm p-3 border focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>
          
          <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 mt-4 border border-transparent rounded-xl shadow-lg shadow-blue-500/30 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-70">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <div className="mt-8 text-center bg-slate-50 p-4 rounded-xl">
          <span className="text-slate-500 mr-2 text-sm">Already have an account?</span>
          <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-700 transition-colors text-sm">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
