// POS.tsx
import React, { useState, useEffect } from 'react';
import { useProductStore } from '../store/productStore';
import { Search } from 'lucide-react';
import POSCheckout from '../components/POSCheckout';
import ProductList from '../components/ProductList';
import CheckoutDetailSidebar from '../components/CheckoutDetailSidebar';


// Main POS Component
const POS: React.FC = () => {
   const { products, fetchProducts, searchProducts } = useProductStore();
   const [searchQuery, setSearchQuery] = useState('');
   const [filteredProducts, setFilteredProducts] = useState(products);
   const [isSearching, setIsSearching] = useState(false);
   const [isDetailOpen, setIsDetailOpen] = useState(false);

   useEffect(() => {
      fetchProducts();
   }, [fetchProducts]);

   useEffect(() => {
      setFilteredProducts(products);
   }, [products]);

   const handleSearch = async (query: string) => {
      setSearchQuery(query);
      setIsSearching(true);

      try {
         if (query.trim() === '') {
            setFilteredProducts(products);
         } else {
            const results = await searchProducts(query);
            setFilteredProducts(results);
         }
      } finally {
         setIsSearching(false);
      }
   };

   // Debounced search
   useEffect(() => {
      const timer = setTimeout(() => {
         if (searchQuery !== '') {
            handleSearch(searchQuery);
         }
      }, 300);

      return () => clearTimeout(timer);
   }, [searchQuery]);

   return (
      <div className="flex h-full">
         {/* Left side - Products */}
         <div className="flex flex-col flex-1 overflow-hidden bg-gray-50 dark:bg-gray-950">
            <div className="p-6 pb-4">
               <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                     <Search className={`w-5 h-5 ${isSearching ? 'text-blue-500 animate-pulse' : 'text-gray-400'}`} />
                  </div>
                  <input
                     type="text"
                     placeholder="Cari produk (nama, SKU, kategori)..."
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     className="w-full py-3 pl-12 pr-4 text-gray-900 placeholder-gray-400 transition-all bg-white border border-gray-300 shadow-sm dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-900 dark:text-white dark:placeholder-gray-500"
                  />
                  {searchQuery && (
                     <button
                        onClick={() => {
                           setSearchQuery('');
                           setFilteredProducts(products);
                        }}
                        className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                     >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                     </button>
                  )}
               </div>

               <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                     Menampilkan <span className="font-semibold text-gray-900 dark:text-white">{filteredProducts.length}</span> produk
                  </p>
               </div>
            </div>

            <div className="flex-1 px-6 pb-6 overflow-auto">
               <ProductList products={filteredProducts} />
            </div>
         </div>

         {/* Right side - Checkout */}
         <div className="w-96">
            <POSCheckout onOpenDetail={() => setIsDetailOpen(true)} />
            <CheckoutDetailSidebar
               isOpen={isDetailOpen}
               onClose={() => setIsDetailOpen(false)}
            />
         </div>
      </div>
   );
};

export default POS;