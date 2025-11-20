import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const Layout: React.FC = () => {
   const { user, logout } = useAuthStore();

   const handleLogout = async () => {
      if (confirm('Apakah Anda yakin ingin logout?')) {
         await logout();
         window.location.href = '/login';
      }
   };

   return (
      <div className="h-screen flex flex-col">
         {/* Header */}
         <header className="bg-blue-600 text-white shadow-lg">
            <div className="flex items-center justify-between px-6 py-4">
               <div className="flex items-center space-x-4">
                  <h1 className="text-xl font-bold">POS Electron</h1>
                  <nav className="flex space-x-4 ml-8">
                     <NavLink
                        to="/pos"
                        className={({ isActive }) =>
                           `px-4 py-2 rounded transition-colors ${isActive
                              ? 'bg-blue-700 font-semibold'
                              : 'hover:bg-blue-500'
                           }`
                        }
                     >
                        Kasir
                     </NavLink>
                     <NavLink
                        to="/products"
                        className={({ isActive }) =>
                           `px-4 py-2 rounded transition-colors ${isActive
                              ? 'bg-blue-700 font-semibold'
                              : 'hover:bg-blue-500'
                           }`
                        }
                     >
                        Produk
                     </NavLink>
                     <NavLink
                        to="/reports"
                        className={({ isActive }) =>
                           `px-4 py-2 rounded transition-colors ${isActive
                              ? 'bg-blue-700 font-semibold'
                              : 'hover:bg-blue-500'
                           }`
                        }
                     >
                        Laporan
                     </NavLink>
                  </nav>
               </div>

               <div className="flex items-center space-x-4">
                  <div className="text-right">
                     <div className="text-sm font-semibold">{user?.full_name}</div>
                     <div className="text-xs opacity-75">{user?.role}</div>
                  </div>
                  <button
                     onClick={handleLogout}
                     className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition-colors"
                  >
                     Logout
                  </button>
               </div>
            </div>
         </header>

         {/* Main Content */}
         <main className="flex-1 overflow-auto bg-gray-100">
            <Outlet />
         </main>
      </div>
   );
};

export default Layout;