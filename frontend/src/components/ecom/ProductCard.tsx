import Link from 'next/link';

export default function ProductCard({ product }: { product: any }) {
  return (
    <div className="group bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl hover:border-blue-100 transition-all duration-300 flex flex-col h-full">
      <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
        {/* Placeholder image since URLs might be empty */}
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-200 to-slate-50 flex items-center justify-center p-6 text-slate-400 font-medium text-center">
          {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /> : 'No Image'}
        </div>
        {product.category && (
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 text-xs font-semibold rounded-full text-slate-700 shadow-sm border border-slate-200/50">
            {product.category.name}
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold tracking-tight text-slate-900 text-lg mb-1 leading-tight group-hover:text-blue-600 transition-colors">
          <Link href={`/products/${product.id}`} className="hover:underline">{product.name}</Link>
        </h3>
        <p className="text-slate-500 text-sm line-clamp-2 mb-4 flex-1">{product.description}</p>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-extrabold text-slate-900">${product.price.toFixed(2)}</span>
          <Link href={`/products/${product.id}`} className="text-sm font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors border border-blue-100 shadow-sm">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
