"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Landmark,
  Code2,
  BookOpen,
  PenTool,
  ClipboardList,
  History,
  Newspaper,
  Briefcase,
  Sparkles,
  BarChart3,
  RotateCcw,
  Bookmark,
  Calendar,
  FileText,
  Keyboard,
  Settings,
  ShieldCheck,
  Menu,
  X,
  Home,
  LogOut,
  GraduationCap,
  ScrollText,
} from "lucide-react";
import { APP_NAME } from "@/lib/config";
import { t } from "@/lib/i18n";
import type { Lang, Profile, Track } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ThemePickerButton } from "@/components/ThemeProvider";
import {
  logoutAction,
  updateActiveTrackAction,
  updateLanguageAction,
} from "@/app/actions";

interface NavItem {
  href: string;
  labelKey: keyof typeof import("@/lib/i18n").UI_STRINGS.nav;
  icon: React.ComponentType<{ className?: string }>;
  trackOnly?: Track;
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/dashboard", labelKey: "dashboard", icon: LayoutDashboard },
  { href: "/govt", labelKey: "govt", icon: Landmark, trackOnly: "government" },
  { href: "/private", labelKey: "private", icon: Code2, trackOnly: "private" },
  { href: "/practice", labelKey: "practice", icon: PenTool },
  { href: "/tests", labelKey: "tests", icon: ClipboardList },
  { href: "/pyq", labelKey: "pyq", icon: History, trackOnly: "government" },
  { href: "/library", labelKey: "library", icon: BookOpen },
  { href: "/lectures", labelKey: "lectures", icon: GraduationCap },
  { href: "/tutor", labelKey: "tutor", icon: Sparkles },
];

const SECONDARY_NAV: NavItem[] = [
  { href: "/analytics", labelKey: "analytics", icon: BarChart3 },
  { href: "/revision", labelKey: "revision", icon: RotateCcw },
  { href: "/bookmarks", labelKey: "bookmarks", icon: Bookmark },
  { href: "/planner", labelKey: "planner", icon: Calendar },
  { href: "/current-affairs", labelKey: "currentAffairs", icon: Newspaper, trackOnly: "government" },
  { href: "/newspaper", labelKey: "newspaper", icon: ScrollText, trackOnly: "government" },
  { href: "/jobs", labelKey: "jobs", icon: Briefcase, trackOnly: "government" },
  { href: "/writing", labelKey: "writing", icon: FileText, trackOnly: "government" },
  { href: "/typing", labelKey: "typing", icon: Keyboard },
  { href: "/settings", labelKey: "settings", icon: Settings },
];

function SidebarNavLinks({
  pathname,
  lang,
  isAdmin,
  tracks,
  onNavigate,
}: {
  pathname: string;
  lang: Lang;
  isAdmin: boolean;
  tracks: Track[];
  onNavigate?: () => void;
}) {
  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
  const allowItem = (item: NavItem) => !item.trackOnly || tracks.includes(item.trackOnly);

  return (
    <div className="space-y-5">
      <div className="space-y-0.5">
        {PRIMARY_NAV.filter(allowItem).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-[#eff6ff] text-[#1d4ed8]"
                  : "text-slate-700 hover:bg-slate-100",
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t("nav", item.labelKey, lang)}</span>
            </Link>
          );
        })}
      </div>

      <div className="border-t border-slate-200 pt-3 space-y-0.5">
        {SECONDARY_NAV.filter(allowItem).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors",
                active
                  ? "bg-[#eff6ff] text-[#1d4ed8] font-medium"
                  : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t("nav", item.labelKey, lang)}</span>
            </Link>
          );
        })}
        {isAdmin && (
          <Link
            href="/admin"
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium mt-2 border transition-colors",
              pathname.startsWith("/admin")
                ? "bg-slate-900 text-white border-slate-900"
                : "text-slate-800 border-slate-200 hover:bg-slate-100",
            )}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t("nav", "admin", lang)}</span>
          </Link>
        )}
      </div>
    </div>
  );
}

