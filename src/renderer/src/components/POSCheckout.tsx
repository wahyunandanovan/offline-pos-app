import React, { useState } from 'react';
import { useCartStore } from '../store/cartStore';
import { posApi } from '../services/posApi';

const POSCheckout: React.FC = () => {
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

   const [paymentMethod, setPaymentMethod] = useState('cash');
   const [paymentAmount, setPaymentAmount] = useState(0);
   const [customerName, setCustomerName] = useState('');
   const [notes, setNotes] = useState('');
   const [processing, setProcessing] = useState(false);

   const subtotal = getSubtotal();
   const total = getTotal();
   const change = paymentAmount - total;

   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
         style: 'currency',
         currency: 'IDR',
         minimumFractionDigits: 0,
      }).format(amount);
   };

   const handleQuickPay = () => {
      setPaymentAmount(Math.ceil(total / 1000) * 1000); // Round up to nearest 1000
   };

   const handleCheckout = async () => {
      if (items.length === 0) {
         alert('Keranjang kosong!');
         return;
      }

      if (paymentAmount < total) {
         alert('Pembayaran kurang!');
         return;
      }

      setProcessing(true);

      try {
         const transaction = {
            customer_name: customerName || null,
            items: items,
            subtotal,
            discount,
            tax,
            total,
            payment_method: paymentMethod,
            payment_amount: paymentAmount,
            change_amount: change,
            notes: notes || null,
         };

         const result = await posApi.createTransaction(transaction);

         // Print receipt
         const printResult = await posApi.printReceipt(result.id);

         if (!printResult.success) {
            console.error('Print failed:', printResult.error);
         }

         alert(`Transaksi berhasil!\nInvoice: ${result.invoice_number}\nKembalian: ${formatCurrency(change)}`);

         // Reset form
         clearCart();
         setPaymentAmount(0);
         setCustomerName('');
         setNotes('');
      } catch (error: any) {
         alert('Transaksi gagal: ' + error.message);
      } finally {
         setProcessing(false);
      }
   };

   return (
      <div className="h-full flex flex-col p-4">
         <h2 className="text-lg font-bold mb-4">Keranjang Belanja</h2>

         {/* Cart Items */}
         <div className="flex-1 overflow-auto mb-4">
            {items.length === 0 ? (
               <div className="text-center text-gray-500 py-8">
                  Keranjang kosong
               </div>
            ) : (
               <div className="space-y-2">
                  {items.map((item) => (
                     <div key={item.product_id} className="bg-white rounded p-3 shadow-sm border">
                        <div className="flex justify-between items-start mb-2">
                           <div className="flex-1">
                              <p className="font-semibold text-sm">{item.product_name}</p>
                              <p className="text-xs text-gray-500">{formatCurrency(item.price)}</p>
                           </div>
                           <button
                              onClick={() => removeItem(item.product_id)}
                              className="text-red-500 hover:text-red-700 text-xs"
                           >
                              ✕
                           </button>
                        </div>

                        <div className="flex items-center space-x-2">
                           <button
                              onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                              className="bg-gray-200 hover:bg-gray-300 w-7 h-7 rounded text-sm font-bold"
                           >
                              -
                           </button>
                           <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value) || 0)}
                              className="w-12 text-center border rounded py-1 text-sm"
                              min="1"
                           />
                           <button
                              onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                              className="bg-gray-200 hover:bg-gray-300 w-7 h-7 rounded text-sm font-bold"
                           >
                              +
                           </button>

                           <div className="flex-1 text-right">
                              <p className="font-bold text-sm">{formatCurrency(item.subtotal)}</p>
                           </div>
                        </div>

                        {/* Item Discount */}
                        <div className="mt-2">
                           <input
                              type="number"
                              placeholder="Diskon item"
                              value={item.discount}
                              onChange={(e) => updateDiscount(item.product_id, parseFloat(e.target.value) || 0)}
                              className="w-full border rounded px-2 py-1 text-xs"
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
            <>
               <div className="border-t pt-4 space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                     <span>Subtotal:</span>
                     <span className="font-semibold">{formatCurrency(subtotal)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                     <span className="text-sm">Diskon Total:</span>
                     <input
                        type="number"
                        value={discount}
                        onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
                        className="w-32 border rounded px-2 py-1 text-sm text-right"
                        placeholder="0"
                        min="0"
                     />
                  </div>

                  <div className="flex items-center justify-between">
                     <span className="text-sm">Pajak:</span>
                     <input
                        type="number"
                        value={tax}
                        onChange={(e) => setTax(parseFloat(e.target.value) || 0)}
                        className="w-32 border rounded px-2 py-1 text-sm text-right"
                        placeholder="0"
                        min="0"
                     />
                  </div>

                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                     <span>Total:</span>
                     <span className="text-blue-600">{formatCurrency(total)}</span>
                  </div>
               </div>

               {/* Customer Info */}
               <div className="space-y-2 mb-4">
                  <input
                     type="text"
                     placeholder="Nama Pelanggan (opsional)"
                     value={customerName}
                     onChange={(e) => setCustomerName(e.target.value)}
                     className="w-full border rounded px-3 py-2 text-sm"
                  />
                  <textarea
                     placeholder="Catatan (opsional)"
                     value={notes}
                     onChange={(e) => setNotes(e.target.value)}
                     className="w-full border rounded px-3 py-2 text-sm"
                     rows={2}
                  />
               </div>

               {/* Payment */}
               <div className="space-y-2 mb-4">
                  <select
                     value={paymentMethod}
                     onChange={(e) => setPaymentMethod(e.target.value)}
                     className="w-full border rounded px-3 py-2 text-sm"
                  >
                     <option value="cash">Tunai</option>
                     <option value="debit">Kartu Debit</option>
                     <option value="credit">Kartu Kredit</option>
                     <option value="qris">QRIS</option>
                  </select>

                  <div>
                     <label className="text-sm text-gray-700 block mb-1">Jumlah Bayar:</label>
                     <input
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                        className="w-full border rounded px-3 py-2 text-sm"
                        placeholder="0"
                        min="0"
                     />
                  </div>

                  <button
                     onClick={handleQuickPay}
                     className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded text-sm"
                  >
                     Pas ({formatCurrency(Math.ceil(total / 1000) * 1000)})
                  </button>

                  {paymentAmount >= total && (
                     <div className="bg-green-50 border border-green-200 rounded p-2">
                        <p className="text-sm text-green-700">
                           Kembalian: <span className="font-bold">{formatCurrency(change)}</span>
                        </p>
                     </div>
                  )}

                  {paymentAmount > 0 && paymentAmount < total && (
                     <div className="bg-red-50 border border-red-200 rounded p-2">
                        <p className="text-sm text-red-700">
                           Kurang: <span className="font-bold">{formatCurrency(total - paymentAmount)}</span>
                        </p>
                     </div>
                  )}
               </div>

               {/* Action Buttons */}
               <div className="space-y-2">
                  <button
                     onClick={handleCheckout}
                     disabled={processing || paymentAmount < total}
                     className="w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                     {processing ? 'Memproses...' : 'Bayar & Print'}
                  </button>

                  <button
                     onClick={() => {
                        if (confirm('Hapus semua item dari keranjang?')) {
                           clearCart();
                        }
                     }}
                     className="w-full bg-red-500 hover:bg-red-700 text-white font-bold py-2 rounded"
                  >
                     Reset Keranjang
                  </button>
               </div>
            </>
         )}
      </div>
   );
};

export default POSCheckout;