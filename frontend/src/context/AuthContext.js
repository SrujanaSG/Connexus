import React, { createContext, useContext, useState, useEffect } from "react";
import { getMe, updateProfile as apiUpdate } from "../api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user,    setUserState] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("connexus_token");
    if (token) {
      getMe()
        .then(r => { setUserState(r.data); setLoading(false); })
        .catch(() => { localStorage.removeItem("connexus_token"); setLoading(false); });
    } else {
      setLoading(false);
    }
  }, []);

  const setUser = (userData, token) => {
    if (token) localStorage.setItem("connexus_token", token);
    setUserState(userData);
  };

  const logout = () => {
    localStorage.removeItem("connexus_token");
    setUserState(null);
  };

  const updateProfile = async (data) => {
    const res = await apiUpdate(data);
    setUserState(prev => ({ ...prev, ...res.data }));
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, updateProfile, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);