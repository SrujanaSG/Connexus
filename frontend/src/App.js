import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AuthPage from "./pages/AuthPage";
import Home     from "./pages/Home";
import "./App.css";

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ height:"100vh", display:"flex", justifyContent:"center", alignItems:"center", background:"#0d0221" }}>
      <div style={{ width:44, height:44, borderRadius:"50%", border:"3px solid #8a2be2", borderTopColor:"#ff007f", animation:"spin 0.8s linear infinite" }}/>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
  return (
    <Routes>
      <Route path="/"     element={user ? <Navigate to="/home"/> : <AuthPage/>}/>
      <Route path="/home" element={user ? <Home/> : <Navigate to="/"/>}/>
      <Route path="*"     element={<Navigate to="/"/>}/>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <AppRoutes/>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}