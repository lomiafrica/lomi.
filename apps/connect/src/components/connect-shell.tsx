"use client";

import { isBoolean } from "@lomi./shared";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import "@/app/portal.css";

export type ConnectNavItem = {
  href: string;
  label: string;
  active?: boolean;
};

function pathOnly(href: string) {
  const path = href.split("?")[0];
  return path || href;
}

function isActive(href: string, pathname: string) {
  const path = pathOnly(href);
  if (path === "/account") return pathname === "/account";
  return pathname === path || pathname.startsWith(`${path}/`);
}

function itemActive(item: ConnectNavItem, pathname: string) {
  if (isBoolean(item.active)) return item.active;
  return isActive(item.href, pathname);
}

export function ConnectShell({
  name,
  orgName,
  items,
  children,
}: {
  name: string;
  orgName: string;
  items: ConnectNavItem[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="portal-container flex min-h-dvh flex-col lg:flex-row">
      <div
        data-portal-pane="brand"
        className="relative flex w-full flex-col p-4 pt-[calc(3.5rem+env(safe-area-inset-top))] lg:h-auto lg:w-1/2 lg:p-8"
      >
        <header className="fixed top-0 right-0 left-0 z-50 bg-[var(--portal-brand-pane-bg)] pt-[env(safe-area-inset-top)] lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link href="/" className="portal-mobile-header-action">
              lomi.
            </Link>
            <button
              type="button"
              className="portal-mobile-header-action"
              aria-expanded={menuOpen}
              aria-controls="connect-mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              Menu
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ease-out ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </header>

        <div className="portal-pane-inner lg:hidden">
          {orgName ? <p className="text-sm text-zinc-400">{orgName}</p> : null}
          <h1 className="mt-1 text-xl text-zinc-200">Hello, {name}</h1>
        </div>

        <div className="portal-pane-inner hidden lg:flex lg:min-h-[calc(100dvh-4rem)] lg:flex-col">
          <div className="flex min-h-0 flex-1 flex-col">
            {orgName ? <p className="text-sm text-zinc-400">{orgName}</p> : null}
            <h1 className="mt-1 text-xl text-zinc-200">Hello, {name}</h1>
            <nav className="mt-10 flex flex-col gap-2" aria-label="Menu">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="portal-nav-link"
                  data-active={itemActive(item, pathname) ? "true" : "false"}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto pt-10">
              <Link href="/" className="portal-nav-link">
                Sign out
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div
        className="portal-mobile-nav-backdrop lg:hidden"
        data-open={menuOpen ? "true" : "false"}
        onMouseDown={() => setMenuOpen(false)}
      />
      <nav
        id="connect-mobile-nav"
        className="portal-mobile-nav lg:hidden"
        data-open={menuOpen ? "true" : "false"}
        aria-label="Menu"
      >
        <div className="flex flex-col gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="portal-nav-link"
              data-active={itemActive(item, pathname) ? "true" : "false"}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/" className="portal-nav-link mt-2" onClick={() => setMenuOpen(false)}>
            Sign out
          </Link>
        </div>
      </nav>

      <div
        data-portal-pane="content"
        className="w-full bg-white p-4 text-gray-900 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-1/2 lg:flex-col lg:p-8"
      >
        <div className="portal-pane-inner flex min-h-full flex-col px-4 lg:px-0">
          <div className="flex-1 space-y-6 pb-10">{children}</div>
          <footer className="mt-auto pb-[max(0.25rem,env(safe-area-inset-bottom))] text-xs text-gray-400">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <a
                  href="https://lomi.africa/terms?from=connect"
                  className="transition-colors duration-200 hover:text-gray-600"
                >
                  Terms
                </a>
                <span className="text-gray-300">|</span>
                <a
                  href="https://lomi.africa/privacy?from=connect"
                  className="transition-colors duration-200 hover:text-gray-600"
                >
                  Privacy
                </a>
              </div>
              <a
                href="https://lomi.africa"
                className="transition-colors duration-200 hover:text-gray-600"
              >
                Powered by lomi.
              </a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export const ACCOUNT_NAV: ConnectNavItem[] = [
  { href: "/account", label: "Overview" },
  { href: "/account/payments", label: "Payments" },
  { href: "/account/payouts", label: "Payouts" },
  { href: "/enroll/preview", label: "Onboarding" },
];
