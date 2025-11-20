import React, { useState } from 'react';
import { posApi } from '../services/posApi';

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
      <div className="p-6">
         <h1 className="text-2xl font-bold text-gray-800 mb-6">Laporan Penjualan</h1>

         <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
               <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Tipe Laporan</label>
                  <select
                     value={reportType}
                     onChange={(e) => setReportType(e.target.value as 'daily' | 'monthly')}
                     className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                     <option value="daily">Harian</option>
                     <option value="monthly">Bulanan</option>
                  </select>
               </div>

               {reportType === 'daily' ? (
                  <div>
                     <label className="block text-gray-700 text-sm font-bold mb-2">Tanggal</label>
                     <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
               ) : (
                  <div>
                     <label className="block text-gray-700 text-sm font-bold mb-2">Bulan</label>
                     <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
               )}

               <div className="flex items-end space-x-2">
                  <button
                     onClick={loadReport}
                     disabled={loading}
                     className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
                  >
                     {loading ? 'Loading...' : 'Tampilkan'}
                  </button>
                  <button
                     onClick={handleExport}
                     disabled={!reportData}
                     className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
                  >
                     Export CSV
                  </button>
               </div>
            </div>
         </div>

         {reportData && (
            <>
               {/* Summary Cards */}
               <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white rounded-lg shadow p-6">
                     <div className="text-gray-500 text-sm font-semibold mb-2">Total Transaksi</div>
                     <div className="text-2xl font-bold text-gray-800">
                        {reportData.summary.total_transactions || 0}
                     </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                     <div className="text-gray-500 text-sm font-semibold mb-2">Total Penjualan</div>
                     <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(reportData.summary.total_sales)}
                     </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                     <div className="text-gray-500 text-sm font-semibold mb-2">Rata-rata Transaksi</div>
                     <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(reportData.summary.average_sale)}
                     </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                     <div className="text-gray-500 text-sm font-semibold mb-2">Total Diskon</div>
                     <div className="text-2xl font-bold text-red-600">
                        {formatCurrency(reportData.summary.total_discount)}
                     </div>
                  </div>
               </div>

               {/* Top Products */}
               {reportData.topProducts && reportData.topProducts.length > 0 && (
                  <div className="bg-white rounded-lg shadow p-6 mb-6">
                     <h2 className="text-lg font-bold text-gray-800 mb-4">Produk Terlaris</h2>
                     <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                           <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                 Produk
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                 Terjual
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                 Total Pendapatan
                              </th>
                           </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {reportData.topProducts.map((product: any, index: number) => (
                              <tr key={index}>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {product.product_name}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {product.total_quantity}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {formatCurrency(product.total_revenue)}
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               )}

               {/* Breakdown */}
               {reportType === 'daily' && reportData.hourlyBreakdown && (
                  <div className="bg-white rounded-lg shadow p-6">
                     <h2 className="text-lg font-bold text-gray-800 mb-4">Breakdown Per Jam</h2>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {reportData.hourlyBreakdown.map((item: any) => (
                           <div key={item.hour} className="border rounded p-4">
                              <div className="text-gray-500 text-sm">Jam {item.hour}:00</div>
                              <div className="text-lg font-bold">{item.transactions} transaksi</div>
                              <div className="text-sm text-green-600">{formatCurrency(item.sales)}</div>
                           </div>
                        ))}
                     </div>
                  </div>
               )}

               {reportType === 'monthly' && reportData.categoryBreakdown && (
                  <div className="bg-white rounded-lg shadow p-6">
                     <h2 className="text-lg font-bold text-gray-800 mb-4">Breakdown Per Kategori</h2>
                     <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                           <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                 Kategori
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                 Qty Terjual
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                 Total Pendapatan
                              </th>
                           </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {reportData.categoryBreakdown.map((cat: any, index: number) => (
                              <tr key={index}>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {cat.category || 'Tidak ada kategori'}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {cat.total_quantity}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {formatCurrency(cat.total_revenue)}
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               )}
            </>
         )}
      </div>
   );
};

export default Reports;