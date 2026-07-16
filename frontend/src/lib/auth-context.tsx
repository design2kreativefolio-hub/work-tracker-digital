"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, apiErrorMessage, tokenStore } from "./api";
import { User } from "./types";

export interface RegisterPayload {
  email: string;
  full_name: string;
  phone: string;
  role: "marketer" | "manager";
  password: string;
  invite_code?: string;
}

interface AuthContextValue {
  user: User | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");

  const loadUser = useCallback(async () => {
    if (!tokenStore.getAccess()) {
      setUser(null);
      setStatus("unauthenticated");
      return;
    }
    try {
      const res = await api.get<User>("/api/auth/me/");
      setUser(res.data);
      setStatus("authenticated");
    } catch {
      tokenStore.clear();
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session check on mount, not a render-triggered update
    loadUser();
  }, [loadUser]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await api.post("/api/auth/login/", { email, password });
      tokenStore.set(res.data.access, res.data.refresh);
      setUser(res.data.user);
      setStatus("authenticated");
    } catch (err) {
      throw new Error(apiErrorMessage(err, "Invalid email or password."));
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    try {
      const res = await api.post("/api/auth/register/", payload);
      tokenStore.set(res.data.access, res.data.refresh);
      setUser(res.data.user);
      setStatus("authenticated");
    } catch (err) {
      throw new Error(apiErrorMessage(err, "Could not create your account."));
    }
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
