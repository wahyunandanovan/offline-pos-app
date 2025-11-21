import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useProductStore } from '../store/productStore';
import { Product } from '../types';
import { Plus, Pencil, Trash2, X, Package, AlertCircle } from 'lucide-react';

const productSchema = z.object({
   sku: z.string().min(1, 'SKU wajib diisi'),
   name: z.string().min(1, 'Nama produk wajib diisi'),
   description: z.string().optional(),
   category: z.string().optional(),
   price: z.number().min(0, 'Harga harus lebih dari 0'),
   cost: z.number().min(0).optional(),
   stock: z.number().int().min(0, 'Stok tidak boleh negatif'),
   min_stock: z.number().int().min(0).optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

const Products: React.FC = () => {
   const { products, fetchProducts, createProduct, updateProduct, deleteProduct } = useProductStore();
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [editingProduct, setEditingProduct] = useState<Product | null>(null);

   const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
      reset,
   } = useForm<ProductFormData>({
      resolver: zodResolver(productSchema),
   });

   useEffect(() => {
      fetchProducts();
   }, [fetchProducts]);

   const handleOpenModal = (product?: Product) => {
      if (product) {
         setEditingProduct(product);
         reset(product);
      } else {
         setEditingProduct(null);
         reset({
            sku: '',
            name: '',
            description: '',
            category: '',
            price: 0,
            cost: 0,
            stock: 0,
            min_stock: 0,
         });
      }
      setIsModalOpen(true);
   };

   const handleCloseModal = () => {
      setIsModalOpen(false);
      setEditingProduct(null);
      reset();
   };

   const onSubmit = async (data: ProductFormData) => {
      try {
         if (editingProduct) {
            await updateProduct(editingProduct.id, data);
         } else {
            await createProduct(data);
         }
         handleCloseModal();
      } catch (error) {
         alert('Gagal menyimpan produk');
      }
   };

   const handleDelete = async (id: number) => {
      if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
         try {
            await deleteProduct(id);
         } catch (error) {
            alert('Gagal menghapus produk');
         }
      }
   };

   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
         style: 'currency',
         currency: 'IDR',
         minimumFractionDigits: 0,
      }).format(amount);
   };

   return (
      <div className="h-full p-6 overflow-auto bg-gray-50 dark:bg-gray-950">
         <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between mb-6">
               <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manajemen Produk</h1>
                  <p className="mt-1 text-gray-600 dark:text-gray-400">Kelola produk dan inventori</p>
               </div>
               <button
                  onClick={() => handleOpenModal()}
                  className="flex items-center px-6 py-3 space-x-2 font-semibold text-white transition-all rounded-lg shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:shadow-xl"
               >
                  <Plus className="w-5 h-5" />
                  <span>Tambah Produk</span>
               </button>
            </div>

            <div className="overflow-hidden bg-white border border-gray-200 shadow-sm dark:bg-gray-900 rounded-xl dark:border-gray-800">
               <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                     <thead className="bg-gray-50 dark:bg-gray-800/50">
                        <tr>
                           <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                              SKU
                           </th>
                           <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                              Nama Produk
                           </th>
                           <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                              Kategori
                           </th>
                           <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                              Harga
                           </th>
                           <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                              Stok
                           </th>
                           <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase dark:text-gray-400">
                              Aksi
                           </th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                        {products.map((product) => (
                           <tr key={product.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/30">
                              <td className="px-6 py-4 whitespace-nowrap">
                                 <span className="font-mono text-sm text-gray-900 dark:text-white">{product.sku}</span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                 <div className="flex items-center space-x-3">
                                    <div className="flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                                       <Package className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                       {product.name}
                                    </span>
                                 </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                 <span className="inline-flex items-center px-3 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900/30 dark:text-blue-400">
                                    {product.category || '-'}
                                 </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                 <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {formatCurrency(product.price)}
                                 </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                 <span
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${product.stock <= product.min_stock
                                          ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                                          : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                                       }`}
                                 >
                                    {product.stock <= product.min_stock && (
                                       <AlertCircle className="w-3 h-3 mr-1" />
                                    )}
                                    {product.stock}
                                 </span>
                              </td>
                              <td className="px-6 py-4 space-x-2 text-sm font-medium whitespace-nowrap">
                                 <button
                                    onClick={() => handleOpenModal(product)}
                                    className="inline-flex items-center px-3 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors"
                                 >
                                    <Pencil className="w-4 h-4 mr-1" />
                                    Edit
                                 </button>
                                 <button
                                    onClick={() => handleDelete(product.id)}
                                    className="inline-flex items-center px-3 py-1.5 bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                                 >
                                    <Trash2 className="w-4 h-4 mr-1" />
                                    Hapus
                                 </button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
               <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                  <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                     <div className="sticky top-0 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-800">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                           {editingProduct ? 'Edit Produk' : 'Tambah Produk'}
                        </h2>
                        <button
                           onClick={handleCloseModal}
                           className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                           <X className="w-5 h-5 text-gray-500" />
                        </button>
                     </div>

                     <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                           <div>
                              <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                 SKU <span className="text-red-500">*</span>
                              </label>
                              <input
                                 {...register('sku')}
                                 type="text"
                                 className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                                 placeholder="Masukkan SKU"
                              />
                              {errors.sku && (
                                 <p className="mt-1 text-sm text-red-500">{errors.sku.message}</p>
                              )}
                           </div>

                           <div>
                              <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                 Nama Produk <span className="text-red-500">*</span>
                              </label>
                              <input
                                 {...register('name')}
                                 type="text"
                                 className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                                 placeholder="Masukkan nama produk"
                              />
                              {errors.name && (
                                 <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
                              )}
                           </div>
                        </div>

                        <div>
                           <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                              Deskripsi
                           </label>
                           <textarea
                              {...register('description')}
                              className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg resize-none dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                              rows={3}
                              placeholder="Masukkan deskripsi produk"
                           />
                        </div>

                        <div>
                           <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                              Kategori
                           </label>
                           <input
                              {...register('category')}
                              type="text"
                              className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                              placeholder="Masukkan kategori"
                           />
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                           <div>
                              <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                 Harga Jual <span className="text-red-500">*</span>
                              </label>
                              <input
                                 {...register('price', { valueAsNumber: true })}
                                 type="number"
                                 className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                                 placeholder="0"
                                 min="0"
                              />
                              {errors.price && (
                                 <p className="mt-1 text-sm text-red-500">{errors.price.message}</p>
                              )}
                           </div>

                           <div>
                              <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                 Harga Beli
                              </label>
                              <input
                                 {...register('cost', { valueAsNumber: true })}
                                 type="number"
                                 className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                                 placeholder="0"
                                 min="0"
                              />
                           </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                           <div>
                              <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                 Stok <span className="text-red-500">*</span>
                              </label>
                              <input
                                 {...register('stock', { valueAsNumber: true })}
                                 type="number"
                                 className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                                 placeholder="0"
                                 min="0"
                              />
                              {errors.stock && (
                                 <p className="mt-1 text-sm text-red-500">{errors.stock.message}</p>
                              )}
                           </div>

                           <div>
                              <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                 Minimal Stok
                              </label>
                              <input
                                 {...register('min_stock', { valueAsNumber: true })}
                                 type="number"
                                 className="w-full px-4 py-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                                 placeholder="0"
                                 min="0"
                              />
                           </div>
                        </div>

                        <div className="flex justify-end pt-4 space-x-3 border-t border-gray-200 dark:border-gray-800">
                           <button
                              type="button"
                              onClick={handleCloseModal}
                              className="px-6 py-3 font-semibold text-gray-700 transition-colors border border-gray-300 rounded-lg dark:border-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                           >
                              Batal
                           </button>
                           <button
                              type="submit"
                              disabled={isSubmitting}
                              className="px-6 py-3 font-semibold text-white transition-all rounded-lg shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                           </button>
                        </div>
                     </form>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
};

export default Products;