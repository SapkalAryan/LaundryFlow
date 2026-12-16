import { createContext, useContext, useEffect, useState } from "react";
import { getMe } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [manager, setManager] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("lf_token");
    if (!token) {
      setLoading(false);
      return;
    }
    getMe()
      .then(setManager)
      .catch(() => localStorage.removeItem("lf_token"))
      .finally(() => setLoading(false));
  }, []);

  function signOut() {
    localStorage.removeItem("lf_token");
    setManager(null);
  }

  return (
    <AuthContext.Provider value={{ manager, setManager, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}