import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Moon, Sun, LogOut, User, ShoppingCart, Package, BarChart3 } from 'lucide-react';

const Layout: React.FC = () => {
   const { user, logout } = useAuthStore();
   const [darkMode, setDarkMode] = React.useState(false);

   React.useEffect(() => {
      if (darkMode) {
         document.documentElement.classList.add('dark');
      } else {
         document.documentElement.classList.remove('dark');
      }
   }, [darkMode]);

   const handleLogout = async () => {
      if (confirm('Apakah Anda yakin ingin logout?')) {
         await logout();
         window.location.href = '/login';
      }
   };

   const navItems = [
      { to: '/pos', icon: ShoppingCart, label: 'Kasir' },
      { to: '/products', icon: Package, label: 'Produk' },
      { to: '/reports', icon: BarChart3, label: 'Laporan' },
   ];

   return (
      <div className="flex flex-col h-screen bg-background dark:bg-gray-950">
         {/* Header */}
         <header className="border-b shadow-sm bg-card dark:bg-gray-900">
            <div className="flex items-center justify-between px-6 py-3">
               <div className="flex items-center space-x-8">
                  <div className="flex items-center space-x-2">
                     <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                        <ShoppingCart className="w-5 h-5 text-white" />
                     </div>
                     <h1 className="text-xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                        POS Electron
                     </h1>
                  </div>

                  <nav className="flex space-x-1">
                     {navItems.map((item) => (
                        <NavLink
                           key={item.to}
                           to={item.to}
                           className={({ isActive }) =>
                              `flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${isActive
                                 ? 'bg-primary text-primary-foreground shadow-md'
                                 : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                              }`
                           }
                        >
                           <item.icon className="w-4 h-4" />
                           <span className="font-medium">{item.label}</span>
                        </NavLink>
                     ))}
                  </nav>
               </div>

               <div className="flex items-center space-x-4">
                  <button
                     onClick={() => setDarkMode(!darkMode)}
                     className="p-2 transition-colors rounded-lg hover:bg-accent"
                     aria-label="Toggle theme"
                  >
                     {darkMode ? (
                        <Sun className="w-5 h-5 text-yellow-500" />
                     ) : (
                        <Moon className="w-5 h-5 text-gray-600" />
                     )}
                  </button>

                  <div className="flex items-center px-4 py-2 space-x-3 rounded-lg bg-accent/50">
                     <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
                        <User className="w-4 h-4 text-white" />
                     </div>
                     <div className="text-sm">
                        <div className="font-semibold text-foreground">{user?.full_name}</div>
                        <div className="text-xs text-muted-foreground">{user?.role}</div>
                     </div>
                  </div>

                  <button
                     onClick={handleLogout}
                     className="flex items-center px-4 py-2 space-x-2 text-red-600 transition-colors rounded-lg bg-red-500/10 hover:bg-red-500/20"
                  >
                     <LogOut className="w-4 h-4" />
                     <span className="font-medium">Logout</span>
                  </button>
               </div>
            </div>
         </header>

         {/* Main Content */}
         <main className="flex-1 overflow-hidden">
            <Outlet />
         </main>
      </div>
   );
};

export default Layout;