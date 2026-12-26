"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CircleHelp,
  Compass,
  Plus,
  UserRound,
} from "lucide-react";
import { AuthLoading } from "@/components/auth/auth-loading";
import { authClient } from "@/lib/auth-client";
import { dashboardItem, dashboardItems } from "@/lib/dashboard-navigation";
import { dashboardPath, getRole, type Role } from "@/lib/auth-utils";

const summaries: Record<
  Role,
  { heading: string; description: string; actions: string[] }
> = {
  buyer: {
    heading: "Your next good find is out there.",
    description:
      "Keep your purchases and reviews in one place. Your marketplace activity will appear here as you explore.",
    actions: ["Browse digital goods", "Update your profile"],
  },
  seller: {
    heading: "Make something worth sharing.",
    description:
      "Manage your products and follow your sales from one workspace. Your seller activity will appear here.",
    actions: ["Add a product", "View your products"],
  },
  admin: {
    heading: "A clearer view of the marketplace.",
    description:
      "Review platform activity and keep the PixelMart community moving. Live platform data will appear here.",
    actions: ["Review seller applications", "Manage users"],
  },
};

function actionHref(role: Role, action: string) {
  const paths: Record<Role, Record<string, string>> = {
    buyer: {
      "Browse digital goods": "/explore",
      "Update your profile": "/profile",
    },
    seller: {
      "Add a product": `${dashboardPath(role)}/add-product`,
      "View your products": `${dashboardPath(role)}/products`,
    },
    admin: {
      "Review seller applications": `${dashboardPath(role)}/sellers`,
      "Manage users": `${dashboardPath(role)}/users`,
    },
  };
  return paths[role][action] ?? dashboardPath(role);
}

export function DashboardView({
  role,
  section,
}: {
  role: Role;
  section?: string;
}) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user || getRole(session.user) !== role) {
      router.replace("/unauthorized");
    }
  }, [isPending, role, router, session]);

  if (isPending || !session?.user || getRole(session.user) !== role) {
    return <AuthLoading />;
  }

  const item = section ? dashboardItem(role, section) : undefined;
  if (section && !item) {
    return <AuthLoading />;
  }

  if (item) {
    return (
      <section className="mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
          {role} workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{item.label}</h1>
        <div className="mt-7 rounded-2xl border border-border bg-background p-7 sm:p-10">
          <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
            <CircleHelp className="size-5" />
          </span>
          <h2 className="mt-5 text-xl font-semibold">
            Your {item.label.toLowerCase()} will show up here.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            This workspace is connected to your account. Marketplace data will
            appear here when the corresponding feature is available.
          </p>
          <Link
            href="/profile"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:text-primary"
          >
            Review your profile <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </section>
    );
  }

  const summary = summaries[role];
  const actions = dashboardItems(role).filter((entry) => entry.section !== null).slice(0, 3);

  return (
    <section className="mx-auto max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
        {role} workspace
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        Good to see you, {session.user.name.split(" ")[0]}.
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        {summary.description}
      </p>

      <div className="mt-8 rounded-[1.7rem] border border-border bg-background p-7 sm:p-10">
        <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
          {role === "seller" ? (
            <Plus className="size-5" />
          ) : role === "buyer" ? (
            <Compass className="size-5" />
          ) : (
            <UserRound className="size-5" />
          )}
        </span>
        <h2 className="mt-5 max-w-xl text-2xl font-semibold tracking-tight">
          {summary.heading}
        </h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {summary.actions.map((action) => (
            <Link
              key={action}
              href={actionHref(role, action)}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:bg-foreground/90"
            >
              {action}
              <ArrowUpRight className="size-4" />
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Your workspace</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((entry) => {
            const Icon = entry.icon;
            const href = entry.section
              ? `${dashboardPath(role)}/${entry.section}`
              : dashboardPath(role);
            return (
              <Link
                key={entry.label}
                href={href}
                className="flex min-h-28 items-center gap-4 rounded-2xl border border-border bg-background p-5 transition-transform hover:-translate-y-0.5"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-muted">
                  <Icon className="size-4" />
                </span>
                <span className="flex-1 text-sm font-semibold">{entry.label}</span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
