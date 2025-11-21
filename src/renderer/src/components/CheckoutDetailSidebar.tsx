import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCartStore } from '../store/cartStore';
import { posApi } from '../services/posApi';
import {
   X, CreditCard, Banknote, Smartphone, Receipt,
   AlertCircle, CheckCircle
} from 'lucide-react';

const checkoutSchema = z.object({
   customerName: z.string().optional(),
   notes: z.string().optional(),
   paymentMethod: z.enum(['cash', 'debit', 'credit', 'qris']),
   paymentAmount: z.number().min(0, 'Jumlah pembayaran harus lebih dari 0'),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

interface CheckoutDetailSidebarProps {
   isOpen: boolean;
   onClose: () => void;
}

const CheckoutDetailSidebar: React.FC<CheckoutDetailSidebarProps> = ({ isOpen, onClose }) => {
   const {
      items,
      clearCart,
      getSubtotal,
      getTotal,
   } = useCartStore();

   const [processing, setProcessing] = useState(false);

   const {
      register,
      handleSubmit,
      watch,
      setValue,
      formState: { errors },
   } = useForm<CheckoutFormData>({
      resolver: zodResolver(checkoutSchema),
      defaultValues: {
         paymentMethod: 'cash',
         paymentAmount: 0,
      },
   });

   const paymentAmount = watch('paymentAmount');
   const paymentMethod = watch('paymentMethod');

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
      setValue('paymentAmount', Math.ceil(total / 1000) * 1000);
   };

   const onSubmit = async (data: CheckoutFormData) => {
      if (items.length === 0) {
         alert('Keranjang kosong!');
         return;
      }

      if (data.paymentAmount < total) {
         alert('Pembayaran kurang!');
         return;
      }

      setProcessing(true);

      try {
         const transaction = {
            customer_name: data.customerName || null,
            items: items,
            subtotal,
            discount: useCartStore.getState().discount,
            tax: useCartStore.getState().tax,
            total,
            payment_method: data.paymentMethod,
            payment_amount: data.paymentAmount,
            change_amount: change,
            notes: data.notes || null,
         };

         const result = await posApi.createTransaction(transaction);
         const printResult = await posApi.printReceipt(result.id);

         if (!printResult.success) {
            console.error('Print failed:', printResult.error);
         }

         alert(`Transaksi berhasil!\nInvoice: ${result.invoice_number}\nKembalian: ${formatCurrency(change)}`);

         clearCart();
         setValue('paymentAmount', 0);
         setValue('customerName', '');
         setValue('notes', '');
         onClose();
      } catch (error: any) {
         alert('Transaksi gagal: ' + error.message);
      } finally {
         setProcessing(false);
      }
   };

   const paymentMethodIcons = {
      cash: Banknote,
      debit: CreditCard,
      credit: CreditCard,
      qris: Smartphone,
   };

   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 z-50 flex">
         {/* Overlay */}
         <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>

         {/* Sidebar */}
         <div className="absolute top-0 right-0 h-full bg-white border-l border-gray-200 shadow-xl w-96 dark:bg-gray-900 dark:border-gray-800">
            <div className="flex flex-col h-full">
               {/* Header */}
               <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Detail Pembayaran</h2>
                  <button
                     onClick={onClose}
                     className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                     <X className="w-5 h-5" />
                  </button>
               </div>

               {/* Content */}
               <div className="flex-1 p-4 overflow-auto">
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                     {/* Customer Info */}
                     <div className="space-y-3">
                        <div>
                           <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                              Nama Pelanggan
                           </label>
                           <input
                              {...register('customerName')}
                              type="text"
                              placeholder="Nama Pelanggan (opsional)"
                              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                           />
                        </div>

                        <div>
                           <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                              Catatan
                           </label>
                           <textarea
                              {...register('notes')}
                              placeholder="Catatan (opsional)"
                              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 resize-none"
                              rows={3}
                           />
                        </div>
                     </div>

                     {/* Payment Method */}
                     <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                           Metode Pembayaran
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                           {['cash', 'debit', 'credit', 'qris'].map((method) => {
                              const Icon = paymentMethodIcons[method];
                              const labels = { cash: 'Tunai', debit: 'Debit', credit: 'Kredit', qris: 'QRIS' };
                              return (
                                 <label
                                    key={method}
                                    className={`flex items-center justify-center space-x-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${paymentMethod === method
                                       ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                       : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                                       }`}
                                 >
                                    <input
                                       {...register('paymentMethod')}
                                       type="radio"
                                       value={method}
                                       className="sr-only"
                                    />
                                    <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                                    <span className="text-sm font-medium text-gray-900 dark:text-white">{labels[method]}</span>
                                 </label>
                              );
                           })}
                        </div>
                     </div>

                     {/* Payment Amount */}
                     <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                           Jumlah Bayar
                        </label>
                        <input
                           {...register('paymentAmount', { valueAsNumber: true })}
                           type="number"
                           className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                           placeholder="0"
                           min="0"
                        />
                        {errors.paymentAmount && (
                           <p className="mt-1 text-sm text-red-500">{errors.paymentAmount.message}</p>
                        )}
                     </div>

                     <button
                        type="button"
                        onClick={handleQuickPay}
                        className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
                     >
                        Pas ({formatCurrency(Math.ceil(total / 1000) * 1000)})
                     </button>

                     {/* Change Display */}
                     {paymentAmount >= total && (
                        <div className="flex items-center p-3 space-x-2 border border-green-200 rounded-lg bg-green-50 dark:bg-green-900/20 dark:border-green-800">
                           <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                           <div className="flex-1">
                              <p className="text-sm text-green-700 dark:text-green-400">
                                 Kembalian: <span className="font-bold">{formatCurrency(change)}</span>
                              </p>
                           </div>
                        </div>
                     )}

                     {paymentAmount > 0 && paymentAmount < total && (
                        <div className="flex items-center p-3 space-x-2 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800">
                           <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                           <div className="flex-1">
                              <p className="text-sm text-red-700 dark:text-red-400">
                                 Kurang: <span className="font-bold">{formatCurrency(total - paymentAmount)}</span>
                              </p>
                           </div>
                        </div>
                     )}

                     {/* Summary */}
                     <div className="p-3 border border-gray-200 rounded-lg dark:border-gray-700">
                        <div className="space-y-2 text-sm">
                           <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(subtotal)}</span>
                           </div>
                           <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Total:</span>
                              <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatCurrency(total)}</span>
                           </div>
                        </div>
                     </div>
                  </form>
               </div>

               {/* Footer */}
               <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                  <button
                     onClick={handleSubmit(onSubmit)}
                     disabled={processing || paymentAmount < total || items.length === 0}
                     className="flex items-center justify-center w-full py-3 space-x-2 font-bold text-white transition-all rounded-lg shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                     <Receipt className="w-5 h-5" />
                     <span>{processing ? 'Memproses...' : 'Bayar & Print'}</span>
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};

export default CheckoutDetailSidebar;