"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, RefreshCw, Star } from "lucide-react";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AuthLoading } from "@/components/auth/auth-loading";
import { ProfileForm } from "@/components/profile/profile-form";
import { SellerProductForm } from "@/components/products/seller-product-form";
import { Button } from "@/components/ui/button";
import { apiJson, displayDate, money, queryString, readPagination, readRecord, readRecords, type Pagination } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { dashboardItem } from "@/lib/dashboard-navigation";
import { dashboardPath, getRole, type Role } from "@/lib/auth-utils";
import { toast } from "sonner";

type Row = Record<string, unknown>;
type Column = { label: string; render: (row: Row) => ReactNode };

function text(value: unknown, fallback = "—"): string {
  return typeof value === "string" && value ? value : fallback;
}

function number(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function childRecord(value: unknown): Row {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Row
    : {};
}

function getListConfig(role: Role, section: string) {
  if (role === "buyer" && section === "purchases") return { path: "/dashboard/buyer/purchases", key: "orders" };
  if (role === "buyer" && section === "reviews") return { path: "/dashboard/buyer/reviews", key: "reviews" };
  if (role === "seller" && section === "products") return { path: "/products/seller/mine", key: "products" };
  if (role === "seller" && section === "sales") return { path: "/dashboard/seller/sales", key: "sales" };
  if (role === "seller" && section === "reviews") return { path: "/dashboard/seller/reviews", key: "reviews" };
  if (role === "admin" && section === "users") return { path: "/admin/users", key: "users" };
  if (role === "admin" && section === "sellers") return { path: "/admin/seller-applications", key: "applications" };
  if (role === "admin" && section === "products") return { path: "/admin/products", key: "products" };
  if (role === "admin" && section === "orders") return { path: "/admin/orders", key: "orders" };
  if (role === "admin" && section === "payments") return { path: "/admin/payments", key: "payments" };
  if (role === "admin" && section === "reviews") return { path: "/admin/reviews", key: "reviews" };
  return null;
}

function getRequestPath(
  role: Role,
  section: string | undefined,
  page: number,
  filter: string,
  search: string,
  accountStatus: string,
) {
  if (!section) return `/dashboard/${role}`;
  if (role === "seller" && section === "earnings") return "/dashboard/seller/earnings";
  const config = getListConfig(role, section);
  if (!config) return "";
  const params: Record<string, string | number | undefined> = { page, limit: 20 };
  if (role === "seller" && section === "reviews" && filter) params.rating = filter;
  else if (role === "admin" && section === "users") {
    if (filter) params.role = filter;
    if (accountStatus) params.status = accountStatus;
    if (search) params.search = search;
  } else if (role === "admin" && section === "payments") {
    if (filter) params.status = filter;
    if (search) params.search = search;
  } else if (role === "admin" && section === "orders") {
    if (filter) params.status = filter;
  } else if (role === "admin" && section !== "users") {
    if (filter) params.status = filter;
  } else if (role === "seller" && section === "products" && filter) {
    params.status = filter;
  }
  return `${config.path}${queryString(params)}`;
}

function listRows(payload: unknown, role: Role, section: string): Row[] {
  const config = getListConfig(role, section);
  if (!config) return [];
  return readRecords(payload, config.key);
}

function listPagination(payload: unknown): Pagination {
  return readPagination(payload);
}

function Table({
  columns,
  rows,
}: {
  columns: Column[];
  rows: Row[];
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-background">
      <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
        <thead className="bg-muted/70 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th key={column.label} className="px-4 py-3 font-semibold">{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, index) => {
            const key = text(row._id ?? row.id ?? row.orderId ?? row.transactionId, String(index));
            return (
              <tr key={key} className="align-top">
                {columns.map((column) => (
                  <td key={column.label} className="px-4 py-4">{column.render(row)}</td>
                ))}
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-muted-foreground">
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Status({ value }: { value: unknown }) {
  const status = text(value, "unknown");
  return (
    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize">
      {status}
    </span>
  );
}

function StatCards({ stats }: { stats: Array<{ label: string; value: string }> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-border bg-background p-5">
          <p className="text-sm text-muted-foreground">{stat.label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">{stat.value}</p>
        </div>
      ))}
    </div>
  );
}

function BarChart({
  title,
  data,
  valueKey,
  valueLabel,
}: {
  title: string;
  data: Row[];
  valueKey: string;
  valueLabel: string;
}) {
  const max = Math.max(0, ...data.map((item) => number(item[valueKey])));
  return (
    <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Activity</p>
          <h2 className="mt-1 text-lg font-semibold">{title}</h2>
        </div>
        <span className="text-xs text-muted-foreground">{valueLabel}</span>
      </div>
      {data.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">No monthly activity recorded yet.</p>
      ) : (
        <div className="mt-6 flex h-44 items-end gap-2 border-b border-border pb-7 sm:gap-3">
          {data.slice(-12).map((item, index) => {
            const amount = number(item[valueKey]);
            const height = max > 0 ? Math.max(6, (amount / max) * 100) : 6;
            return (
              <div key={text(item.month, `${index}`)} className="group relative flex h-full min-w-0 flex-1 items-end">
                <div
                  title={`${text(item.month)}: ${amount}`}
                  className="w-full rounded-t-md bg-gradient-to-t from-primary to-accent transition-opacity group-hover:opacity-75"
                  style={{ height: `${height}%` }}
                />
                <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-muted-foreground">
                  {text(item.month).slice(-2)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function formatMonth(value: unknown): string {
  const month = text(value, "");
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return month;
  return new Intl.DateTimeFormat(undefined, { month: "short", year: "2-digit" }).format(
    new Date(Number(match[1]), Number(match[2]) - 1, 1),
  );
}

function axisNumber(value: unknown): string {
  return new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(number(value));
}

function AdminBarChart({
  title,
  data,
  valueKey,
  valueLabel,
  emptyMessage,
  formatValue = axisNumber,
}: {
  title: string;
  data: Row[];
  valueKey: string;
  valueLabel: string;
  emptyMessage: string;
  formatValue?: (value: number) => string;
}) {
  return (
    <section className="h-full min-h-[22rem] rounded-2xl border border-border bg-background p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Activity</p>
          <h2 className="mt-1 text-lg font-semibold">{title}</h2>
        </div>
        <span className="text-xs text-muted-foreground">{valueLabel}</span>
      </div>
      {data.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <div className="mt-5 h-64 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -16 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="month"
                tickFormatter={formatMonth}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={valueKey === "revenue"}
                tickFormatter={axisNumber}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={48}
              />
              <Tooltip
                labelFormatter={formatMonth}
                formatter={(value) => [formatValue(number(value)), valueLabel]}
                contentStyle={{
                  border: "1px solid var(--border)",
                  borderRadius: "0.75rem",
                  backgroundColor: "var(--popover)",
                  color: "var(--popover-foreground)",
                }}
                labelStyle={{ color: "var(--popover-foreground)", fontWeight: 600 }}
                itemStyle={{ color: "var(--primary)" }}
                cursor={{ fill: "var(--muted)", opacity: 0.45 }}
              />
              <Bar dataKey={valueKey} name={valueLabel} fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

const categoryColors = ["#a81e61", "#5268a7", "#39846d", "#b96e35", "#80549e", "#c44f55"];

function CategoryDistributionChart({ data }: { data: Row[] }) {
  const categories = data.map((item) => ({
    category: text(item.category, "Uncategorized"),
    products: Math.max(0, number(item.products)),
  }));
  const totalProducts = categories.reduce((total, item) => total + item.products, 0);

  return (
    <section className="h-full min-h-[22rem] rounded-2xl border border-border bg-background p-5 sm:p-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Catalog</p>
        <h2 className="mt-1 text-lg font-semibold">Product category distribution</h2>
      </div>
      {categories.length === 0 || totalProducts === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">No product categories to display yet.</p>
      ) : (
        <div className="mt-4 grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="h-56 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="products"
                  nameKey="category"
                  innerRadius="57%"
                  outerRadius="82%"
                  paddingAngle={2}
                  stroke="var(--background)"
                  strokeWidth={2}
                >
                  {categories.map((category, index) => (
                    <Cell key={category.category} fill={categoryColors[index % categoryColors.length]} />
                  ))}
                  <Label
                    value={totalProducts}
                    position="center"
                    fill="var(--foreground)"
                    fontSize={20}
                    fontWeight={700}
                  />
                </Pie>
                <Tooltip
                  formatter={(value) => [`${number(value)} products`, "Products"]}
                  contentStyle={{
                    border: "1px solid var(--border)",
                    borderRadius: "0.75rem",
                    backgroundColor: "var(--popover)",
                    color: "var(--popover-foreground)",
                  }}
                  labelStyle={{ color: "var(--popover-foreground)", fontWeight: 600 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="grid max-h-56 content-center gap-2 overflow-y-auto">
            {categories.map((category, index) => {
              const percentage = (category.products / totalProducts) * 100;
              const formattedPercentage =
                percentage > 0 && percentage < 0.1 ? "<0.1%" : `${percentage.toFixed(1)}%`;
              return (
                <li key={category.category} className="flex min-w-0 items-center gap-2 text-sm">
                  <span
                    aria-hidden="true"
                    className="size-3 shrink-0 rounded-full"
                    style={{ backgroundColor: categoryColors[index % categoryColors.length] }}
                  />
                  <span className="min-w-0 flex-1 truncate">{category.category}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {category.products} ({formattedPercentage})
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

function PaginationControls({
  pagination,
  onChange,
}: {
  pagination: Pagination;
  onChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>
        {pagination.total === 0
          ? "No results"
          : `Showing ${(pagination.page - 1) * pagination.limit + 1}–${Math.min(pagination.page * pagination.limit, pagination.total)} of ${pagination.total}`}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={pagination.page <= 1}
          onClick={() => onChange(pagination.page - 1)}
        >
          Previous
        </Button>
        <span className="min-w-20 text-center">Page {pagination.page} / {Math.max(1, pagination.totalPages)}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onChange(pagination.page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function Overview({ role, payload }: { role: Role; payload: unknown }) {
  const root = readRecord(payload);
  const stats = readRecord(root.stats, "Dashboard statistics");
  if (role === "buyer") {
    const orders = Array.isArray(root.recentOrders) ? root.recentOrders.filter((item): item is Row => typeof item === "object" && item !== null) : [];
    const downloads = Array.isArray(root.recentDownloads) ? root.recentDownloads.filter((item): item is Row => typeof item === "object" && item !== null) : [];
    return (
      <div className="grid gap-6">
        <StatCards stats={[
          { label: "Purchases", value: String(number(stats.totalPurchases)) },
          { label: "Total spent", value: money(stats.totalSpent) },
          { label: "Digital products", value: String(number(stats.downloadableProducts)) },
          { label: "Reviews written", value: String(number(stats.totalReviews)) },
        ]} />
        <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Recent purchases</h2>
          <div className="mt-4"><Table columns={[
            { label: "Date", render: (row) => displayDate(row.createdAt) },
            { label: "Order ID", render: (row) => text(row._id) },
            { label: "Transaction", render: (row) => <span className="break-all font-mono text-xs">{text(row.transactionId)}</span> },
            { label: "Status", render: (row) => <Status value={row.status} /> },
            { label: "Amount", render: (row) => money(row.amount) },
          ]} rows={orders} /></div>
        </section>
        <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Recently accessed downloads</h2>
          <div className="mt-4"><Table columns={[
            { label: "Downloaded", render: (row) => displayDate(row.downloadedAt) },
            { label: "Product", render: (row) => text(row.productName) },
            { label: "Access", render: (row) => <a href={`/api/products/${encodeURIComponent(text(row.productId, ""))}/download`} className="font-semibold text-primary hover:underline">Download again</a> },
          ]} rows={downloads} /></div>
        </section>
      </div>
    );
  }
  if (role === "seller") {
    const products = childRecord(stats.products);
    const monthly = Array.isArray(root.monthly) ? root.monthly.filter((item): item is Row => typeof item === "object" && item !== null) : [];
    const bestSelling = Array.isArray(root.bestSellingProducts) ? root.bestSellingProducts.filter((item): item is Row => typeof item === "object" && item !== null) : [];
    return (
      <div className="grid gap-6">
        <StatCards stats={[
          { label: "Products", value: String(number(products.total)) },
          { label: "Sales", value: String(number(stats.totalSales)) },
          { label: "Gross sales", value: money(stats.grossSales) },
          { label: "Your earnings (90%)", value: money(stats.earnings) },
        ]} />
        <div className="grid gap-6 lg:grid-cols-2">
          <BarChart title="Monthly earnings" data={monthly} valueKey="earnings" valueLabel="Net after 10% commission" />
          <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Best-selling products</h2>
            <div className="mt-4"><Table columns={[
              { label: "Product", render: (row) => text(row.name) },
              { label: "Sales", render: (row) => String(number(row.totalSales)) },
              { label: "Rating", render: (row) => `${number(row.ratingAverage).toFixed(1)} (${number(row.ratingCount)})` },
            ]} rows={bestSelling} /></div>
          </section>
        </div>
        <p className="text-xs text-muted-foreground">
          Product status counts: {["approved", "pending", "rejected", "archived"].map((status) => `${status} ${number(products[status])}`).join(" · ")}
        </p>
      </div>
    );
  }
  const monthlySales = Array.isArray(root.monthlySales) ? root.monthlySales.filter((item): item is Row => typeof item === "object" && item !== null) : [];
  const registrations = Array.isArray(root.registrations) ? root.registrations.filter((item): item is Row => typeof item === "object" && item !== null) : [];
  const categoryDistribution = Array.isArray(root.categoryDistribution) ? root.categoryDistribution.filter((item): item is Row => typeof item === "object" && item !== null) : [];
  return (
    <div className="grid gap-6">
      <StatCards stats={[
        { label: "Users", value: String(number(stats.totalUsers)) },
        { label: "Sellers", value: String(number(stats.totalSellers)) },
        { label: "Products", value: String(number(stats.totalProducts)) },
        { label: "Verified gross revenue", value: money(stats.verifiedGrossRevenue) },
      ]} />
      <div className="grid gap-6 md:grid-cols-2">
        <AdminBarChart
          title="Monthly order revenue"
          data={monthlySales}
          valueKey="revenue"
          valueLabel="BDT"
          emptyMessage="No paid-order revenue recorded yet."
          formatValue={money}
        />
        <AdminBarChart
          title="User registrations"
          data={registrations}
          valueKey="users"
          valueLabel="New users"
          emptyMessage="No user registrations recorded yet."
        />
        <AdminBarChart
          title="Monthly sales"
          data={monthlySales}
          valueKey="orders"
          valueLabel="Paid orders"
          emptyMessage="No monthly paid orders recorded yet."
        />
        <CategoryDistributionChart data={categoryDistribution} />
      </div>
      <p className="text-xs text-muted-foreground">
        Pending product approvals: {number(stats.pendingApprovals)} · Total orders: {number(stats.totalOrders)} · Buyers: {number(stats.totalBuyers)}
      </p>
    </div>
  );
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
  const [payload, setPayload] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [completedRequest, setCompletedRequest] = useState("");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [accountStatus, setAccountStatus] = useState("");
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [editingReview, setEditingReview] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  useEffect(() => {
    if (isPending) return;
    if (!session?.user || getRole(session.user) !== role) {
      router.replace("/unauthorized");
    }
  }, [isPending, role, router, session]);

  const endpoint = useMemo(
    () => getRequestPath(role, section, page, filter, appliedSearch, accountStatus),
    [accountStatus, appliedSearch, filter, page, role, section],
  );
  const requestKey = `${endpoint}:${reloadKey}`;
  const loading = completedRequest !== requestKey;

  useEffect(() => {
    if (isPending || !session?.user || getRole(session.user) !== role || section === "profile" || section === "products/add") {
      return;
    }
    const controller = new AbortController();
    void apiJson(endpoint, { cache: "no-store", signal: controller.signal })
      .then((value) => {
        setPayload(value);
        setError(null);
        setCompletedRequest(requestKey);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Dashboard data could not be loaded.");
          setCompletedRequest(requestKey);
        }
      });
    return () => controller.abort();
  }, [endpoint, isPending, requestKey, role, section, session]);

  const perform = useCallback(async (path: string, init?: RequestInit) => {
    try {
      await apiJson(path, init);
      toast.success("Changes saved.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "The action could not be completed.");
    }
  }, []);

  if (isPending || !session?.user || getRole(session.user) !== role) return <AuthLoading />;

  const item = section ? dashboardItem(role, section) : undefined;
  if (section && !item) return null;
  const title = item?.label ?? "Overview";

  if (section === "profile") return <ProfileForm />;
  if (section === "products/add") return <SellerProductForm />;

  return (
    <section className="mx-auto max-w-7xl">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">{role} workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {section ? title : `Good to see you, ${session.user.name.split(" ")[0]}.`}
          </h1>
          {!section && (
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              Your marketplace activity and account tools, connected to live PixelMart data.
            </p>
          )}
        </div>
        <Button variant="outline" onClick={() => setReloadKey((value) => value + 1)} disabled={loading}>
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {loading && !payload ? (
        <div className="grid min-h-56 place-items-center rounded-2xl border border-border bg-background text-sm text-muted-foreground">
          Loading your {title.toLowerCase()}…
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-destructive/25 bg-background p-6">
          <p className="font-semibold">We couldn’t load this page.</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button className="mt-4" variant="outline" onClick={() => setReloadKey((value) => value + 1)}>Try again</Button>
        </div>
      ) : !payload ? (
        <div className="rounded-2xl border border-border bg-background p-6 text-sm text-muted-foreground">
          No dashboard response was returned.
        </div>
      ) : !section ? (
        <Overview role={role} payload={payload} />
      ) : role === "seller" && section === "earnings" ? (
        <Earnings payload={payload} />
      ) : (
        <DashboardSection
          role={role}
          section={section}
          payload={payload}
          filter={filter}
          accountStatus={accountStatus}
          setAccountStatus={setAccountStatus}
          search={search}
          setSearch={setSearch}
          setAppliedSearch={setAppliedSearch}
          setPage={setPage}
          setFilter={setFilter}
          perform={perform}
          editingReview={editingReview}
          setEditingReview={setEditingReview}
          editRating={editRating}
          setEditRating={setEditRating}
          editComment={editComment}
          setEditComment={setEditComment}
          saveReview={async (id) => {
            await perform(`/reviews/${id}`, {
              method: "PATCH",
              body: JSON.stringify({ rating: editRating, comment: editComment }),
            });
            setEditingReview(null);
          }}
        />
      )}
    </section>
  );
}

function Earnings({ payload }: { payload: unknown }) {
  const root = readRecord(payload);
  const totals = readRecord(root.totals, "Earnings");
  const monthly = readRecords(root, "monthly", "Earnings");
  return (
    <div className="grid gap-6">
      <StatCards stats={[
        { label: "Gross sales", value: money(totals.gross) },
        { label: "Marketplace commission (10%)", value: money(totals.commission) },
        { label: "Your earnings (90%)", value: money(totals.net) },
      ]} />
      <BarChart title="Monthly net earnings" data={monthly} valueKey="net" valueLabel="BDT after commission" />
      <div className="rounded-2xl border border-border bg-background p-5 text-sm text-muted-foreground">
        PixelMart retains 10% of each paid sale; the remaining 90% is included in your earnings.
      </div>
    </div>
  );
}

function DashboardSection({
  role,
  section,
  payload,
  filter,
  accountStatus,
  setAccountStatus,
  search,
  setSearch,
  setAppliedSearch,
  setPage,
  setFilter,
  perform,
  editingReview,
  setEditingReview,
  editRating,
  setEditRating,
  editComment,
  setEditComment,
  saveReview,
}: {
  role: Role;
  section: string;
  payload: unknown;
  filter: string;
  accountStatus: string;
  setAccountStatus: (value: string) => void;
  search: string;
  setSearch: (value: string) => void;
  setAppliedSearch: (value: string) => void;
  setPage: (value: number) => void;
  setFilter: (value: string) => void;
  perform: (path: string, init?: RequestInit) => Promise<void>;
  editingReview: string | null;
  setEditingReview: (value: string | null) => void;
  editRating: number;
  setEditRating: (value: number) => void;
  editComment: string;
  setEditComment: (value: string) => void;
  saveReview: (id: string) => Promise<void>;
}) {
  const rows = listRows(payload, role, section);
  const pagination = listPagination(payload);
  const columns: Column[] = [];

  if (role === "buyer" && section === "purchases") {
    columns.push(
      { label: "Order date", render: (row) => displayDate(row.createdAt) },
      { label: "Order ID", render: (row) => <span className="break-all font-mono text-xs">{text(row._id)}</span> },
      { label: "Transaction", render: (row) => <span className="break-all font-mono text-xs">{text(row.transactionId)}</span> },
      { label: "Items", render: (row) => Array.isArray(row.items) ? row.items.map((item) => text(childRecord(item).name)).join(", ") : "—" },
      { label: "Total", render: (row) => money(row.amount) },
      { label: "Status", render: (row) => <Status value={row.status} /> },
      { label: "Downloads", render: (row) => row.status === "paid" && Array.isArray(row.items) ? (
        <div className="grid gap-2">
          {row.items.map((item, index) => {
            const entry = childRecord(item);
            return (
              <a key={`${text(entry.productId)}-${index}`} href={`/api/products/${encodeURIComponent(text(entry.productId, ""))}/download`} className="font-semibold text-primary underline-offset-4 hover:underline">
                {text(entry.name, "Download")}
              </a>
            );
          })}
        </div>
      ) : "—" },
    );
  } else if (role === "buyer" && section === "reviews") {
    columns.push(
      { label: "Product", render: (row) => <Link className="font-semibold hover:text-primary" href={`/products/${encodeURIComponent(text(row.productId, ""))}`}>{text(row.productName)}</Link> },
      { label: "Rating", render: (row) => `${number(row.rating)} / 5` },
      { label: "Review", render: (row) => editingReview === text(row._id, "") ? (
        <div className="grid min-w-64 gap-2">
          <select value={editRating} onChange={(event) => setEditRating(Number(event.target.value))} className="h-9 rounded-lg border border-input bg-background px-2">
            {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
          </select>
          <textarea value={editComment} onChange={(event) => setEditComment(event.target.value)} maxLength={2000} rows={3} className="rounded-lg border border-input bg-background p-2" />
        </div>
      ) : text(row.comment) },
      { label: "Actions", render: (row) => {
        const id = text(row._id, "");
        return editingReview === id ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => void saveReview(id)}>Save</Button>
            <Button size="sm" variant="outline" onClick={() => setEditingReview(null)}>Cancel</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => { setEditingReview(id); setEditRating(number(row.rating) || 5); setEditComment(text(row.comment, "")); }}>Edit</Button>
            <Button size="sm" variant="destructive" onClick={() => {
              if (window.confirm("Delete this review?")) void perform(`/reviews/${id}`, { method: "DELETE" });
            }}>Delete</Button>
          </div>
        );
      } },
    );
  } else if (role === "seller" && section === "products") {
    columns.push(
      { label: "Product", render: (row) => <div className="flex min-w-52 items-center gap-3">{typeof row.thumbnail === "string" && <Image src={row.thumbnail} alt="" width={48} height={40} unoptimized className="h-10 w-12 rounded-lg object-cover" />}<div><p className="font-semibold">{text(row.name)}</p><p className="text-xs text-muted-foreground">{text(row.categoryName)}</p></div></div> },
      { label: "Price", render: (row) => money(row.discountPrice || row.price) },
      { label: "Status", render: (row) => <div><Status value={row.status} />{typeof row.rejectionReason === "string" && <p className="mt-1 max-w-48 text-xs text-destructive">{row.rejectionReason}</p>}</div> },
      { label: "Sales", render: (row) => String(number(row.totalSales)) },
      { label: "Actions", render: (row) => {
        const id = text(row._id, "");
        return (
          <div className="flex flex-wrap gap-2">
            <Link href={`/dashboard/seller/products/${encodeURIComponent(id)}/edit`} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted">Edit</Link>
            {row.status === "archived"
              ? <Button size="sm" variant="outline" onClick={() => void perform(`/products/${id}/unarchive`, { method: "POST" })}>Unarchive</Button>
              : <Button size="sm" variant="outline" onClick={() => void perform(`/products/${id}/archive`, { method: "POST" })}>Archive</Button>}
            <Button size="sm" variant="destructive" onClick={() => { if (window.confirm("Permanently delete this product? Products with orders can only be archived.")) void perform(`/products/${id}`, { method: "DELETE" }); }}>Delete</Button>
          </div>
        );
      } },
    );
  } else if (role === "seller" && section === "sales") {
    columns.push(
      { label: "Date", render: (row) => displayDate(row.purchaseDate) },
      { label: "Product", render: (row) => text(row.product) },
      { label: "Quantity", render: (row) => String(number(row.quantity)) },
      { label: "Gross", render: (row) => money(row.grossSale) },
      { label: "Commission (10%)", render: (row) => money(row.commission) },
      { label: "Earnings (90%)", render: (row) => money(row.netEarnings) },
    );
  } else if (role === "seller" && section === "reviews") {
    columns.push(
      { label: "Buyer", render: (row) => text(row.reviewerName) },
      { label: "Product", render: (row) => text(row.productName) },
      { label: "Rating", render: (row) => <span className="inline-flex items-center gap-1"><Star className="size-3.5 fill-primary text-primary" />{number(row.rating)}</span> },
      { label: "Review", render: (row) => text(row.comment) },
      { label: "Date", render: (row) => displayDate(row.createdAt) },
    );
  } else if (role === "admin" && section === "users") {
    columns.push(
      { label: "User", render: (row) => <div className="flex items-center gap-3">{typeof row.image === "string" && <Image src={row.image} alt="" width={36} height={36} unoptimized className="size-9 rounded-full object-cover" />}<div><p className="font-semibold">{text(row.name)}</p><p className="text-xs text-muted-foreground">{text(row.email)}</p></div></div> },
      { label: "Role", render: (row) => <select value={text(row.role, "buyer")} onChange={(event) => void perform(`/admin/users/${text(row._id, "")}/role`, { method: "PATCH", body: JSON.stringify({ role: event.target.value }) })} className="h-9 rounded-lg border border-input bg-background px-2 text-sm">{["buyer", "seller", "admin"].map((value) => <option key={value}>{value}</option>)}</select> },
      { label: "Status", render: (row) => <Status value={row.status} /> },
      { label: "Joined", render: (row) => displayDate(row.createdAt) },
      { label: "Action", render: (row) => {
        const id = text(row._id, "");
        return row.status === "blocked"
          ? <Button size="sm" variant="outline" onClick={() => void perform(`/admin/users/${id}/unblock`, { method: "POST" })}>Unblock</Button>
          : <Button size="sm" variant="destructive" onClick={() => { if (window.confirm(`Block ${text(row.name)}?`)) void perform(`/admin/users/${id}/block`, { method: "POST" }); }}>Block</Button>;
      } },
    );
  } else if (role === "admin" && section === "sellers") {
    columns.push(
      { label: "Applicant", render: (row) => <div><p className="font-semibold">{text(childRecord(row.user).name)}</p><p className="text-xs text-muted-foreground">{text(childRecord(row.user).email)}</p></div> },
      { label: "Store", render: (row) => <div className="max-w-64"><p className="font-semibold">{text(row.storeName)}</p><p className="mt-1 line-clamp-3 text-xs text-muted-foreground">{text(row.storeDescription)}</p></div> },
      { label: "Status", render: (row) => <div><Status value={row.status} />{typeof row.rejectionReason === "string" && <p className="mt-1 text-xs text-destructive">{row.rejectionReason}</p>}</div> },
      { label: "Applied", render: (row) => displayDate(row.createdAt) },
      { label: "Actions", render: (row) => {
        const id = text(row._id, "");
        return row.status === "pending" ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => void perform(`/admin/seller-applications/${id}`, { method: "PATCH", body: JSON.stringify({ action: "approve" }) })}>Approve</Button>
            <Button size="sm" variant="destructive" onClick={() => {
              const reason = window.prompt("Reason for rejecting this application:");
              if (reason?.trim()) void perform(`/admin/seller-applications/${id}`, { method: "PATCH", body: JSON.stringify({ action: "reject", reason: reason.trim() }) });
            }}>Reject</Button>
          </div>
        ) : "—";
      } },
    );
  } else if (role === "admin" && section === "products") {
    columns.push(
      { label: "Product", render: (row) => <div className="flex min-w-52 items-center gap-3">{typeof row.thumbnail === "string" && <Image src={row.thumbnail} alt="" width={48} height={40} unoptimized className="h-10 w-12 rounded-lg object-cover" />}<div><p className="font-semibold">{text(row.name)}</p><p className="text-xs text-muted-foreground">{text(childRecord(row.creator).name)}</p></div></div> },
      { label: "Price", render: (row) => money(row.discountPrice || row.price) },
      { label: "Status", render: (row) => <Status value={row.status} /> },
      { label: "File", render: (row) => `${text(row.fileType)} · ${number(row.fileSize) ? `${(number(row.fileSize) / 1024).toFixed(0)} KB` : "missing"}` },
      { label: "Actions", render: (row) => {
        const id = text(row._id, "");
        return (
          <div className="flex flex-wrap gap-2">
            {["pending", "rejected"].includes(text(row.status)) && <Button size="sm" onClick={() => void perform(`/admin/products/${id}/approve`, { method: "POST" })}>Approve</Button>}
            {["pending", "approved"].includes(text(row.status)) && <Button size="sm" variant="outline" onClick={() => {
              const reason = window.prompt("Reason for rejecting this product:");
              if (reason?.trim()) void perform(`/admin/products/${id}/reject`, { method: "POST", body: JSON.stringify({ reason: reason.trim() }) });
            }}>Reject</Button>}
            {row.status === "archived"
              ? <Button size="sm" variant="outline" onClick={() => void perform(`/admin/products/${id}/unarchive`, { method: "POST" })}>Unarchive</Button>
              : <Button size="sm" variant="outline" onClick={() => void perform(`/admin/products/${id}/archive`, { method: "POST" })}>Archive</Button>}
            <Button size="sm" variant="destructive" onClick={() => { if (window.confirm("Permanently delete this product? Products with purchases can only be archived.")) void perform(`/admin/products/${id}`, { method: "DELETE" }); }}>Delete</Button>
          </div>
        );
      } },
    );
  } else if (role === "admin" && section === "orders") {
    columns.push(
      { label: "Order", render: (row) => text(row._id) },
      { label: "Buyer", render: (row) => text(row.buyerEmail) },
      { label: "Products", render: (row) => Array.isArray(row.items) ? row.items.map((item) => text(childRecord(item).name)).join(", ") : "—" },
      { label: "Amount", render: (row) => money(row.amount) },
      { label: "Status", render: (row) => <Status value={row.status} /> },
      { label: "Created", render: (row) => displayDate(row.createdAt) },
    );
  } else if (role === "admin" && section === "payments") {
    columns.push(
      { label: "Transaction", render: (row) => <span className="break-all font-mono text-xs">{text(row.transactionId)}</span> },
      { label: "Buyer", render: (row) => text(row.buyerEmail) },
      { label: "Amount", render: (row) => money(row.amount) },
      { label: "Status", render: (row) => <Status value={row.status} /> },
      { label: "Gateway validation", render: (row) => text(row.validationStatus) },
      { label: "Created", render: (row) => displayDate(row.createdAt) },
    );
  } else if (role === "admin" && section === "reviews") {
    columns.push(
      { label: "Reviewer", render: (row) => text(row.reviewerName) },
      { label: "Product", render: (row) => text(row.productName) },
      { label: "Rating", render: (row) => `${number(row.rating)} / 5` },
      { label: "Review", render: (row) => text(row.comment) },
      { label: "Status", render: (row) => <Status value={row.isRemoved ? "removed" : "active"} /> },
      { label: "Action", render: (row) => row.isRemoved ? text(row.moderationReason) : <Button size="sm" variant="destructive" onClick={() => {
        const reason = window.prompt("Moderation reason for removing this review:");
        if (reason?.trim()) void perform(`/admin/reviews/${text(row._id, "")}`, { method: "DELETE", body: JSON.stringify({ reason: reason.trim() }) });
      }}>Remove</Button> },
    );
  }

  const filterValues =
    role === "seller" && section === "products" ? ["pending", "approved", "rejected", "archived"] :
    role === "seller" && section === "reviews" ? ["1", "2", "3", "4", "5"] :
    role === "admin" && section === "users" ? ["buyer", "seller", "admin"] :
    role === "admin" && section === "sellers" ? ["pending", "approved", "rejected"] :
    role === "admin" && section === "products" ? ["pending", "approved", "rejected", "archived"] :
    role === "admin" && ["orders", "payments"].includes(section) ? ["pending", "paid", "failed", "cancelled"] :
    role === "admin" && section === "reviews" ? ["active", "removed"] : [];

  return (
    <div className="grid gap-4">
      {(filterValues.length > 0 || (role === "admin" && ["users", "payments"].includes(section))) && (
        <div className="flex flex-wrap items-center gap-3">
          {filterValues.length > 0 && (
            <label className="text-sm">
              <span className="sr-only">Filter records</span>
              <select value={filter} onChange={(event) => { setFilter(event.target.value); setPage(1); }} className="h-10 min-w-40 rounded-xl border border-input bg-background px-3">
                <option value="">{role === "seller" && section === "reviews" ? "All ratings" : role === "admin" && section === "users" ? "All roles" : "All statuses"}</option>
                {filterValues.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
          )}
          {role === "admin" && section === "users" && (
            <label className="text-sm">
              <span className="sr-only">Filter user account status</span>
              <select value={accountStatus} onChange={(event) => { setAccountStatus(event.target.value); setPage(1); }} className="h-10 min-w-40 rounded-xl border border-input bg-background px-3">
                <option value="">All account statuses</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </label>
          )}
          {role === "admin" && ["users", "payments"].includes(section) && (
            <form onSubmit={(event) => { event.preventDefault(); setAppliedSearch(search.trim()); setPage(1); }} className="flex gap-2">
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={section === "users" ? "Search name or email" : "Search transaction ID"} className="h-10 w-56 rounded-xl border border-input bg-background px-3 text-sm" />
              <Button type="submit" variant="outline">Search</Button>
            </form>
          )}
          {role === "seller" && section === "products" && (
            <Link href={`${dashboardPath("seller")}/products/add`} className="ml-auto inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
              Add product <ArrowUpRight className="size-4" />
            </Link>
          )}
        </div>
      )}
      <Table columns={columns} rows={rows} />
      <PaginationControls pagination={pagination} onChange={setPage} />
    </div>
  );
}
