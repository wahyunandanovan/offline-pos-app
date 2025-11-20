import React from 'react';
import { useCartStore } from '../store/cartStore';
import { Product } from '../types';

interface ProductListProps {
   products: Product[];
}

const ProductList: React.FC<ProductListProps> = ({ products }) => {
   const addItem = useCartStore((state) => state.addItem);

   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
         style: 'currency',
         currency: 'IDR',
         minimumFractionDigits: 0,
      }).format(amount);
   };

   return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
         {products.map((product) => (
            <div
               key={product.id}
               onClick={() => addItem(product)}
               className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer p-4 border border-gray-200"
            >
               <div className="mb-2">
                  <h3 className="font-semibold text-gray-800 truncate">{product.name}</h3>
                  <p className="text-xs text-gray-500">{product.sku}</p>
               </div>

               <div className="flex items-center justify-between">
                  <div>
                     <p className="text-lg font-bold text-blue-600">{formatCurrency(product.price)}</p>
                     {product.category && (
                        <p className="text-xs text-gray-500">{product.category}</p>
                     )}
                  </div>
                  <div className="text-right">
                     <p className={`text-sm font-semibold ${product.stock <= product.min_stock ? 'text-red-600' : 'text-green-600'
                        }`}>
                        Stok: {product.stock}
                     </p>
                  </div>
               </div>

               {product.stock === 0 && (
                  <div className="mt-2 bg-red-100 text-red-700 text-xs text-center py-1 rounded">
                     Stok Habis
                  </div>
               )}
            </div>
         ))}

         {products.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
               Tidak ada produk ditemukan
            </div>
         )}
      </div>
   );
};

export default ProductList;