"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { Lock, Mail, ArrowRight, ShieldCheck, KeyRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, resetPassword } = useAuth();
  const [email, setEmail] = useState("owner@freedom2031.app");
  const [password, setPassword] = useState("freedom2031");
  const [isResetMode, setIsResetMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (isResetMode) {
        const res = await resetPassword(email);
        if (res.success) {
          setMessage("Password recovery link sent. Please verify your inbox.");
        } else {
          setError(res.error || "Failed to process recovery.");
        }
      } else {
        const res = await login(email, password);
        if (res.success) {
          router.push("/");
        } else {
          setError(res.error || "Authentication failed.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary text-accent font-serif font-bold text-2xl flex items-center justify-center mx-auto shadow-elevated mb-4">
            2031
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary tracking-tight">
            My Freedom Dashboard
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Private Personal Command Center • Vision 2031
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-8 shadow-elevated">
          <div className="flex items-center space-x-2 text-xs text-primary font-semibold uppercase tracking-wider mb-6 pb-3 border-b border-ink-subtle">
            <ShieldCheck size={16} className="text-accent" />
            <span>Authorized Owner Access Only</span>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-status-danger/10 border border-status-danger/25 text-xs text-status-danger font-medium">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-5 p-3.5 rounded-xl bg-status-success/10 border border-status-success/25 text-xs text-status-success font-medium">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-main uppercase tracking-wider mb-1.5">
                Owner Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3.5 text-ink-secondary" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="owner@freedom2031.app"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink-subtle bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-ink-main"
                />
              </div>
            </div>

            {!isResetMode && (
              <div>
                <label className="block text-xs font-semibold text-ink-main uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3.5 text-ink-secondary" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink-subtle bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-ink-main"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition flex items-center justify-center space-x-2 shadow-card disabled:opacity-50 mt-2"
            >
              <span>{isResetMode ? "Send Recovery Link" : "Access Command Center"}</span>
              <ArrowRight size={16} className="text-accent" />
            </button>
          </form>

          {/* Recovery Toggle */}
          <div className="mt-6 pt-5 border-t border-ink-subtle flex items-center justify-between text-xs text-ink-secondary">
            <button
              onClick={() => {
                setIsResetMode(!isResetMode);
                setError(null);
                setMessage(null);
              }}
              className="hover:text-primary transition underline flex items-center space-x-1"
            >
              <KeyRound size={13} />
              <span>{isResetMode ? "Back to Login" : "Forgot Password?"}</span>
            </button>
            <span className="text-[11px] text-ink-muted">Public Signup Disabled</span>
          </div>
        </div>

        {/* Security Notice */}
        <p className="text-center text-xs text-ink-secondary mt-6">
          Encrypted session • Multi-currency isolation • PostgreSQL RLS protected
        </p>
      </div>
    </div>
  );
}
