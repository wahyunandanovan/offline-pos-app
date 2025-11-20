import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import POS from './pages/POS';
import Products from './pages/Products';
import Reports from './pages/Reports';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
   const { checkAuth } = useAuthStore();

   useEffect(() => {
      checkAuth();
   }, [checkAuth]);

   return (
      <BrowserRouter>
         <Routes>
            <Route path="/login" element={<Login />} />
            <Route
               path="/"
               element={
                  <ProtectedRoute>
                     <Layout />
                  </ProtectedRoute>
               }
            >
               <Route index element={<Navigate to="/pos" replace />} />
               <Route path="pos" element={<POS />} />
               <Route path="products" element={<Products />} />
               <Route path="reports" element={<Reports />} />
            </Route>
         </Routes>
      </BrowserRouter>
   );
}

export default App;