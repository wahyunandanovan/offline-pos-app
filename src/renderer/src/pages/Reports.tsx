import React, { useState } from 'react';
import { posApi } from '../services/posApi';
import {
   BarChart3, TrendingUp, DollarSign, ShoppingBag,
   Download, Calendar, Clock, Package
} from 'lucide-react';

const Reports: React.FC = () => {
   const [reportType, setReportType] = useState<'daily' | 'monthly'>('daily');
   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
   const [selectedMonth, setSelectedMonth] = useState(
      new Date().toISOString().substring(0, 7)
   );
   const [reportData, setReportData] = useState<any>(null);
   const [loading, setLoading] = useState(false);

   const loadReport = async () => {
      setLoading(true);
      try {
         if (reportType === 'daily') {
            const data = await posApi.getDailySales(selectedDate);
            setReportData(data);
         } else {
            const data = await posApi.getMonthlySales(selectedMonth);
            setReportData(data);
         }
      } catch (error) {
         alert('Gagal memuat laporan');
      } finally {
         setLoading(false);
      }
   };

   const handleExport = async () => {
      try {
         const params =
            reportType === 'daily' ? { date: selectedDate } : { month: selectedMonth };
         const filepath = await posApi.exportCsv(reportType, params);
         alert(`Laporan berhasil diekspor ke: ${filepath}`);
      } catch (error) {
         alert('Gagal mengekspor laporan');
      }
   };

   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
         style: 'currency',
         currency: 'IDR',
         minimumFractionDigits: 0,
      }).format(amount || 0);
   };

   return (
      <div className="h-full p-6 overflow-auto bg-gray-50 dark:bg-gray-950">
         <div className="mx-auto max-w-7xl">
            <div className="mb-6">
               <h1 className="flex items-center space-x-3 text-3xl font-bold text-gray-900 dark:text-white">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                     <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <span>Laporan Penjualan</span>
               </h1>
               <p className="mt-1 text-gray-600 dark:text-gray-400 ml-13">Analisis performa penjualan</p>
            </div>

            {/* Filter Card */}
            <div className="p-6 mb-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800">
               <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                  <div>
                     <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Tipe Laporan
                     </label>
                     <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value as 'daily' | 'monthly')}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all"
                     >
                        <option value="daily">Harian</option>
                        <option value="monthly">Bulanan</option>
                     </select>
                  </div>

                  {reportType === 'daily' ? (
                     <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                           Tanggal
                        </label>
                        <input
                           type="date"
                           value={selectedDate}
                           onChange={(e) => setSelectedDate(e.target.value)}
                           className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all"
                        />
                     </div>
                  ) : (
                     <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                           Bulan
                        </label>
                        <input
                           type="month"
                           value={selectedMonth}
                           onChange={(e) => setSelectedMonth(e.target.value)}
                           className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all"
                        />
                     </div>
                  )}

                  <div className="flex items-end space-x-2 md:col-span-2">
                     <button
                        onClick={loadReport}
                        disabled={loading}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-2.5 px-6 rounded-lg shadow-lg disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
                     >
                        <Calendar className="w-5 h-5" />
                        <span>{loading ? 'Loading...' : 'Tampilkan'}</span>
                     </button>
                     <button
                        onClick={handleExport}
                        disabled={!reportData}
                        className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 px-6 rounded-lg shadow-lg disabled:opacity-50 transition-all flex items-center space-x-2"
                     >
                        <Download className="w-5 h-5" />
                        <span>Export</span>
                     </button>
                  </div>
               </div>
            </div>

            {reportData && (
               <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-4">
                     <div className="p-6 transition-shadow bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800 hover:shadow-lg">
                        <div className="flex items-center justify-between mb-3">
                           <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg dark:bg-blue-900/30">
                              <ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                           </div>
                        </div>
                        <div className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                           Total Transaksi
                        </div>
                        <div className="text-3xl font-bold text-gray-900 dark:text-white">
                           {reportData.summary.total_transactions || 0}
                        </div>
                     </div>

                     <div className="p-6 transition-shadow bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800 hover:shadow-lg">
                        <div className="flex items-center justify-between mb-3">
                           <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg dark:bg-green-900/30">
                              <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                           </div>
                        </div>
                        <div className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                           Total Penjualan
                        </div>
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                           {formatCurrency(reportData.summary.total_sales)}
                        </div>
                     </div>

                     <div className="p-6 transition-shadow bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800 hover:shadow-lg">
                        <div className="flex items-center justify-between mb-3">
                           <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg dark:bg-purple-900/30">
                              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                           </div>
                        </div>
                        <div className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                           Rata-rata Transaksi
                        </div>
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                           {formatCurrency(reportData.summary.average_sale)}
                        </div>
                     </div>

                     <div className="p-6 transition-shadow bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800 hover:shadow-lg">
                        <div className="flex items-center justify-between mb-3">
                           <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-lg dark:bg-red-900/30">
                              <TrendingUp className="w-6 h-6 text-red-600 dark:text-red-400" />
                           </div>
                        </div>
                        <div className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                           Total Diskon
                        </div>
                        <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                           {formatCurrency(reportData.summary.total_discount)}
                        </div>
                     </div>
                  </div>

                  {/* Top Products */}
                  {reportData.topProducts && reportData.topProducts.length > 0 && (
                     <div className="p-6 mb-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800">
                        <div className="flex items-center mb-4 space-x-3">
                           <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                              <Package className="w-5 h-5 text-white" />
                           </div>
                           <h2 className="text-xl font-bold text-gray-900 dark:text-white">Produk Terlaris</h2>
                        </div>
                        <div className="overflow-x-auto">
                           <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                              <thead className="bg-gray-50 dark:bg-gray-800/50">
                                 <tr>
                                    <th className="px-6 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                                       Produk
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                                       Terjual
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                                       Total Pendapatan
                                    </th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                                 {reportData.topProducts.map((product: any, index: number) => (
                                    <tr key={index} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/30">
                                       <td className="px-6 py-4 whitespace-nowrap">
                                          <div className="flex items-center space-x-3">
                                             <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-white rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                                                {index + 1}
                                             </div>
                                             <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                {product.product_name}
                                             </span>
                                          </div>
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap">
                                          <span className="inline-flex items-center px-3 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900/30 dark:text-blue-400">
                                             {product.total_quantity} unit
                                          </span>
                                       </td>
                                       <td className="px-6 py-4 text-sm font-semibold text-green-600 whitespace-nowrap dark:text-green-400">
                                          {formatCurrency(product.total_revenue)}
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>
                     </div>
                  )}

                  {/* Hourly Breakdown for Daily */}
                  {reportType === 'daily' && reportData.hourlyBreakdown && (
                     <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800">
                        <div className="flex items-center mb-4 space-x-3">
                           <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                              <Clock className="w-5 h-5 text-white" />
                           </div>
                           <h2 className="text-xl font-bold text-gray-900 dark:text-white">Breakdown Per Jam</h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                           {reportData.hourlyBreakdown.map((item: any) => (
                              <div key={item.hour} className="p-4 transition-all border border-gray-200 rounded-lg bg-gray-50 dark:bg-gray-800/50 dark:border-gray-700 hover:shadow-md">
                                 <div className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                    {item.hour}:00
                                 </div>
                                 <div className="mb-1 text-lg font-bold text-gray-900 dark:text-white">
                                    {item.transactions}
                                 </div>
                                 <div className="text-xs font-semibold text-green-600 dark:text-green-400">
                                    {formatCurrency(item.sales)}
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  )}

                  {/* Category Breakdown for Monthly */}
                  {reportType === 'monthly' && reportData.categoryBreakdown && (
                     <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800">
                        <div className="flex items-center mb-4 space-x-3">
                           <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                              <Package className="w-5 h-5 text-white" />
                           </div>
                           <h2 className="text-xl font-bold text-gray-900 dark:text-white">Breakdown Per Kategori</h2>
                        </div>
                        <div className="overflow-x-auto">
                           <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                              <thead className="bg-gray-50 dark:bg-gray-800/50">
                                 <tr>
                                    <th className="px-6 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                                       Kategori
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                                       Qty Terjual
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                                       Total Pendapatan
                                    </th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                                 {reportData.categoryBreakdown.map((cat: any, index: number) => (
                                    <tr key={index} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/30">
                                       <td className="px-6 py-4 whitespace-nowrap">
                                          <span className="inline-flex items-center px-3 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900/30 dark:text-blue-400">
                                             {cat.category || 'Tidak ada kategori'}
                                          </span>
                                       </td>
                                       <td className="px-6 py-4 text-sm font-semibold text-gray-900 whitespace-nowrap dark:text-white">
                                          {cat.total_quantity} unit
                                       </td>
                                       <td className="px-6 py-4 text-sm font-semibold text-green-600 whitespace-nowrap dark:text-green-400">
                                          {formatCurrency(cat.total_revenue)}
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>
                     </div>
                  )}
               </>
            )}
         </div>
      </div>
   );
};

export default Reports;