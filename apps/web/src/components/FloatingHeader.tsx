"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Building2,
  ClipboardList,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { NAV_ITEMS, type NavTabId } from "@/lib/mock-data";

const TAB_ICONS: Record<NavTabId, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  companies: Building2,
  diagnostics: ClipboardList,
  dre: FileSpreadsheet,
  assistant: Sparkles,
};

interface FloatingHeaderProps {
  activeTab: NavTabId;
  onTabChange: (tab: NavTabId) => void;
  onNewAction: () => void;
  onSearchClick: () => void;
  onNotificationsClick: () => void;
  onSignOut?: () => void;
  userEmail?: string | null;
}

export function FloatingHeader({
  activeTab,
  onTabChange,
  onNewAction,
  onSearchClick,
  onNotificationsClick,
  onSignOut,
  userEmail,
}: FloatingHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <div
        className={`mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 rounded-full px-3 py-2 transition-all duration-300 ${
          scrolled
            ? "bg-[#ecece7]/80 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
            : "bg-transparent"
        }`}
      >
        {/* Left: Circular purple logo + project name/subtitle */}
        <div className="flex items-center gap-3 pl-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5B21B6] text-sm font-bold text-white shadow-[0_6px_18px_rgba(91,33,182,0.3)]">
            LS
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-[#111111]">LongScale</p>
            <p className="text-[11px] font-medium text-[#6B7280]">Financial Advisory</p>
          </div>
        </div>

        {/* Center: White pill nav container with shared sliding active indicator */}
        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full bg-white p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.06)] lg:order-2 lg:w-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = TAB_ICONS[item.id];
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 ${
                  isActive ? "text-[#5B21B6]" : "text-[#6B7280] hover:text-[#111111]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{
                      type: "tween",
                      duration: 0.3,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute inset-0 rounded-full border border-[#5B21B6]/35 bg-[#5B21B6]/[0.07]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{item.label}</span>
                {typeof item.badge === "number" && (
                  <span
                    className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                      isActive ? "bg-[#5B21B6] text-white" : "bg-[#F4F4F0] text-[#6B7280]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Pill search (⌘K), notifications circular button, avatar, primary purple + New */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={onSearchClick}
            className="hidden items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs text-[#6B7280] shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition hover:text-[#111111] sm:flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
            <kbd className="rounded bg-[#F4F4F0] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onNotificationsClick}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111111] shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition hover:bg-[#F4F4F0]"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#5B21B6] ring-2 ring-white" />
          </button>

          <div
            title={userEmail ?? "Consultant (Preview Mode)"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
          >
            {userEmail ? userEmail.slice(0, 2).toUpperCase() : "CN"}
          </div>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#6B7280] shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition hover:bg-[#F4F4F0] hover:text-[#111111]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onNewAction}
            className="flex items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(91,33,182,0.28)] transition hover:bg-[#4C1D95]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New</span>
          </button>
        </div>
      </div>
    </header>
  );
}
