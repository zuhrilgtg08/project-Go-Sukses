import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import * as authLib from "../lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await authLib.resolveProfile(fbUser);
          setUser(profile);
        } catch (e) {
          console.error("Gagal memuat profil", e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setReady(true);
    });
    return unsub;
  }, []);

  const value = {
    user,
    ready,
    // login/register async — state user di-update oleh onAuthStateChanged
    login: (creds) => authLib.login(creds),
    register: (data) => authLib.register(data),
    logout: () => authLib.logout(),
    can: (feature) => (user ? authLib.can(user.role, feature) : false),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
