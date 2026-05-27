"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import api from "@/lib/api";

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category_id: number;
  category?: Category;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [tempSearch, setTempSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | "">("");

  const [formData, setFormData] = useState({ 
    name: "", 
    description: "", 
    price: 0, 
    stock: 0, 
    category_id: 0 
  });

  // 1. Fetch Categories once on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/products/categories");
        setCategories(res.data);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    fetchCategories();
  }, []);

  // 2. Fetch Total Count when filters change
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.append("search", searchQuery);
        if (selectedCategory) params.append("category_id", String(selectedCategory));
        
        const res = await api.get(`/products/count?${params.toString()}`);
        setTotalCount(res.data);
        setCurrentPage(1); // Reset to first page on filter change
      } catch (err) {
        console.error("Failed to fetch count", err);
      }
    };
    fetchCount();
  }, [searchQuery, selectedCategory]);

  // 3. Fetch Products when page or filters change
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const skip = (currentPage - 1) * pageSize;
      const params = new URLSearchParams();
      params.append("skip", String(skip));
      params.append("limit", String(pageSize));
      if (searchQuery) params.append("search", searchQuery);
      if (selectedCategory) params.append("category_id", String(selectedCategory));

      const res = await api.get(`/products/?${params.toString()}`);
      setProducts(res.data);
    } catch {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [currentPage, searchQuery, selectedCategory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(tempSearch);
  };

  const openModal = (product?: Product) => {
    setError("");
    if (product) {
      setEditingProduct(product);
      setFormData({ 
        name: product.name, 
        description: product.description || "",
        price: product.price,
        stock: product.stock,
        category_id: product.category_id
      });
    } else {
      setEditingProduct(null);
      setFormData({ 
        name: "", 
        description: "",
        price: 0,
        stock: 0,
        category_id: categories.length > 0 ? categories[0].id : 0
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        category_id: Number(formData.category_id)
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
      } else {
        await api.post("/products/", payload);
      }
      fetchProducts();
      closeModal();
    } catch {
      setError("Failed to save product. Please check you are logged in as admin.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch {
      alert("Failed to delete product");
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="w-full px-4 lg:px-8 bg-slate-50 min-h-screen py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            Product Catalog
            <span className="bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-blue-600/20">
              {totalCount.toLocaleString()} Total
            </span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">Manage your inventory and product listings.</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl flex items-center space-x-2 transition-all shadow-xl shadow-slate-900/20 active:scale-95 group"
        >
          <div className="bg-white/10 p-1 rounded-lg group-hover:rotate-90 transition-transform">
            <Plus size={18} />
          </div>
          <span className="font-bold">Add New Product</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 mb-8 flex flex-col lg:flex-row gap-4 items-center">
        <form onSubmit={handleSearch} className="flex-1 w-full flex gap-2">
          <div className="relative flex-1">
             <input
              type="text"
              placeholder="Search products by name..."
              value={tempSearch}
              onChange={(e) => setTempSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 pl-12 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-400"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </div>
          </div>
          <button 
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95 whitespace-nowrap"
          >
            Search
          </button>
        </form>

        <div className="w-full lg:w-64">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-900 font-medium"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        { (searchQuery || selectedCategory) && (
          <button 
            onClick={() => {
              setSearchQuery("");
              setTempSearch("");
              setSelectedCategory("");
            }}
            className="text-rose-500 hover:text-rose-600 font-bold text-sm px-4 py-2 hover:bg-rose-50 rounded-xl transition-all whitespace-nowrap flex items-center gap-2"
          >
            <X size={16} /> Clear Filters
          </button>
        )}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-20 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-blue-600 font-bold text-sm uppercase tracking-widest">Updating Catalog...</p>
            </div>
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-black text-xs uppercase tracking-widest">
              <tr>
                <th className="p-6">Product Details</th>
                <th className="p-6">Category</th>
                <th className="p-6">Price</th>
                <th className="p-6">Stock Status</th>
                <th className="p-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50 transition-all group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:shadow-md transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors">{prod.name}</span>
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">ID: #{prod.id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100/50">
                      {prod.category?.name || "General"}
                    </span>
                  </td>
                  <td className="p-6">
                    <span className="text-xl font-black text-slate-900 tracking-tight">${prod.price.toFixed(2)}</span>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col gap-2">
                       <span className={`inline-flex items-center w-fit px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                        prod.stock > 10 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                        prod.stock > 0 ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                        'bg-rose-50 text-rose-600 border-rose-100'
                      }`}>
                        {prod.stock > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        {prod.stock} units available
                      </span>
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openModal(prod)}
                        className="p-3 text-slate-400 hover:text-blue-600 transition-all rounded-xl hover:bg-white hover:shadow-lg active:scale-90"
                        title="Edit Product"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id)}
                        className="p-3 text-slate-400 hover:text-rose-500 transition-all rounded-xl hover:bg-white hover:shadow-lg active:scale-90"
                        title="Delete Product"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {products.length === 0 && !loading && (
          <div className="p-20 text-center bg-white">
            <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
               <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">No Matching Products</h3>
            <p className="text-slate-500 font-medium max-w-sm mx-auto">We couldn't find any products matching your current search or filters. Try adjusting them or clear all filters.</p>
            <button 
               onClick={() => {
                setSearchQuery("");
                setTempSearch("");
                setSelectedCategory("");
              }}
              className="mt-8 text-blue-600 font-black text-sm uppercase tracking-widest hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Optimized Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-8 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">
              Showing <span className="text-slate-900">{(currentPage - 1) * pageSize + 1}</span> - <span className="text-slate-900">{Math.min(currentPage * pageSize, totalCount)}</span> <span className="mx-2 text-slate-200">/</span> <span className="text-blue-600">{totalCount}</span> Results
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="p-3 border border-slate-200 rounded-2xl bg-white text-slate-600 disabled:opacity-30 hover:bg-white hover:shadow-md transition-all active:scale-95"
              >
                <ArrowLeft size={18} />
              </button>
              
              <div className="flex gap-2">
                {[...Array(totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  // Only show current, first, last, and immediate neighbors
                  if (
                    pageNum === 1 || 
                    pageNum === totalPages || 
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-12 h-12 rounded-2xl font-black text-sm transition-all flex items-center justify-center border ${
                          currentPage === pageNum
                            ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/30 -translate-y-1"
                            : "bg-white border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                  // Show ellipsis for gaps
                  if (pageNum === 2 && currentPage > 3) return <span key="gap1" className="self-center px-1 text-slate-300 font-black">...</span>;
                  if (pageNum === totalPages - 1 && currentPage < totalPages - 2) return <span key="gap2" className="self-center px-1 text-slate-300 font-black">...</span>;
                  return null;
                })}
              </div>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="p-3 border border-slate-200 rounded-2xl bg-white text-slate-600 disabled:opacity-30 hover:bg-white hover:shadow-md transition-all active:scale-95"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col scale-in-center border border-white/20">
            <div className="flex justify-between items-center p-8 border-b border-slate-100 shrink-0 bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {editingProduct ? "Edit Product" : "New Product Entry"}
                </h2>
                <p className="text-slate-400 text-sm font-medium">Please fill in all the required information below.</p>
              </div>
              <button onClick={closeModal} className="p-3 hover:bg-white hover:shadow-md rounded-2xl text-slate-400 hover:text-rose-500 transition-all">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-8 scrollbar-hide">
              {error && (
                <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl text-sm font-bold border border-rose-100 animate-shake">
                  {error}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Product Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Samsung Galaxy S24 Ultra"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold placeholder:text-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Assigned Category</label>
                  <select
                    required
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold"
                  >
                    <option value={0} disabled>Choose a category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Price ($)</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Quantity</label>
                    <input
                      required
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold"
                    />
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Deep Description</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Share a compelling story about this product..."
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
                  {editingProduct ? "Save Changes" : "Confirm Entry"}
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
