import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Alerts from './pages/Alerts';
import Investigations from './pages/Investigations';
import Assistant from './pages/Assistant';
function Protected(){const {user}=useAuth();return user?<Layout/>:<Navigate to="/login" replace/>;}
export default function App(){return <AuthProvider><BrowserRouter><Routes><Route path="/login" element={<Login/>}/><Route element={<Protected/>}><Route path="/" element={<Dashboard/>}/><Route path="/transactions" element={<Transactions/>}/><Route path="/alerts" element={<Alerts/>}/><Route path="/investigations" element={<Investigations/>}/><Route path="/assistant" element={<Assistant/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></BrowserRouter></AuthProvider>;}
