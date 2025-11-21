
import { Package, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import { useCartStore } from '../store/cartStore';

const ProductList: React.FC<{ products: Product[] }> = ({ products }) => {
   const addItem = useCartStore((state) => state.addItem);

   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
         style: 'currency',
         currency: 'IDR',
         minimumFractionDigits: 0,
      }).format(amount);
   };

   return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
         {products.map((product) => (
            <div
               key={product.id}
               onClick={() => product.stock > 0 && addItem(product)}
               className={`bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-4 transition-all hover:shadow-lg hover:-translate-y-1 ${product.stock > 0 ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'
                  }`}
            >
               <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                     <Package className="w-6 h-6 text-white" />
                  </div>
                  {product.stock <= product.min_stock && product.stock > 0 && (
                     <div className="flex items-center space-x-1 text-orange-500">
                        <AlertCircle className="w-4 h-4" />
                     </div>
                  )}
               </div>

               <div className="mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 min-h-[2.5rem]">
                     {product.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-gray-500 dark:text-gray-400">{product.sku}</p>
               </div>

               <div className="flex items-end justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div>
                     <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(product.price)}
                     </p>
                     {product.category && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs rounded-full">
                           {product.category}
                        </span>
                     )}
                  </div>
                  <div className="text-right">
                     <p
                        className={`text-xs font-semibold ${product.stock === 0
                              ? 'text-red-600 dark:text-red-400'
                              : product.stock <= product.min_stock
                                 ? 'text-orange-600 dark:text-orange-400'
                                 : 'text-green-600 dark:text-green-400'
                           }`}
                     >
                        {product.stock === 0 ? 'Habis' : `${product.stock} unit`}
                     </p>
                  </div>
               </div>

               {product.stock === 0 && (
                  <div className="py-2 mt-3 text-xs font-medium text-center text-red-700 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                     Stok Habis
                  </div>
               )}
            </div>
         ))}

         {products.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 col-span-full">
               <div className="flex items-center justify-center w-20 h-20 mb-4 bg-gray-100 rounded-full dark:bg-gray-800">
                  <Package className="w-10 h-10 text-gray-400" />
               </div>
               <p className="font-medium text-gray-500 dark:text-gray-400">Tidak ada produk ditemukan</p>
               <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">Coba ubah kata kunci pencarian</p>
            </div>
         )}
      </div>
   );
};

export default ProductList