'use client';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
import ProductCard from '../../components/ecom/ProductCard';
import { Search, Filter } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const pageSize = 12;

  // 1. Fetch Categories once on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/products/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  // 2. Fetch Total Count when search or category changes
  useEffect(() => {
    const fetchCount = async () => {
      try {
        let countUrl = `/products/count?`;
        if (searchTerm) countUrl += `&search=${encodeURIComponent(searchTerm)}`;
        if (selectedCategory) countUrl += `&category_id=${selectedCategory}`;
        
        const res = await api.get(countUrl);
        setTotalCount(res.data);
        setCurrentPage(1); // Reset to first page
      } catch (err) {
        console.error('Failed to fetch count', err);
      }
    };
    fetchCount();
  }, [searchTerm, selectedCategory]);

  // 3. Fetch Products when page, search, or category changes
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const skip = (currentPage - 1) * pageSize;
      let url = `/products/?skip=${skip}&limit=${pageSize}`;
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      if (selectedCategory) url += `&category_id=${selectedCategory}`;

      const res = await api.get(url);
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, searchTerm ? 500 : 0);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedCategory, currentPage]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Our Collection</h1>
          <p className="text-slate-500 mt-2 text-lg">Discover the perfect items for your lifestyle.</p>
        </div>
        
        <div className="flex w-full md:w-auto gap-4">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-900 placeholder:text-slate-400"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to page 1 on search
              }}
            />
          </div>
          <div className="relative">
            <select 
              className="appearance-none pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-all outline-none font-medium text-slate-700 h-full"
              value={selectedCategory || ''}
              onChange={(e) => {
                setSelectedCategory(e.target.value ? Number(e.target.value) : null);
                setCurrentPage(1); // Reset to page 1 on category change
              }}
            >
              <option value="">All Categories</option>
              {categories.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="animate-pulse bg-slate-200 rounded-2xl h-[350px]"></div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex justify-center items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all"
              >
                Previous
              </button>
              
              <div className="flex gap-2">
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  let pageNum;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-10 h-10 rounded-xl font-bold transition-all ${
                        currentPage === pageNum
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-blue-500 hover:text-blue-500"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-24 bg-gradient-to-b from-white to-slate-50/50 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-slate-100/80 rounded-full flex items-center justify-center mb-6 text-slate-300">
            <Search size={40} />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3">No products found</h3>
          <p className="text-slate-500 font-medium max-w-md mx-auto mb-8">
            We couldn't find any products matching your current search or category filters. Try adjusting them to see more results.
          </p>
          <button 
            onClick={() => {setSearchTerm(''); setSelectedCategory(null);}}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold transition-all shadow-md shadow-slate-900/10 active:scale-95 flex items-center gap-2"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
