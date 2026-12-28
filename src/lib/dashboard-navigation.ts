import {
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  Package,
  Plus,
  ShoppingBag,
  Star,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/auth-utils";

export type DashboardNavItem = {
  label: string;
  section: string | null;
  icon: LucideIcon;
};

const navigation: Record<Role, DashboardNavItem[]> = {
  buyer: [
    { label: "Overview", section: null, icon: LayoutDashboard },
    { label: "My purchases", section: "purchases", icon: ShoppingBag },
    { label: "My reviews", section: "reviews", icon: Star },
    { label: "Profile", section: "profile", icon: UserRound },
  ],
  seller: [
    { label: "Overview", section: null, icon: LayoutDashboard },
    { label: "My products", section: "products", icon: Package },
    { label: "Add product", section: "products/add", icon: Plus },
    { label: "Sales", section: "sales", icon: ChartNoAxesColumnIncreasing },
    { label: "Earnings", section: "earnings", icon: Wallet },
    { label: "Reviews", section: "reviews", icon: Star },
    { label: "Profile", section: "profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", section: null, icon: LayoutDashboard },
    { label: "Users", section: "users", icon: Users },
    { label: "Seller applications", section: "sellers", icon: ClipboardCheck },
    { label: "Products", section: "products", icon: Package },
    { label: "Orders", section: "orders", icon: ShoppingBag },
    { label: "Payments", section: "payments", icon: CreditCard },
    { label: "Reviews", section: "reviews", icon: Star },
    { label: "Profile", section: "profile", icon: UserRound },
  ],
};

export function dashboardItems(role: Role) {
  return navigation[role];
}

export function dashboardItem(role: Role, section: string) {
  return navigation[role].find((item) => item.section === section);
}
