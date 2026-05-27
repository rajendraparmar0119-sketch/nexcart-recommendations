"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ShoppingCart, Star, Heart, ArrowLeft, CheckCircle2, TrendingUp } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";
import { useProductViewTracking, trackEvent } from "@/lib/useAnalytics";
import ProductCard from "@/components/ecom/ProductCard";

export default function ProductDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [added, setAdded] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);
  
  // Review form state
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Analytics Hook
  useProductViewTracking(id ? Number(id) : undefined);

  useEffect(() => {
    const fetchProductAndReviews = async () => {
      try {
        const [prodRes, reviewsRes, recsRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/reviews/product/${id}`),
          api.get(`/recommendations?limit=4`)
        ]);
        setProduct(prodRes.data);
        setReviews(reviewsRes.data);
        
        // Filter out current product from recommendations if present
        const filteredRecs = recsRes.data.filter((r: any) => r.id !== Number(id)).slice(0, 4);
        setRecommendations(filteredRecs);

        // Check if user has purchased this product
        try {
          const purchaseRes = await api.get(`/reviews/verify-purchase/${id}`);
          setHasPurchased(purchaseRes.data.has_purchased);
        } catch (err) {
          // If not logged in or error, default to false
          setHasPurchased(false);
        }
      } catch (err) {
        console.error("Failed to load product or reviews", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProductAndReviews();
  }, [id]);

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      await api.post("/cart/", {
        product_id: Number(id),
        quantity: 1
      });
      
      // Track the add_to_cart event
      trackEvent({ product_id: Number(id), event_type: "add_to_cart" });
      
      setAdded(true);
      setTimeout(() => setAdded(false), 3000);
    } catch (err) {
      console.error("Failed to add to cart", err);
      alert("Failed to add item to cart. Please log in first.");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    
    setSubmittingReview(true);
    try {
      const res = await api.post("/reviews/", {
        product_id: Number(id),
        rating,
        comment: reviewText
      });
      setReviews([res.data, ...reviews]);
      setReviewText("");
      setRating(5);
    } catch (err: any) {
      const message = err.response?.data?.detail || "Failed to submit review.";
      alert(message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length 
    : 0;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center items-center min-h-[60vh]">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-slate-400 font-medium animate-bounce">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-800 mb-4 transition-all hover:scale-105 inline-block">Product Not Found</h2>
        <p className="text-slate-500 mb-8 max-w-md mx-auto">We couldn't find the product you're looking for. It might have been removed or the link is broken.</p>
        <Link 
          href="/products" 
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
        >
          <ArrowLeft size={20} className="mr-2" />
          Return to catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20 selection:bg-blue-100">
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => router.back()}
          className="flex items-center text-slate-500 hover:text-blue-600 mb-8 transition-all font-medium group"
        >
          <div className="p-2 bg-white rounded-lg shadow-sm mr-3 group-hover:bg-blue-50 transition-colors">
            <ArrowLeft size={18} />
          </div>
          Back to browsing
        </button>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Image Section */}
            <div className="bg-slate-50 p-8 md:p-12 lg:p-20 flex items-center justify-center relative group min-h-[400px] lg:min-h-[600px]">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent pointer-events-none"></div>
              {product.image_url ? (
                <div className="relative z-10 w-full h-full flex items-center justify-center">
                  <div className="absolute inset-0 bg-blue-600/5 blur-[100px] rounded-full scale-75 group-hover:scale-100 transition-transform duration-1000"></div>
                  <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className="max-w-full max-h-full object-contain relative z-10 drop-shadow-2xl transform transition-all duration-700 group-hover:scale-105 group-hover:-rotate-1" 
                  />
                </div>
              ) : (
                <div className="w-64 h-64 bg-slate-200 rounded-3xl flex items-center justify-center shadow-inner relative z-10">
                  <span className="text-slate-400 font-bold text-2xl rotate-[-45deg] opacity-50">No Image</span>
                </div>
              )}
              <button className="absolute top-8 right-8 p-4 bg-white/90 backdrop-blur-xl rounded-2xl text-slate-400 hover:text-rose-500 hover:bg-white shadow-xl shadow-slate-200/50 transition-all active:scale-95 group/heart">
                <Heart size={24} className="group-hover/heart:fill-rose-500 group-hover/heart:scale-110 transition-all" />
              </button>
            </div>

            {/* Details Section */}
            <div className="p-8 md:p-12 lg:p-16 xl:p-24 flex flex-col justify-center bg-white">
              <div className="flex items-center gap-3 mb-6">
                <span className="inline-flex items-center px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest border border-blue-100">
                  {product.category?.name || "General"}
                </span>
                {product.stock > 0 ? (
                  <span className="inline-flex items-center px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold uppercase tracking-widest border border-emerald-100">
                    In Stock
                  </span>
                ) : (
                  <span className="inline-flex items-center px-4 py-1.5 bg-rose-50 text-rose-600 rounded-full text-xs font-bold uppercase tracking-widest border border-rose-100">
                    Out of Stock
                  </span>
                )}
              </div>
              
              <h1 className="text-4xl md:text-5xl xl:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] mb-6">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-6 mb-8 group/stars pointer-events-none">
                <div className="flex items-center bg-amber-50 px-4 py-2 rounded-2xl border border-amber-100 shadow-sm transition-all group-hover/stars:scale-105">
                  <div className="flex text-amber-500 mr-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star 
                        key={s} 
                        size={18} 
                        fill={s <= Math.round(averageRating) ? "currentColor" : "none"} 
                        strokeWidth={s <= Math.round(averageRating) ? 0 : 2} 
                        className="transition-all"
                      />
                    ))}
                  </div>
                  <span className="text-amber-700 font-extrabold text-lg">
                    {averageRating > 0 ? averageRating.toFixed(1) : "N/A"}
                  </span>
                </div>
                <span className="text-slate-400 font-semibold tracking-tight">
                  {reviews.length} {reviews.length === 1 ? 'Customer Review' : 'Customer Reviews'}
                </span>
              </div>

              <div className="flex items-baseline gap-3 mb-10">
                <span className="text-5xl font-black text-slate-900 tracking-tighter">
                  ${product.price.toFixed(2)}
                </span>
                <span className="text-slate-400 font-medium line-through decoration-slate-300 text-xl">
                  ${(product.price * 1.2).toFixed(2)}
                </span>
              </div>

              <div className="prose prose-slate mb-12 text-slate-500 text-lg leading-relaxed max-w-none underline-offset-4">
                <p className="first-letter:text-5xl first-letter:font-black first-letter:text-slate-900 first-letter:mr-3 first-letter:float-left">
                  {product.description}
                </p>
              </div>

              <hr className="border-slate-100 mb-12" />

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart || product.stock === 0}
                  className={`w-full sm:flex-1 py-5 px-10 rounded-2xl font-black text-xl flex items-center justify-center transition-all shadow-2xl active:scale-[0.98]
                    ${
                      product.stock === 0 
                        ? "bg-slate-100 text-slate-400 shadow-none cursor-not-allowed border border-slate-200" 
                        : added 
                          ? "bg-emerald-500 text-white shadow-emerald-500/30 hover:bg-emerald-600 animate-pulse"
                          : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/40 hover:-translate-y-1"
                    }`}
                >
                  {product.stock === 0 ? (
                    "Sold Out"
                  ) : addingToCart ? (
                    <div className="w-7 h-7 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : added ? (
                    <>
                      <CheckCircle2 size={28} className="mr-3" /> Item Added!
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={28} className="mr-3" /> Get it Now
                    </>
                  )}
                </button>
              </div>
              
              {product.stock > 0 && product.stock < 10 && (
                <div className="flex items-center justify-center gap-2 mt-6 py-3 px-6 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 animate-bounce">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                  </span>
                  <p className="font-bold text-sm uppercase tracking-wider">
                    Only {product.stock} units remaining!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4 flex items-center gap-4">
                Community Feedback
                <span className="px-4 py-1 bg-blue-100 text-blue-600 rounded-2xl text-xl font-black">
                  {reviews.length}
                </span>
              </h2>
              <p className="text-slate-500 text-lg font-medium">Real experiences from our verified community.</p>
            </div>
            
            {hasPurchased && (
               <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-100 text-sm font-bold uppercase tracking-wider shadow-sm">
                <CheckCircle2 size={16} /> Verified Purchaser
               </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Review List */}
            <div className="lg:col-span-7 space-y-8">
              {reviews.length === 0 ? (
                <div className="bg-white p-12 rounded-[2rem] border border-slate-100 text-center shadow-sm">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Star size={32} className="text-slate-200" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">No reviews yet</h3>
                  <p className="text-slate-500">Be the first to share your experience with this item.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {reviews.map((review, idx) => (
                    <div 
                      key={review.id} 
                      className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 group"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg transform rotate-3 transition-transform group-hover:rotate-0
                            ${idx % 4 === 0 ? 'bg-blue-100 text-blue-600' : 
                              idx % 4 === 1 ? 'bg-emerald-100 text-emerald-600' : 
                              idx % 4 === 2 ? 'bg-violet-100 text-violet-600' : 
                              'bg-amber-100 text-amber-600'}`}
                          >
                            {review.user?.email ? review.user.email[0].toUpperCase() : "U"}
                          </div>
                          <div>
                            <span className="block font-black text-slate-800 text-lg leading-none mb-1">
                              {review.user?.full_name || review.user?.email?.split('@')[0] || "Verified Customer"}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-slate-300 text-xs font-bold uppercase tracking-widest">
                                {new Date(review.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                              <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                              <span className="text-blue-500 text-[10px] font-black uppercase tracking-tighter flex items-center gap-1">
                                <CheckCircle2 size={10} /> Verified
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100 flex items-center gap-1.5 shadow-sm">
                          <Star size={14} fill="#f59e0b" strokeWidth={0} />
                          <span className="text-amber-700 font-black text-sm">{review.rating}</span>
                        </div>
                      </div>
                      
                      <div className="flex text-amber-400 mb-4 pointer-events-none opacity-20">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} size={14} fill={s <= review.rating ? "currentColor" : "none"} strokeWidth={s <= review.rating ? 0 : 2} />
                        ))}
                      </div>
                      
                      <p className="text-slate-600 text-lg leading-relaxed font-medium transition-colors group-hover:text-slate-900">
                        "{review.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Write a Review Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-8">
              <div className={`p-10 rounded-[2.5rem] border overflow-hidden relative shadow-2xl transition-all duration-700
                ${hasPurchased 
                  ? "bg-slate-900 text-white border-slate-800 shadow-slate-900/40" 
                  : "bg-white text-slate-900 border-slate-100 shadow-slate-200/50"}`}
              >
                {/* Visual accents for dark theme */}
                {hasPurchased && (
                  <>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px] -mr-32 -mt-32"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-600/10 blur-[80px] -ml-24 -mb-24"></div>
                  </>
                )}

                <div className="relative z-10">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-xl
                    ${hasPurchased ? "bg-white/10 text-white" : "bg-blue-600 text-white"}`}
                  >
                    <Star size={32} fill="currentColor" strokeWidth={0} />
                  </div>
                  
                  <h3 className="text-3xl font-black tracking-tight mb-4">
                    {hasPurchased ? "Share your voice" : "Experience it first"}
                  </h3>
                  
                  {hasPurchased ? (
                    <>
                      <p className="text-slate-400 text-lg font-medium mb-10 leading-relaxed">
                        Your honest feedback helps our community and makes us better.
                      </p>
                      <form onSubmit={handleReviewSubmit} className="space-y-8">
                        <div>
                          <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Select Rating</label>
                          <div className="flex gap-4">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setRating(s)}
                                className={`group p-1 transition-all transform hover:scale-125 hover:-translate-y-1 active:scale-95
                                  ${rating >= s ? "text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" : "text-white/20 hover:text-white/40"}`}
                              >
                                <Star size={36} fill="currentColor" strokeWidth={0} />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Your Detailed Thoughts</label>
                          <textarea
                            required
                            rows={4}
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="What made this special for you?"
                            className="w-full bg-white/5 border border-white/10 rounded-3xl px-6 py-5 focus:outline-none focus:ring-4 focus:ring-blue-500/30 transition-all resize-none text-white text-lg placeholder:text-slate-600 shadow-inner"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xl py-6 rounded-3xl transition-all shadow-xl shadow-blue-600/30 active:scale-[0.98] disabled:opacity-50 group flex items-center justify-center gap-3"
                        >
                          {submittingReview ? (
                            "Sharing..."
                          ) : (
                            <>
                              Post Review <TrendingUp size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </>
                          )}
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="space-y-8 mt-10">
                      <p className="text-slate-500 text-lg leading-relaxed font-medium">
                        Only customers who have ordered this item can leave a review. We do this to ensure all feedback is 100% genuine and helpful.
                      </p>
                      
                      <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 border-dashed">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                            <ShoppingCart size={20} />
                          </div>
                          <span className="font-black text-slate-800 uppercase tracking-wider text-xs">How to Review</span>
                        </div>
                        <p className="text-sm font-bold text-blue-800 leading-snug">
                          Purchase this item to unlock the power to share your review with the world!
                        </p>
                      </div>

                      <button
                        onClick={handleAddToCart}
                         disabled={product.stock === 0}
                        className="w-full bg-slate-900 text-white font-black text-lg py-5 rounded-[1.5rem] hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-900/20 flex items-center justify-center gap-3"
                      >
                         <ShoppingCart size={22} /> {product.stock === 0 ? "Out of Stock" : "Order to Review"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* You Might Also Like Section */}
        {recommendations.length > 0 && (
          <div className="mt-32">
             <div className="flex items-center justify-between mb-12 pb-6 border-b border-slate-200">
               <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">
                  Elevate Your Style
                </h2>
                <p className="text-slate-500 font-medium">Curated recommendations based on this item.</p>
               </div>
               <div className="hidden sm:flex p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-emerald-600 animate-pulse">
                <TrendingUp size={24} />
               </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {recommendations.map((rec) => (
                <ProductCard key={rec.id} product={rec} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
