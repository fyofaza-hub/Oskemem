import { Link, useLocation } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";
import { tr } from "@/i18n/runtime";
import { Logo } from "@/components/ui/Logo";
import { Icon, type IconName } from "@/components/ui/Icon";

interface NavItem {
  label: string;
  to: string;
  icon: IconName;
  exact?: boolean;
  tab?: string;
}

const navItems: NavItem[] = [
  { label: tr("Главная"), to: "/", icon: "home", exact: true },
  { label: tr("Куда сходить"), to: "/plan", icon: "plan" },
  { label: tr("Гид"), to: "/guide", icon: "guide" },
  { label: tr("Карта"), to: "/map", icon: "map" },
  { label: tr("Маршруты"), to: "/routes", icon: "routes" },
  { label: tr("События"), to: "/events", icon: "events" },
  { label: tr("Лента"), to: "/feed", icon: "feed" },
  { label: tr("Избранное"), to: "/profile?tab=favorites", icon: "heart", tab: "favorites" },
  { label: tr("Профиль"), to: "/profile", icon: "user" },
  { label: tr("Навигация по сайту"), to: "/navigation", icon: "notebook" },
];

export function Sidebar() {
  const location = useLocation();
  const { isAdmin } = useApp();
  const search = new URLSearchParams(location.search);

  const isActive = (item: NavItem) => {
    if (item.tab) return location.pathname === "/profile" && search.get("tab") === item.tab;
    if (item.to === "/profile") return location.pathname === "/profile" && search.get("tab") !== "favorites";
    if (item.exact) return location.pathname === item.to;
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  };

  const renderItem = (item: NavItem) => {
    const active = isActive(item);
    return (
      <Link
        key={item.to}
        to={item.to}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-11 shrink-0 items-center gap-3 rounded-xl px-3.5 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          active
            ? "bg-accent-soft font-semibold text-accent-ink"
            : "text-muted hover:bg-surface hover:text-fg",
        )}
      >
        <Icon name={item.icon} size={19} className="shrink-0" />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-chrome lg:flex">
      <div className="flex h-[4.5rem] shrink-0 items-center px-6">
        <Logo />
      </div>

      <nav className="no-scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 pb-5 pt-2" aria-label={tr("Основная навигация")}>
        {navItems.map(renderItem)}
        {isAdmin ? renderItem({ label: tr("Админ-панель"), to: "/admin", icon: "shield" }) : null}
      </nav>
    </aside>
  );
}
