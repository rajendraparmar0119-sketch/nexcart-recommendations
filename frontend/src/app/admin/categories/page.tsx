"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, CheckCircle2 } from "lucide-react";
import api from "@/lib/api";

interface Category {
  id: number;
  name: string;
  description: string | null;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({ name: "", description: "" });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/products/categories");
      setCategories(res.data);
    } catch {
      setError("Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openModal = (category?: Category) => {
    setError("");
    if (category) {
      setEditingCategory(category);
      setFormData({ name: category.name, description: category.description || "" });
    } else {
      setEditingCategory(null);
      setFormData({ name: "", description: "" });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (editingCategory) {
        await api.put(`/products/categories/${editingCategory.id}`, formData);
      } else {
        await api.post("/products/categories", formData);
      }
      fetchCategories();
      closeModal();
    } catch {
      setError("Failed to save category. Please check you are logged in as admin.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      await api.delete(`/products/categories/${id}`);
      fetchCategories();
    } catch {
      alert("Failed to delete category");
    }
  };

  return (
    <div className="w-full px-4 lg:px-8 bg-slate-50 min-h-screen py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            Product Categories
            <span className="bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-blue-600/20">
              {categories.length} Types
            </span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">Organize your catalog by defining product segments.</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl flex items-center space-x-2 transition-all shadow-xl shadow-slate-900/20 active:scale-95 group"
        >
          <div className="bg-white/10 p-1 rounded-lg group-hover:rotate-90 transition-transform">
            <Plus size={18} />
          </div>
          <span className="font-bold">New Category</span>
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-20 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-blue-600 font-bold text-sm uppercase tracking-widest">Refreshing...</p>
            </div>
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-black text-xs uppercase tracking-widest">
              <tr>
                <th className="p-6">ID</th>
                <th className="p-6">Category Identity</th>
                <th className="p-6">Description Overview</th>
                <th className="p-6 text-right">Management</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50 transition-all group">
                  <td className="p-6">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">#{cat.id}</span>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-black text-xs group-hover:bg-blue-600 group-hover:text-white transition-all">
                        {cat.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors">{cat.name}</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <p className="text-slate-500 font-medium max-w-md line-clamp-1">{cat.description || "No description provided."}</p>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openModal(cat)}
                        className="p-3 text-slate-400 hover:text-blue-600 transition-all rounded-xl hover:bg-white hover:shadow-lg active:scale-90"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="p-3 text-slate-400 hover:text-rose-500 transition-all rounded-xl hover:bg-white hover:shadow-lg active:scale-90"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && !loading && (
                <tr>
                  <td colSpan={4} className="p-20 text-center">
                    <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <Plus className="text-slate-300" size={40} />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 mb-2">Empty Catalog</h3>
                    <p className="text-slate-500 font-medium max-w-sm mx-auto">You haven't defined any product categories yet. Start by creating one to organize your store.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col scale-in-center border border-white/20">
            <div className="flex justify-between items-center p-8 border-b border-slate-100 shrink-0 bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {editingCategory ? "Edit Category" : "New Category"}
                </h2>
                <p className="text-slate-400 text-sm font-medium">Define how your products will be grouped.</p>
              </div>
              <button onClick={closeModal} className="p-3 hover:bg-white hover:shadow-md rounded-2xl text-slate-400 hover:text-rose-500 transition-all">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-8">
              {error && (
                <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl text-sm font-bold border border-rose-100 animate-shake">
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Category Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Next-Gen Computing"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold placeholder:text-slate-300"
                />
              </div>
              
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Classification Details</label>
                <textarea
                  rows={4}
                  placeholder="Describe the types of products found in this category..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-3xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium resize-none placeholder:text-slate-300 shadow-inner"
                />
              </div>
              
              <div className="flex gap-4 pt-4 shrink-0">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-5 text-slate-500 font-black uppercase tracking-widest hover:bg-slate-100 rounded-3xl transition-all active:scale-[0.98]"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-5 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest rounded-3xl transition-all shadow-2xl shadow-blue-600/30 active:scale-[0.98] flex items-center justify-center gap-3"
                >
                  {editingCategory ? "Save Changes" : "Confirm Category"}
                  <CheckCircle2 size={24} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
