import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom"

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

import Home from './Pages/Home'
import Splash from './Pages/Splash'
import Welcome from './Pages/Welcome'
import MyProfile from './Pages/MyProfile'
import TrackOrder from './Pages/TrackOrder'
import SearchBar from './Pages/SearchBar'
import SupplierDetails from './Pages/SupplierDetails'
import Orders from './Pages/Orders'
import CustomerDetails from './Pages/CustomerDetails'
import MyPayment from './Pages/MyPayment'
import OrderComfirmation from './Pages/OrderComfirmation'
import Login from './Pages/Login'
import ProtectedRoute from './Components/ProtectedRoute'

const App = () => {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path='/' element={<Splash />} />
        <Route path='/welcome' element={<Welcome />} />
        <Route path='/login' element={<Login />} />

        {/* Protected routes — login required */}
        <Route path='/home' element={
          <ProtectedRoute><Home /></ProtectedRoute>
        } />
        <Route path='/search-bar' element={
          <ProtectedRoute><SearchBar /></ProtectedRoute>
        } />
        <Route path='/supplier/:id' element={
          <ProtectedRoute><SupplierDetails /></ProtectedRoute>
        } />
        <Route path='/customer' element={
          <ProtectedRoute><CustomerDetails /></ProtectedRoute>
        } />
        <Route path='/order-comfirmation' element={
          <ProtectedRoute><OrderComfirmation /></ProtectedRoute>
        } />
        <Route path='/order' element={
          <ProtectedRoute><Orders /></ProtectedRoute>
        } />
        <Route path='/my-profile' element={
          <ProtectedRoute><MyProfile /></ProtectedRoute>
        } />
        <Route path='/track-order' element={
          <ProtectedRoute><TrackOrder /></ProtectedRoute>
        } />
        <Route path='/payment' element={
          <ProtectedRoute><MyPayment /></ProtectedRoute>
        } />
      </Routes>
    </Router>
  )
}

export default App
