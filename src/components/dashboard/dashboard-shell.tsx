"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import Image from "next/image";
import { LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getRole, dashboardPath } from "@/lib/auth-utils";
import { dashboardItems } from "@/lib/dashboard-navigation";
import { useProfileAvatar } from "@/lib/use-profile-avatar";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export function DashboardShell({ children }: { children: ReactNode }) {
  const { data: session } = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const profileImage = useProfileAvatar(session?.user);

  if (!session?.user) return null;

  const role = getRole(session.user);
  const items = dashboardItems(role);
  const activeItem = items.find((item) => {
    const href = item.section
      ? `${dashboardPath(role)}/${item.section}`
      : dashboardPath(role);
    return pathname === href;
  });

  async function signOut() {
    const result = await authClient.signOut();
    if (result.error) {
      toast.error(result.error.message || "Could not sign out. Please try again.");
      return;
    }

    toast.success("You’re signed out.");
    router.push("/");
  }

  function renderNavigation(mobile = false) {
    return (
      <nav className="grid gap-1" aria-label={`${role} dashboard`}>
        {items.map((item) => {
          const Icon = item.icon;
          const href = item.section
            ? `${dashboardPath(role)}/${item.section}`
            : dashboardPath(role);
          const active = activeItem === item;
          const inactiveClass = mobile
            ? "text-muted-foreground hover:bg-muted hover:text-foreground"
            : "text-strong-surface-foreground/75 hover:bg-strong-surface-foreground/10 hover:text-strong-surface-foreground";

          return (
            <Link
              key={item.label}
              href={href}
              onClick={() => mobile && setMobileOpen(false)}
              className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : inactiveClass
              }`}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 flex-col bg-strong-surface px-4 py-5 text-strong-surface-foreground md:flex">
          <Link href="/" className="flex items-center gap-2.5 px-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-sm font-black text-primary-foreground">
              P.
            </span>
            <span className="text-lg font-bold tracking-tight">PixelMart</span>
          </Link>
          <div className="mt-9 px-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-strong-surface-foreground/55">
              {role} workspace
            </p>
          </div>
          <div className="mt-3 flex-1">{renderNavigation()}</div>
          <button
            type="button"
            onClick={signOut}
            className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-strong-surface-foreground/75 transition-colors hover:bg-strong-surface-foreground/10 hover:text-strong-surface-foreground"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((open) => !open)}
                className="grid size-10 place-items-center rounded-xl border border-border md:hidden"
              >
                {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
              <div>
                <p className="text-sm font-semibold">{activeItem?.label ?? "Dashboard"}</p>
                <p className="hidden text-xs capitalize text-muted-foreground sm:block">
                  {role} workspace
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href={`${dashboardPath(role)}/profile`}
                className="flex items-center gap-3 rounded-full border border-border bg-card py-1 pl-1 pr-3 transition-colors hover:bg-muted"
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
                <span className="hidden max-w-36 truncate text-xs font-semibold sm:block">
                  {session.user.name}
                </span>
              </Link>
            </div>
          </header>

          {mobileOpen && (
            <div className="fixed inset-x-0 top-16 z-20 border-b border-border bg-background p-4 shadow-lg md:hidden">
              <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.17em] text-muted-foreground">
                {role} workspace
              </div>
              {renderNavigation(true)}
              <button
                type="button"
                onClick={signOut}
                className="mt-3 flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                <LogOut className="size-4" />
                Sign out
              </button>
            </div>
          )}

          <main className="dashboard-main px-4 py-7 sm:px-6 sm:py-9 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
