"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@prisma/client";
import {
  LayoutDashboard,
  Building2,
  Network,
  Briefcase,
  Clock,
  MapPin,
  Users,
  CalendarCog,
  CalendarDays,
  HeartHandshake,
  Award,
  ScanLine,
  ClipboardCheck,
  CalendarOff,
  Timer,
  Gift,
  Wallet,
  TrendingUp,
  FileBarChart,
  IdCard,
  UserCog,
  ShieldCheck,
  LogOut,
  Globe,
  Menu,
  X,
  Download,
} from "lucide-react";
import { BrandLogo } from "@/config/brand";
import { withBasePath } from "@/config/base-path";
import { navGroups, type NavItem } from "@/config/nav";
import { siteConfig, type Locale } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { usePwa } from "@/components/pwa/pwa-provider";
import { Badge, Button } from "@/components/ui/primitives";

const iconMap: Record<
  NavItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  LayoutDashboard,
  Building2,
  Network,
  Briefcase,
  Clock,
  MapPin,
  Users,
  CalendarCog,
  CalendarDays,
  HeartHandshake,
  Award,
  ScanLine,
  ClipboardCheck,
  CalendarOff,
  Timer,
  Gift,
  Wallet,
  TrendingUp,
  FileBarChart,
  IdCard,
  UserCog,
  ShieldCheck,
};

const localeLabels: Record<Locale, string> = {
  lo: "ລາວ",
  th: "ไทย",
  en: "EN",
  zh: "中文",
};

interface OrgOption {
  id: string;
  code: string;
  nameLo: string;
  nameEn: string;
  addressLo: string | null;
  phone: string | null;
}

interface AppShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    role: Role;
  };
  activeOrg: OrgOption | null;
  organizations: OrgOption[];
  children: React.ReactNode;
}

