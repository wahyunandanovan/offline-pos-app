import React from 'react';
import { useCartStore } from '../store/cartStore';
import {
   ShoppingCart, Minus, Plus, X,
   Trash2, Settings
} from 'lucide-react';

interface POSCheckoutProps {
   onOpenDetail: () => void;
}

const POSCheckout: React.FC<POSCheckoutProps> = ({ onOpenDetail }) => {
   const {
      items,
      discount,
      tax,
      updateQuantity,
      updateDiscount,
      setGlobalDiscount,
      setTax,
      removeItem,
      clearCart,
      getSubtotal,
      getTotal,
   } = useCartStore();

   const subtotal = getSubtotal();
   const total = getTotal();

   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
         style: 'currency',
         currency: 'IDR',
         minimumFractionDigits: 0,
      }).format(amount);
   };

   return (
      <div className="flex flex-col h-full bg-white border-l border-gray-200 dark:bg-gray-900 dark:border-gray-800">
         {/* Header */}
         <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between">
               <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                     <ShoppingCart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                     <h2 className="text-lg font-bold text-gray-900 dark:text-white">Keranjang</h2>
                     <p className="text-xs text-gray-500 dark:text-gray-400">{items.length} item</p>
                  </div>
               </div>
               <button
                  onClick={onOpenDetail}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  title="Detail Pembayaran"
               >
                  <Settings className="w-5 h-5" />
               </button>
            </div>
         </div>

         {/* Cart Items */}
         <div className="flex-1 p-4 overflow-auto">
            {items.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="flex items-center justify-center w-20 h-20 mb-4 bg-gray-100 rounded-full dark:bg-gray-800">
                     <ShoppingCart className="w-10 h-10 text-gray-400" />
                  </div>
                  <p className="font-medium text-gray-500 dark:text-gray-400">Keranjang kosong</p>
                  <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">Pilih produk untuk memulai</p>
               </div>
            ) : (
               <div className="space-y-3">
                  {items.map((item) => (
                     <div key={item.product_id} className="p-3 transition-all border border-gray-200 rounded-lg bg-gray-50 dark:bg-gray-800/50 dark:border-gray-700 hover:shadow-md">
                        <div className="flex items-start justify-between mb-3">
                           <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.product_name}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{formatCurrency(item.price)}</p>
                           </div>
                           <button
                              onClick={() => removeItem(item.product_id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                           >
                              <X className="w-4 h-4" />
                           </button>
                        </div>

                        <div className="flex items-center justify-between">
                           <div className="flex items-center space-x-2">
                              <button
                                 onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                                 className="flex items-center justify-center w-8 h-8 transition-colors bg-white border border-gray-300 rounded-lg dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:border-gray-600"
                              >
                                 <Minus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                              </button>
                              <input
                                 type="number"
                                 value={item.quantity}
                                 onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value) || 0)}
                                 className="w-14 text-center border border-gray-300 dark:border-gray-600 rounded-lg py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                                 min="1"
                              />
                              <button
                                 onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                                 className="flex items-center justify-center w-8 h-8 transition-colors bg-white border border-gray-300 rounded-lg dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:border-gray-600"
                              >
                                 <Plus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                              </button>
                           </div>

                           <div className="text-right">
                              <p className="text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(item.subtotal)}</p>
                           </div>
                        </div>

                        <div className="mt-2">
                           <input
                              type="number"
                              placeholder="Diskon item (Rp)"
                              value={item.discount}
                              onChange={(e) => updateDiscount(item.product_id, parseFloat(e.target.value) || 0)}
                              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                              min="0"
                           />
                        </div>
                     </div>
                  ))}
               </div>
            )}
         </div>

         {/* Summary */}
         {items.length > 0 && (
            <div className="p-4 space-y-4 border-t border-gray-200 dark:border-gray-800">
               {/* Summary */}
               <div className="pb-4 space-y-3 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                     <span>Subtotal:</span>
                     <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(subtotal)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                     <span className="text-sm text-gray-600 dark:text-gray-400">Diskon Total:</span>
                     <input
                        type="number"
                        value={discount}
                        onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
                        className="w-32 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 text-sm text-right bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                        min="0"
                     />
                  </div>

                  <div className="flex items-center justify-between">
                     <span className="text-sm text-gray-600 dark:text-gray-400">Pajak:</span>
                     <input
                        type="number"
                        value={tax}
                        onChange={(e) => setTax(parseFloat(e.target.value) || 0)}
                        className="w-32 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 text-sm text-right bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                        min="0"
                     />
                  </div>

                  <div className="flex justify-between pt-2 text-lg font-bold">
                     <span className="text-gray-900 dark:text-white">Total:</span>
                     <span className="text-blue-600 dark:text-blue-400">{formatCurrency(total)}</span>
                  </div>
               </div>

               {/* Action Buttons */}
               <div className="space-y-2">
                  <button
                     onClick={onOpenDetail}
                     className="w-full py-3 text-sm font-medium text-white transition-colors bg-blue-500 rounded-lg hover:bg-blue-600"
                  >
                     Detail Pembayaran
                  </button>

                  <button
                     type="button"
                     onClick={() => {
                        if (confirm('Hapus semua item dari keranjang?')) {
                           clearCart();
                        }
                     }}
                     className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                     <Trash2 className="w-4 h-4" />
                     <span>Reset Keranjang</span>
                  </button>
               </div>
            </div>
         )}
      </div>
   );
};

export default POSCheckout;