export function AppShell({
  profile,
  children,
}: {
  profile: Profile | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const selectedTracks: Track[] =
    Array.isArray(profile?.tracks) && profile.tracks.length > 0
      ? (profile.tracks.filter((x) => x === "government" || x === "private") as Track[])
      : ["government"];
  const activeTrack: Track = selectedTracks[0] ?? "government";
  const hasBothTracks = selectedTracks.includes("government") && selectedTracks.includes("private");
  const isAdmin = profile?.role === "admin";

  const handleLangToggle = (next: Lang) => {
    if (next === lang) return;
    startTransition(async () => {
      await updateLanguageAction(next);
      router.refresh();
    });
  };

  const handleTrackSwitch = (next: Track) => {
    startTransition(async () => {
      await updateActiveTrackAction(next);
      router.push(next === "private" ? "/private" : "/govt");
      router.refresh();
    });
  };

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  return (
    <div className="min-h-screen flex bg-[#f8f9fa]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200">
          <Link href="/dashboard" className="font-bold text-lg text-slate-900 tracking-tight">
            {APP_NAME}
          </Link>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            FREE
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto p-3" aria-label="Main navigation">
          <SidebarNavLinks pathname={pathname} lang={lang} isAdmin={isAdmin} tracks={selectedTracks} />
        </nav>
        <div className="p-3 border-t border-slate-200">
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t("common", "logout", lang)}</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-60 flex flex-col min-h-screen">
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/dashboard"
              className="lg:hidden font-bold text-base text-slate-900 shrink-0"
            >
              {APP_NAME}
            </Link>

            {/* Track Switch (only when student selected both tracks; otherwise show active track badge) */}
            {hasBothTracks ? (
              <div
                className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
                role="group"
                aria-label="Track switcher"
              >
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleTrackSwitch("government")}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                    activeTrack === "government"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  {t("nav", "govt", lang)}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleTrackSwitch("private")}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                    activeTrack === "private"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  {t("nav", "private", lang)}
                </button>
              </div>
            ) : (
              <Link
                href="/settings"
                title="Change tracks in Settings"
                className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-800 hover:border-[#1d4ed8]"
              >
                {activeTrack === "private" ? t("nav", "private", lang) : t("nav", "govt", lang)}
              </Link>
            )}
          </div>

          {/* Theme Picker + Language Toggle */}
          <div className="flex items-center gap-2">
            <ThemePickerButton />
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Language toggle"
            >
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleLangToggle("en")}
                className={cn(
                  "px-2 py-1 rounded-md text-xs font-medium transition-colors",
                  lang === "en"
                    ? "bg-white text-[#1d4ed8] shadow-sm"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                EN
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleLangToggle("hi")}
                className={cn(
                  "px-2 py-1 rounded-md text-xs font-medium transition-colors",
                  lang === "hi"
                    ? "bg-white text-[#1d4ed8] shadow-sm"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                हिंदी
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (wrapped so lg:hidden never conflicts with grid display) */}
      <div className="lg:hidden">
        <nav
          className="fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t border-slate-200 grid grid-cols-5"
          aria-label="Mobile navigation"
        >
          {[
            { href: "/dashboard", icon: Home, label: t("nav", "home", lang) },
            { href: "/practice", icon: PenTool, label: t("nav", "practice", lang) },
            { href: "/tests", icon: ClipboardList, label: t("nav", "tests", lang) },
            { href: "/tutor", icon: Sparkles, label: t("nav", "tutor", lang) },
          ].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 text-[11px]",
                  active ? "text-[#1d4ed8] font-medium" : "text-slate-600",
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-slate-600"
          >
            <Menu className="w-5 h-5" />
            <span>{t("nav", "more", lang)}</span>
          </button>
        </nav>
      </div>

      {/* Mobile More Drawer */}
      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl">
            <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200">
              <span className="font-bold text-slate-900">{APP_NAME}</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-800"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <SidebarNavLinks
                pathname={pathname}
                lang={lang}
                isAdmin={isAdmin}
                tracks={selectedTracks}
                onNavigate={() => setMoreOpen(false)}
              />
            </div>
            <div className="p-3 border-t border-slate-200">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t("common", "logout", lang)}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
