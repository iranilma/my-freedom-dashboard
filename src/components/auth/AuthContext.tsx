"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase, isDemoMode } from "@/lib/supabase";

interface User {
  id: string;
  email: string;
  fullName: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => ({ success: false }),
  logout: async () => {},
  resetPassword: async () => ({ success: false }),
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 1. Initial genuine Supabase Auth session inspection
    async function initAuth() {
      try {
        if (!isDemoMode) {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (error) {
            console.error("Supabase auth session error:", error);
            setUser(null);
          } else if (session?.user) {
            setUser({
              id: session.user.id,
              email: session.user.email || "",
              fullName: session.user.user_metadata?.full_name || "Dashboard Owner",
            });
          } else {
            setUser(null);
          }

          // Listen to live Supabase Auth state changes
          const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
              setUser({
                id: session.user.id,
                email: session.user.email || "",
                fullName: session.user.user_metadata?.full_name || "Dashboard Owner",
              });
            } else {
              setUser(null);
            }
          });

          return () => {
            subscription.unsubscribe();
          };
        } else {
          // In offline demo preview mode without live project credentials
          setUser(null);
        }
      } catch (err) {
        console.error("Auth initialization failed:", err);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    if (!email || !password) {
      return { success: false, error: "Please enter both email and password." };
    }

    if (!isDemoMode) {
      // Genuine Supabase Auth sign-in with password (generates authenticated JWT)
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email || "",
          fullName: data.user.user_metadata?.full_name || "Dashboard Owner",
        });
        return { success: true };
      }
      return { success: false, error: "Authentication response did not contain user data." };
    } else {
      // Offline preview mode validation
      if (password.length < 6) {
        return { success: false, error: "Password must be at least 6 characters." };
      }
      setUser({
        id: "owner-preview-id",
        email: email.trim().toLowerCase(),
        fullName: "Dashboard Owner (Preview)",
      });
      return { success: true };
    }
  };

  const logout = async () => {
    if (!isDemoMode) {
      await supabase.auth.signOut();
    }
    setUser(null);
    router.push("/login");
  };

  const resetPassword = async (email: string) => {
    if (!email || !email.includes("@")) {
      return { success: false, error: "Please provide a valid email address." };
    }

    if (!isDemoMode) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/login?reset=true`,
      });
      if (error) {
        return { success: false, error: error.message };
      }
    }
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
