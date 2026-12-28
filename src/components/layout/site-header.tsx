"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBasket,
  Store,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { cartUpdateEvent, readCart } from "@/lib/cart";
import { dashboardPath, getRole } from "@/lib/auth-utils";
import { useProfileAvatar } from "@/lib/use-profile-avatar";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Products" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const pathname = usePathname();
  const router = useRouter();
  const profileImage = useProfileAvatar(session?.user);

  useEffect(() => {
    if (!accountOpen) return;

    function dismissAccountMenu(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest("[data-account-menu]")) {
        setAccountOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setAccountOpen(false);
    }

    window.addEventListener("pointerdown", dismissAccountMenu);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("pointerdown", dismissAccountMenu);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountOpen]);

  useEffect(() => {
    function updateCartCount() {
      try {
        setCartCount(readCart().reduce((count, item) => count + item.quantity, 0));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "The cart could not be read.");
      }
    }
    updateCartCount();
    window.addEventListener(cartUpdateEvent, updateCartCount);
    window.addEventListener("storage", updateCartCount);
    return () => {
      window.removeEventListener(cartUpdateEvent, updateCartCount);
      window.removeEventListener("storage", updateCartCount);
    };
  }, []);

  async function signOut() {
    const result = await authClient.signOut();
    if (result.error) {
      toast.error(result.error.message || "Could not sign out. Please try again.");
      return;
    }

    toast.success("You’re signed out.");
    setAccountOpen(false);
    setMenuOpen(false);
    router.push("/");
  }

  function renderAuthActions(mobile = false) {
    if (isPending) {
      return <div aria-label="Loading account" className="h-10 w-32 animate-pulse rounded-full bg-muted" />;
    }

    if (session?.user) {
      const role = getRole(session.user);
      return (
        <div className={mobile ? "grid gap-2" : "flex items-center gap-1 lg:gap-2"}>
          <div className="relative" data-account-menu>
            <button
              type="button"
              aria-label="Open account menu"
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              aria-controls="account-menu"
              onClick={() => setAccountOpen((open) => !open)}
              className="flex h-10 items-center gap-2 rounded-full border border-border bg-card px-1.5 pr-3 text-xs font-semibold transition-colors hover:bg-muted"
            >
              {profileImage ? (
                <Image
                  src={profileImage}
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="size-8 rounded-full object-cover"
                />
              ) : (
                <span className="grid size-8 place-items-center rounded-full bg-accent text-xs font-bold uppercase text-accent-foreground">
                  {session.user.name.charAt(0)}
                </span>
              )}
              <span className="hidden max-w-24 truncate lg:inline">{session.user.name}</span>
            </button>
            {accountOpen && (
              <div id="account-menu" role="menu" className="absolute right-0 top-12 z-50 grid min-w-48 gap-1 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
                <Link
                  href={dashboardPath(role)}
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    setMenuOpen(false);
                  }}
                  className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-muted"
                >
                  <LayoutDashboard className="size-4" /> Dashboard
                </Link>
                <Link
                  href={`${dashboardPath(role)}/profile`}
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    setMenuOpen(false);
                  }}
                  className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-muted"
                >
                  <UserRound className="size-4" /> Profile
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={signOut}
                  className="flex h-10 items-center gap-2 rounded-lg px-3 text-left text-sm font-medium hover:bg-muted"
                >
                  <LogOut className="size-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className={mobile ? "grid gap-2" : "flex items-center gap-1 lg:gap-2"}>
        <Link
          href="/login"
          onClick={() => setMenuOpen(false)}
          className="inline-flex h-10 items-center justify-center rounded-full px-2 text-xs font-semibold transition-colors hover:bg-muted lg:px-4 lg:text-sm"
        >
          Log in
        </Link>
        <Link
          href="/register"
          onClick={() => setMenuOpen(false)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 lg:gap-2 lg:px-5 lg:text-sm"
        >
          Register
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur">
      <div className="page-shell flex h-[4.5rem] items-center justify-between gap-2 md:gap-3 lg:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="PixelMart home">
          <span className="grid size-9 place-items-center rounded-xl bg-strong-surface text-sm font-black text-strong-surface-foreground">
            P.
          </span>
          <span className="text-lg font-bold tracking-tight">PixelMart</span>
        </Link>

        <nav className="hidden items-center gap-0 md:flex lg:gap-1" aria-label="Main navigation">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 whitespace-nowrap rounded-full px-1 py-2 text-xs font-medium transition-colors md:px-1.5 lg:px-4 lg:text-sm ${
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1 md:flex lg:gap-2">
          <ThemeToggle />
          <Link href="/cart" aria-label="Cart" className="inline-flex h-10 items-center gap-2 rounded-full px-2 text-sm font-semibold transition-colors hover:bg-muted lg:px-3">
            <ShoppingBasket className="size-4" />
            <span className="hidden lg:inline">Cart</span>
            {cartCount > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">{cartCount}</span>}
          </Link>
          {renderAuthActions()}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="grid size-10 place-items-center rounded-full border border-border md:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-background px-4 pb-5 pt-3 md:hidden">
          <nav className="mx-auto grid max-w-6xl gap-1" aria-label="Mobile navigation">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium hover:bg-muted"
              >
                {link.href === "/become-a-seller" && <Store className="size-4" />}
                {link.label}
              </Link>
            ))}
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium hover:bg-muted"
            >
              <ShoppingBasket className="size-4" /> Cart
              {cartCount > 0 && <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">{cartCount}</span>}
            </Link>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-border pt-3">
              <ThemeToggle />
              {renderAuthActions(true)}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
