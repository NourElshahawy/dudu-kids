import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getCurrentUser, login, logout, onAuthChange, register } from "@/services/auth.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // session not checked yet

  useEffect(() => {
    let active = true;
    getCurrentUser().then((current) => {
      if (!active) return;
      setUser(current);
      setLoading(false);
    });
    const unsubscribe = onAuthChange(setUser);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // login / register / logout update `user` through onAuthChange
  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
