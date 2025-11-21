import React from 'react';
import { useCartStore } from '../store/cartStore';

interface OrderSummaryProps {
   subtotal: number;
   discount: number;
   tax: number;
   total: number;
   setGlobalDiscount: (discount: number) => void;
   setTax: (tax: number) => void;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
   subtotal,
   discount,
   tax,
   total,
   setGlobalDiscount,
   setTax,
}) => {
   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
         style: 'currency',
         currency: 'IDR',
         minimumFractionDigits: 0,
      }).format(amount);
   };

   return (
      <div className="p-4 space-y-3 border-b border-gray-200 bg-gray-50 dark:bg-gray-800/50 dark:border-gray-700">
         <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Ringkasan Pesanan</h3>

         <div className="space-y-2">
            <div className="flex justify-between text-sm">
               <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
               <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex items-center justify-between">
               <span className="text-sm text-gray-600 dark:text-gray-400">Diskon</span>
               <input
                  type="number"
                  value={discount}
                  onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
                  className="w-24 px-2 py-1 text-sm text-right text-gray-900 bg-white border border-gray-300 rounded dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-1 focus:ring-blue-500"
                  placeholder="0"
                  min="0"
               />
            </div>

            <div className="flex items-center justify-between">
               <span className="text-sm text-gray-600 dark:text-gray-400">Pajak</span>
               <input
                  type="number"
                  value={tax}
                  onChange={(e) => setTax(parseFloat(e.target.value) || 0)}
                  className="w-24 px-2 py-1 text-sm text-right text-gray-900 bg-white border border-gray-300 rounded dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-1 focus:ring-blue-500"
                  placeholder="0"
                  min="0"
               />
            </div>

            <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
               <div className="flex justify-between text-base font-bold">
                  <span className="text-gray-900 dark:text-white">Total</span>
                  <span className="text-blue-600 dark:text-blue-400">{formatCurrency(total)}</span>
               </div>
            </div>
         </div>
      </div>
   );
};

export default OrderSummary;