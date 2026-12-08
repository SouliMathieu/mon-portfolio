"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  FolderKanban,
  Layers,
  User,
  Mail,
  Award,
  Sparkles,
  Settings,
  Menu,
  X,
} from "lucide-react";
import LogoutButton from "./LogoutButton";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/home", label: "Accueil", icon: Home },
  { href: "/admin/projects", label: "Projets", icon: FolderKanban },
  { href: "/admin/skills", label: "Compétences", icon: Layers },
  { href: "/admin/certifications", label: "Certifications", icon: Award },
  { href: "/admin/services", label: "Services", icon: Sparkles },
  { href: "/admin/about", label: "À propos", icon: User },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Paramètres", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-white/10 bg-[#141d29] md:hidden">
        <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="font-[var(--font-space-grotesk)] text-base text-[#F4F6F8]">
              Backoffice
            </p>
            <p className="font-[var(--font-ibm-plex-mono)] text-[10px] text-[#4DFFA0]">
              Mathieu Souli
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="admin-mobile-navigation"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[#F4F6F8] transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4DFFA0]/50"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <nav
            id="admin-mobile-navigation"
            aria-label="Navigation administration"
            className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-white/10 px-3 py-3"
          >
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {navItems.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-w-0 items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                      active
                        ? "bg-[#4DFFA0]/10 text-[#4DFFA0]"
                        : "text-[#F4F6F8]/70 hover:bg-white/5 hover:text-[#F4F6F8]"
                    }`}
                  >
                    <Icon size={16} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 border-t border-white/10 pt-3">
              <LogoutButton />
            </div>
          </nav>
        )}
      </div>

      <aside className="sticky top-0 hidden h-screen min-h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-[#141d29] md:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <p className="font-[var(--font-space-grotesk)] text-lg text-[#F4F6F8]">
            Backoffice
          </p>
          <p className="font-[var(--font-ibm-plex-mono)] text-xs text-[#4DFFA0]">
            Mathieu Souli
          </p>
        </div>

        <nav aria-label="Navigation administration" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-[#4DFFA0]/10 text-[#4DFFA0]"
                    : "text-[#F4F6F8]/70 hover:bg-white/5 hover:text-[#F4F6F8]"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-3 py-4">
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}
