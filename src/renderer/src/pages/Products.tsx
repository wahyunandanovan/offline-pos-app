import React, { useState, useEffect } from 'react';
import { useProductStore } from '../store/productStore';
import { Product } from '../types';

const Products: React.FC = () => {
   const { products, fetchProducts, createProduct, updateProduct, deleteProduct } = useProductStore();
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [editingProduct, setEditingProduct] = useState<Product | null>(null);
   const [formData, setFormData] = useState<Partial<Product>>({
      sku: '',
      name: '',
      description: '',
      category: '',
      price: 0,
      cost: 0,
      stock: 0,
      min_stock: 0,
   });

   useEffect(() => {
      fetchProducts();
   }, [fetchProducts]);

   const handleOpenModal = (product?: Product) => {
      if (product) {
         setEditingProduct(product);
         setFormData(product);
      } else {
         setEditingProduct(null);
         setFormData({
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
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      try {
         if (editingProduct) {
            await updateProduct(editingProduct.id, formData);
         } else {
            await createProduct(formData);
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
      <div className="p-6">
         <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Manajemen Produk</h1>
            <button
               onClick={() => handleOpenModal()}
               className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
               + Tambah Produk
            </button>
         </div>

         <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
               <thead className="bg-gray-50">
                  <tr>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        SKU
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nama Produk
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kategori
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Harga
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stok
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                     </th>
                  </tr>
               </thead>
               <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                     <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.sku}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                           {product.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                           {product.category || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                           {formatCurrency(product.price)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                           <span
                              className={`px-2 py-1 rounded ${product.stock <= product.min_stock
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-green-100 text-green-800'
                                 }`}
                           >
                              {product.stock}
                           </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                           <button
                              onClick={() => handleOpenModal(product)}
                              className="text-blue-600 hover:text-blue-900"
                           >
                              Edit
                           </button>
                           <button
                              onClick={() => handleDelete(product.id)}
                              className="text-red-600 hover:text-red-900"
                           >
                              Hapus
                           </button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>

         {/* Modal */}
         {isModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
               <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-screen overflow-y-auto">
                  <h2 className="text-xl font-bold mb-4">
                     {editingProduct ? 'Edit Produk' : 'Tambah Produk'}
                  </h2>

                  <form onSubmit={handleSubmit}>
                     <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">SKU</label>
                        <input
                           type="text"
                           value={formData.sku}
                           onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                           className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                           required
                        />
                     </div>

                     <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Nama Produk</label>
                        <input
                           type="text"
                           value={formData.name}
                           onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                           className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                           required
                        />
                     </div>

                     <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Deskripsi</label>
                        <textarea
                           value={formData.description}
                           onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                           className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                           rows={3}
                        />
                     </div>

                     <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Kategori</label>
                        <input
                           type="text"
                           value={formData.category}
                           onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                           className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                     </div>

                     <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                           <label className="block text-gray-700 text-sm font-bold mb-2">Harga Jual</label>
                           <input
                              type="number"
                              value={formData.price}
                              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                              required
                              min="0"
                           />
                        </div>

                        <div>
                           <label className="block text-gray-700 text-sm font-bold mb-2">Harga Beli</label>
                           <input
                              type="number"
                              value={formData.cost}
                              onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) })}
                              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="0"
                           />
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                           <label className="block text-gray-700 text-sm font-bold mb-2">Stok</label>
                           <input
                              type="number"
                              value={formData.stock}
                              onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                              required
                              min="0"
                           />
                        </div>

                        <div>
                           <label className="block text-gray-700 text-sm font-bold mb-2">Min. Stok</label>
                           <input
                              type="number"
                              value={formData.min_stock}
                              onChange={(e) => setFormData({ ...formData, min_stock: parseInt(e.target.value) })}
                              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="0"
                           />
                        </div>
                     </div>

                     <div className="flex justify-end space-x-2">
                        <button
                           type="button"
                           onClick={handleCloseModal}
                           className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded"
                        >
                           Batal
                        </button>
                        <button
                           type="submit"
                           className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                        >
                           Simpan
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}
      </div>
   );
};

export default Products;