export function AppShell({
  user,
  activeOrg,
  organizations,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, t } = useI18n();
  const { canInstall, promptInstall } = usePwa();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close mobile drawer when navigating
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const roleLabel =
    user.role === "ADMIN"
      ? t("auth.roleAdmin")
      : user.role === "MANAGER"
        ? t("auth.roleManager")
        : t("auth.roleEmployee");

  const handleOrgSwitch = async (organizationId: string) => {
    await fetch(withBasePath("/api/org/switch"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId }),
    });
    router.refresh();
  };

  const activeHref = navGroups
    .flatMap((group) => group.items)
    .filter((item) => item.roles.includes(user.role))
    .filter((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const renderNavItems = (onNavigate?: () => void) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {navGroups.map((group) => {
        const visibleItems = group.items.filter((item) =>
          item.roles.includes(user.role)
        );
        if (visibleItems.length === 0) return null;

        return (
          <div key={group.groupKey}>
            <p className="mb-1.5 px-2.5 text-[11px] font-bold uppercase tracking-wider text-blue-300/80">
              {t(group.groupKey)}
            </p>
            <div className="space-y-0.5">
              {visibleItems.map((item) => {
                const Icon = iconMap[item.icon];
                const active = item.href === activeHref;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 lg:py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#1E3A8A] text-white border-l-3 border-[#D97706] shadow-sm"
                        : "text-blue-100/85 hover:bg-blue-900/60 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-[#F59E0B]" : "text-blue-300"
                      }`}
                    />
                    <span className="truncate">{t(item.key)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = () => (
    <div className="border-t border-blue-900/80 p-3 bg-[#101c42] space-y-2">
      {canInstall && (
        <Button
          variant="accent"
          size="sm"
          className="w-full justify-center"
          onClick={promptInstall}
        >
          <Download className="h-3.5 w-3.5" />
          ຕິດຕັ້ງແອັບ HRMS (PWA)
        </Button>
      )}
      <div className="px-1">
        <p className="truncate text-xs font-semibold text-white">
          {user.name ?? user.email}
        </p>
        <Badge
          variant={
            user.role === "ADMIN"
              ? "accent"
              : user.role === "MANAGER"
                ? "info"
                : "default"
          }
          className="mt-1"
        >
          {roleLabel}
        </Badge>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="w-full justify-center border-blue-800 bg-blue-950/60 text-blue-100 hover:bg-blue-900 hover:text-white"
        onClick={async () => {
          await signOut({ redirect: false });
          window.location.assign(withBasePath("/login"));
        }}
      >
        <LogOut className="h-3.5 w-3.5" />
        {t("auth.signOut")}
      </Button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Dark Royal Navy Sidebar */}
      <aside className="no-print hidden lg:flex sticky top-0 h-screen w-68 shrink-0 flex-col bg-[#172554] text-blue-100 shadow-lg">
        <div className="flex h-16 items-center border-b border-blue-900/80 px-4">
          <Link href="/" className="w-full">
            <BrandLogo dark orgName={activeOrg?.nameEn ?? "Multi-Org HR"} />
          </Link>
        </div>
        {renderNavItems()}
        {renderSidebarFooter()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[82vw] max-w-xs flex-col bg-[#172554] text-blue-100 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-blue-900/80 px-4">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="min-w-0 flex-1"
              >
                <BrandLogo dark orgName={activeOrg?.nameEn ?? "Multi-Org HR"} />
              </Link>
              <button
                type="button"
                aria-label="Close Menu"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-blue-200 hover:bg-blue-900 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Org Switcher inside Drawer */}
            {organizations.length > 0 && (
              <div className="border-b border-blue-900/70 px-3 py-2.5 bg-[#101c42]/50">
                <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-blue-200">
                  <Building2 className="h-3.5 w-3.5 text-amber-400" />
                  ອົງກອນ / ສາຂາ
                </label>
                <select
                  aria-label="Mobile Organization Switcher"
                  value={activeOrg?.id ?? ""}
                  onChange={(e) => handleOrgSwitch(e.target.value)}
                  className="h-9 w-full rounded-lg border border-blue-800 bg-blue-950/80 px-2.5 text-xs font-medium text-white focus:border-amber-400 focus:outline-none"
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.code} — {org.nameLo}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {renderNavItems(() => setDrawerOpen(false))}
            {renderSidebarFooter()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-4 border-b border-slate-200 bg-white/95 px-3 sm:px-6 backdrop-blur">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              aria-label="Open Navigation Menu"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#1E3A8A] hover:bg-blue-50 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Compact Brand Icon on Mobile */}
            <Link href="/" className="lg:hidden shrink-0">
              <img
                src={withBasePath("/icons/icon-192x192.png")}
                alt="HRMS"
                className="h-8 w-8 rounded-lg shadow-sm"
              />
            </Link>

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xs sm:text-sm font-bold text-[#1E3A8A]">
                {activeOrg?.nameLo ?? t("app.name")}
              </h2>
              <p className="hidden sm:block truncate text-xs text-slate-500">
                {activeOrg?.addressLo ?? t("app.subtitle")}
                {activeOrg?.phone ? ` · ${activeOrg.phone}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* PWA Install Button (Desktop/Tablet) */}
            {canInstall && (
              <Button
                size="sm"
                variant="accent"
                className="hidden sm:inline-flex"
                onClick={promptInstall}
              >
                <Download className="h-3.5 w-3.5" />
                ຕິດຕັ້ງແອັບ
              </Button>
            )}

            {/* Multi-Organization Switcher (Desktop/Tablet) */}
            {organizations.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#1E3A8A]" />
                <select
                  aria-label="Organization Switcher"
                  value={activeOrg?.id ?? ""}
                  onChange={(e) => handleOrgSwitch(e.target.value)}
                  className="h-8 max-w-[200px] lg:max-w-[220px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 focus:border-[#1E3A8A] focus:outline-none"
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.code} — {org.nameLo}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Mobile compact language select */}
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="sm:hidden h-8 rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-xs font-semibold text-[#1E3A8A] focus:outline-none"
            >
              {siteConfig.locales.map((loc) => (
                <option key={loc} value={loc}>
                  {localeLabels[loc]}
                </option>
              ))}
            </select>

            {/* 4-Language Switcher (sm+) */}
            <div className="hidden sm:flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-slate-400" />
              <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                {siteConfig.locales.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocale(loc)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      locale === loc
                        ? "bg-[#1E3A8A] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {localeLabels[loc]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 pb-24 lg:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="no-print fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur shadow-[0_-4px_12px_rgba(15,23,42,0.06)] lg:hidden pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 items-center h-16 px-1">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
              pathname === "/" ? "text-[#1E3A8A]" : "text-slate-500"
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span>ໜ້າຫຼັກ</span>
          </Link>

          <Link
            href="/attendance-logs"
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
              pathname.startsWith("/attendance-logs")
                ? "text-[#1E3A8A]"
                : "text-slate-500"
            }`}
          >
            <ClipboardCheck className="h-5 w-5" />
            <span>ປະຫວັດ</span>
          </Link>

          <Link
            href="/attendance-scan"
            className="flex flex-col items-center justify-center -mt-4"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg ring-4 ring-white transition-transform active:scale-95 ${
                pathname.startsWith("/attendance-scan")
                  ? "bg-[#D97706] text-white"
                  : "bg-[#1E3A8A] text-amber-300"
              }`}
            >
              <ScanLine className="h-6 w-6" />
            </div>
            <span
              className={`mt-0.5 text-[10px] font-bold ${
                pathname.startsWith("/attendance-scan")
                  ? "text-[#D97706]"
                  : "text-[#1E3A8A]"
              }`}
            >
              ສະແກນ
            </span>
          </Link>

          <Link
            href="/leave-requests"
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
              pathname.startsWith("/leave-requests")
                ? "text-[#1E3A8A]"
                : "text-slate-500"
            }`}
          >
            <CalendarOff className="h-5 w-5" />
            <span>ລາພັກ</span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold text-slate-500 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
            <span>ເມນູ</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
