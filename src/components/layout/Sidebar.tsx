"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Wallet,
  Briefcase,
  Target,
  Plane,
  Home,
  BookOpen,
  Settings,
  ChevronDown,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [financeOpen, setFinanceOpen] = useState(
    pathname.startsWith("/financial-freedom")
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    {
      name: "Command Center",
      href: "/",
      icon: Compass,
      match: (path: string) => path === "/",
    },
    {
      name: "Financial Freedom",
      icon: Wallet,
      hasSub: true,
      isOpen: financeOpen,
      toggle: () => setFinanceOpen(!financeOpen),
      subLinks: [
        { name: "Business Finance", href: "/financial-freedom/business" },
        { name: "Personal Finance", href: "/financial-freedom/personal" },
      ],
      match: (path: string) => path.startsWith("/financial-freedom"),
    },
    {
      name: "Business & Sales",
      href: "/business-sales",
      icon: Briefcase,
      match: (path: string) => path.startsWith("/business-sales"),
    },
    {
      name: "Goals & Execution",
      href: "/goals-execution",
      icon: Target,
      match: (path: string) => path.startsWith("/goals-execution"),
    },
    {
      name: "Travel & Experiences",
      href: "/travel-experiences",
      icon: Plane,
      match: (path: string) => path.startsWith("/travel-experiences"),
    },
    {
      name: "Home & Lifestyle",
      href: "/home-lifestyle",
      icon: Home,
      match: (path: string) => path.startsWith("/home-lifestyle"),
    },
    {
      name: "Life Journal & Reviews",
      href: "/journal-reviews",
      icon: BookOpen,
      match: (path: string) => path.startsWith("/journal-reviews"),
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
      match: (path: string) => path.startsWith("/settings"),
    },
  ];

  return (
    <>
      {/* Tablet & Mobile Top Header Bar (active below lg: 1024px) */}
      <div className="lg:hidden flex items-center justify-between px-5 py-4 bg-surface border-b border-ink-subtle sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-accent font-serif font-bold text-base shadow-sm">
            2031
          </div>
          <div>
            <div className="font-serif font-bold text-primary text-sm leading-tight">My Freedom Dashboard</div>
            <div className="text-[10px] tracking-wider text-ink-secondary uppercase">Personal Command Center</div>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-ink-main hover:bg-background border border-ink-subtle/70 transition flex items-center space-x-1.5"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          <span className="text-xs font-semibold text-primary hidden sm:inline">Menu</span>
        </button>
      </div>

      {/* Drawer Backdrop for iPad & Mobile */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Persistent Sidebar (persistent on lg: 1024px+, drawer on iPad/Mobile) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 lg:w-64 xl:w-72 bg-surface border-r border-ink-subtle flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0 shadow-elevated" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Logo and Identity */}
          <div className="p-6 border-b border-ink-subtle/70">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-card text-accent font-serif font-bold text-xl">
                  2031
                </div>
                <div>
                  <h1 className="font-serif font-bold text-primary tracking-tight text-base leading-tight">
                    My Freedom Dashboard
                  </h1>
                  <p className="text-xs text-ink-secondary tracking-wide uppercase font-medium mt-0.5">
                    Five-Year Vision
                  </p>
                </div>
              </div>
              {/* Close button on mobile/tablet drawer */}
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-ink-secondary hover:text-ink-main"
              >
                <X size={18} />
              </button>
            </div>

            {/* Target Badge */}
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-accent-subtle/80 border border-accent/25 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-accent-dark tracking-wide uppercase block">
                  Target Net Run Rate
                </span>
                <span className="text-sm font-bold text-primary">US$10,000 / mo</span>
              </div>
              <span className="text-[10px] font-medium text-ink-secondary bg-surface px-2 py-0.5 rounded-full border border-ink-subtle">
                Dec 2027
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-250px)]">
            {navLinks.map((link, idx) => {
              const Icon = link.icon;
              const isActive = link.match(pathname);

              if (link.hasSub) {
                return (
                  <div key={idx} className="space-y-1">
                    <button
                      onClick={link.toggle}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? "bg-primary-subtle text-primary font-semibold"
                          : "text-ink-main hover:bg-background hover:text-primary"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon size={18} className={isActive ? "text-primary" : "text-ink-secondary"} />
                        <span>{link.name}</span>
                      </div>
                      <ChevronDown
                        size={15}
                        className={`text-ink-secondary transition-transform duration-200 ${
                          link.isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {link.isOpen && (
                      <div className="pl-9 pr-2 space-y-1 py-1">
                        {link.subLinks?.map((sub, sIdx) => {
                          const isSubActive = pathname === sub.href;
                          return (
                            <Link
                              key={sIdx}
                              href={sub.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`block px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                isSubActive
                                  ? "text-primary font-semibold bg-accent-subtle"
                                  : "text-ink-secondary hover:text-primary hover:bg-background"
                              }`}
                            >
                              {sub.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={idx}
                  href={link.href!}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary text-white shadow-card font-semibold"
                      : "text-ink-main hover:bg-background hover:text-primary"
                  }`}
                >
                  <Icon size={18} className={isActive ? "text-accent" : "text-ink-secondary"} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer & User Profile */}
        <div className="p-4 border-t border-ink-subtle/70 bg-surface">
          <div className="flex items-center justify-between px-2 py-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-primary-subtle text-primary border border-primary/20 flex items-center justify-center font-bold text-xs">
                {user?.fullName?.charAt(0) || "O"}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-primary truncate">{user?.fullName || "Owner"}</p>
                <p className="text-[11px] text-ink-secondary truncate">{user?.email || "owner@freedom2031.app"}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-ink-secondary hover:text-status-danger hover:bg-background transition"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
