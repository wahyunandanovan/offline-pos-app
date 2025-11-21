import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../store/authStore';
import { ShoppingCart, Lock, User, Eye, EyeOff } from 'lucide-react';

const loginSchema = z.object({
   username: z.string().min(1, 'Username wajib diisi'),
   password: z.string().min(6, 'Password minimal 6 karakter'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
   const [showPassword, setShowPassword] = useState(false);
   const navigate = useNavigate();
   const login = useAuthStore((state) => state.login);

   const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
      setError,
   } = useForm<LoginFormData>({
      resolver: zodResolver(loginSchema),
   });

   const onSubmit = async (data: LoginFormData) => {
      try {
         const result = await login(data.username, data.password);

         if (result.success) {
            navigate('/pos');
         } else {
            setError('root', {
               message: result.error || 'Login gagal',
            });
         }
      } catch (err: any) {
         setError('root', {
            message: 'Terjadi kesalahan. Silakan coba lagi.',
         });
      }
   };

   return (
      <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500">
         <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxIDEuNzktNCA0LTRzNCAxLjc5IDQgNC0xLjc5IDQtNCA0LTQtMS43OS00LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30"></div>

         <div className="relative w-full max-w-md">
            <div className="p-8 bg-white shadow-2xl dark:bg-gray-900 rounded-2xl backdrop-blur-lg">
               <div className="mb-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 mb-4 shadow-lg bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl">
                     <ShoppingCart className="w-8 h-8 text-white" />
                  </div>
                  <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                     POS Electron
                  </h1>
                  <p className="mt-2 text-gray-600 dark:text-gray-400">Point of Sale System</p>
               </div>

               <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div>
                     <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Username
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                           <User className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                           {...register('username')}
                           type="text"
                           className="block w-full py-3 pl-10 pr-3 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                           placeholder="Masukkan username"
                        />
                     </div>
                     {errors.username && (
                        <p className="mt-1 text-sm text-red-500">{errors.username.message}</p>
                     )}
                  </div>

                  <div>
                     <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Password
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                           <Lock className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                           {...register('password')}
                           type={showPassword ? 'text' : 'password'}
                           className="block w-full py-3 pl-10 pr-10 text-gray-900 transition-all bg-white border border-gray-300 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                           placeholder="Masukkan password"
                        />
                        <button
                           type="button"
                           onClick={() => setShowPassword(!showPassword)}
                           className="absolute inset-y-0 right-0 flex items-center pr-3"
                        >
                           {showPassword ? (
                              <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                           ) : (
                              <Eye className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                           )}
                        </button>
                     </div>
                     {errors.password && (
                        <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
                     )}
                  </div>

                  {errors.root && (
                     <div className="p-3 text-sm text-red-700 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                        {errors.root.message}
                     </div>
                  )}

                  <button
                     type="submit"
                     disabled={isSubmitting}
                     className="w-full px-4 py-3 font-semibold text-white transition-all rounded-lg shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl"
                  >
                     {isSubmitting ? (
                        <span className="flex items-center justify-center">
                           <svg className="w-5 h-5 mr-3 -ml-1 text-white animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                           Loading...
                        </span>
                     ) : (
                        'Login'
                     )}
                  </button>
               </form>

               <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                     Default Login: <span className="font-semibold text-gray-900 dark:text-white">admin / admin123</span>
                  </p>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Login;