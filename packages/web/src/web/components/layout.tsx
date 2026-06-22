import { Link, useLocation } from "wouter";
import { authClient, clearToken } from "../lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, Pill, Clock, LogOut, Menu, X, BellRing } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Сегодня", icon: LayoutDashboard },
  { href: "/medications", label: "Лекарства", icon: Pill },
  { href: "/history", label: "История", icon: Clock },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: session } = authClient.useSession();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await authClient.signOut();
    clearToken();
    queryClient.clear();
    window.location.href = "/sign-in";
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-6 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-teal)" }}>
            <BellRing size={16} color="#0a0a0f" />
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
            MedTrack
          </h1>
        </div>
        {session && (
          <p style={{ color: "var(--text-secondary)", fontSize: 12, marginTop: 8, marginBottom: 0 }}>
            {session.user.name || session.user.email}
          </p>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = location === href;
          return (
            <Link key={href} to={href} onClick={() => setMobileOpen(false)}>
              <div
                className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all"
                style={{
                  background: active ? "rgba(20, 184, 166, 0.12)" : "transparent",
                  color: active ? "var(--accent-teal)" : "var(--text-secondary)",
                  borderLeft: active ? "3px solid var(--accent-teal)" : "3px solid transparent",
                }}
              >
                <Icon size={18} />
                <span style={{ fontSize: 14, fontWeight: active ? 600 : 400 }}>{label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-4 pb-6">
        <button
          onClick={handleSignOut}
          className="btn btn-ghost w-full justify-start"
          style={{ color: "var(--text-secondary)" }}
        >
          <LogOut size={16} />
          <span>Выйти</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col w-60 flex-shrink-0 sticky top-0 h-screen"
        style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside
            className="relative w-60 h-full flex flex-col"
            style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}
          >
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {/* Mobile header */}
        <div
          className="md:hidden flex items-center justify-between px-4 py-4 sticky top-0 z-10"
          style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-teal)" }}>
              <BellRing size={14} color="#0a0a0f" />
            </div>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 800 }}>MedTrack</span>
          </div>
          <button className="btn btn-ghost p-2" onClick={() => setMobileOpen(true)}>
            <Menu size={20} />
          </button>
        </div>

        <div className="px-6 py-8 max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
