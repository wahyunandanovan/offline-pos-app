import React, { useState, useEffect } from 'react';
import { useProductStore } from '../store/productStore';
import { useCartStore } from '../store/cartStore';
import ProductList from '../components/ProductList';
import POSCheckout from '../components/POSCheckout';

const POS: React.FC = () => {
   const { products, fetchProducts, searchProducts } = useProductStore();
   const [searchQuery, setSearchQuery] = useState('');
   const [filteredProducts, setFilteredProducts] = useState(products);

   useEffect(() => {
      fetchProducts();
   }, [fetchProducts]);

   useEffect(() => {
      setFilteredProducts(products);
   }, [products]);

   const handleSearch = async (query: string) => {
      setSearchQuery(query);

      if (query.trim() === '') {
         setFilteredProducts(products);
      } else {
         const results = await searchProducts(query);
         setFilteredProducts(results);
      }
   };

   return (
      <div className="flex h-full">
         {/* Left side - Products */}
         <div className="flex-1 flex flex-col p-4 overflow-hidden">
            <div className="mb-4">
               <input
                  type="text"
                  placeholder="Cari produk (nama, SKU, kategori)..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
               />
            </div>

            <div className="flex-1 overflow-auto">
               <ProductList products={filteredProducts} />
            </div>
         </div>

         {/* Right side - Checkout */}
         <div className="w-96 border-l border-gray-200 bg-gray-50">
            <POSCheckout />
         </div>
      </div>
   );
};

export default POS;