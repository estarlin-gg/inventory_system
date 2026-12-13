import { useState, useEffect, type ElementType } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  HiChartPie,
  HiClock,
  HiChartBar,
  HiShoppingBag,
  HiTruck,
  HiMenu,
  HiX,
  HiSun,
  HiMoon,
  HiLogout,
  HiChevronDoubleLeft,
  HiChevronDoubleRight,
} from "react-icons/hi";
import { BiMoney } from "react-icons/bi";
import { SidebarLink } from "./SidebarLink";
import { useAuth } from "../../hooks/useAuth";
import { useStore } from "../../store/store";
import { syncService } from "../../services/offline";
import { isElectron } from "../../utils/platform";
import { useAppTheme } from "../../context/AppThemeContext";

type NavItem = {
  title: string;
  url: string;
  icon: ElementType;
};

const navSections: { label: string; items: NavItem[] }[] = [
  {
    label: "Principal",
    items: [
      { title: "Dashboard", url: "/home", icon: HiChartPie },
      { title: "Historial", url: "/history", icon: HiClock },
      { title: "Análisis", url: "/analytics", icon: HiChartBar },
    ],
  },
  {
    label: "Gestión",
    items: [
      { title: "Ventas", url: "/sales", icon: BiMoney },
      { title: "Inventario", url: "/inventory", icon: HiShoppingBag },
      { title: "Proveedores", url: "/suppliers", icon: HiTruck },
    ],
  },
];

const navItems = navSections.flatMap((section) => section.items);

interface SideBarProps {
  open: boolean;
  onToggle: () => void;
}

export const SideBar = ({ open, onToggle }: SideBarProps) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const closeDrawer = () => setIsDrawerOpen(false);

  return (
    <>
      {/* Header móvil / tablet */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden dark:border-gray-700 dark:bg-gray-900">
        <UserIdentity />
        <button
          type="button"
          aria-label="Abrir menú"
          onClick={() => setIsDrawerOpen(true)}
          className="rounded-lg p-2 text-xl text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          <HiMenu />
        </button>
      </div>

      {/* Sidebar fijo en escritorio. Se oculta en lg/xl y se mantiene siempre visible en 2xl. */}
      <aside
        className={`hidden h-dvh w-64 shrink-0 flex-col overflow-hidden border-r border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900 ${
          open ? "lg:flex" : "lg:hidden 2xl:flex"
        }`}
      >
        <SidebarContent onToggle={onToggle} />
      </aside>

      {/* Riel colapsado en lg/xl mientras el menú está oculto */}
      {!open && (
        <aside className="hidden h-dvh w-16 shrink-0 flex-col overflow-hidden border-r border-gray-200 bg-white lg:flex 2xl:hidden dark:border-gray-700 dark:bg-gray-900">
          <MiniSidebar onToggle={onToggle} />
        </aside>
      )}

      {/* Menú desplegable móvil / tablet */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={closeDrawer} />

          <aside className="relative z-50 flex h-dvh w-64 max-w-[85vw] flex-col overflow-hidden border-r border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
              <UserIdentity />
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={closeDrawer}
                className="rounded-lg p-2 text-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <HiX />
              </button>
            </div>
            <SidebarContent onLinkClick={closeDrawer} />
          </aside>
        </div>
      )}
    </>
  );
};

const UserIdentity = ({ compact = false }: { compact?: boolean }) => {
  const userData = useStore((u) => u.authResponse);
  const name =
    userData?.user_metadata.display_name || userData?.email || "Usuario";
  const hasName = Boolean(userData?.user_metadata.display_name);
  const email = userData?.email ?? "";
  const initial = name.charAt(0).toUpperCase() || "U";

  if (compact) {
    return (
      <span
        title={name}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-sm font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
      >
        {initial}
      </span>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-sm font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
        {initial}
      </span>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
          {name}
        </p>
        <p className="truncate text-[11px] text-gray-400 dark:text-gray-500">
          {hasName && email ? email : "Sesión activa"}
        </p>
      </div>
    </div>
  );
};

const MiniSidebar = ({ onToggle }: { onToggle: () => void }) => {
  const { isDark, toggleMode } = useAppTheme();
  const { logout } = useAuth();

  return (
    <div className="flex h-full min-h-0 flex-col items-center py-3">
      <UserIdentity compact />

      <button
        type="button"
        onClick={onToggle}
        aria-label="Expandir menú"
        title="Expandir menú"
        className="mt-2 grid h-10 w-10 place-items-center rounded-lg text-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
      >
        <HiChevronDoubleRight />
      </button>

      <nav className="mt-2 flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-y-auto overscroll-contain px-2">
        {navItems.map((item) => (
          <MiniSidebarLink key={item.url} {...item} />
        ))}
      </nav>

      <div className="mt-2 flex w-full shrink-0 flex-col items-center gap-1 border-t border-gray-200 px-2 pt-2 dark:border-gray-700">
        <button
          type="button"
          onClick={toggleMode}
          aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
          title={isDark ? "Modo claro" : "Modo oscuro"}
          className="grid h-10 w-10 place-items-center rounded-lg text-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
        >
          {isDark ? <HiSun /> : <HiMoon />}
        </button>

        <button
          type="button"
          onClick={() => logout()}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="grid h-10 w-10 place-items-center rounded-lg text-lg text-gray-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-rose-400"
        >
          <HiLogout />
        </button>
      </div>
    </div>
  );
};

const MiniSidebarLink = ({ title, url, icon: Icon }: NavItem) => {
  const location = useLocation();
  const isActive =
    location.pathname === url || location.pathname.startsWith(url + "/");

  return (
    <Link
      to={url}
      aria-label={title}
      title={title}
      className={`grid h-10 w-10 place-items-center rounded-lg transition ${
        isActive
          ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
          : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
      }`}
    >
      <Icon size={20} />
    </Link>
  );
};

const SidebarContent = ({
  onLinkClick,
  onToggle,
}: {
  onLinkClick?: () => void;
  onToggle?: () => void;
}) => {
  const { isDark, toggleMode } = useAppTheme();
  const { logout } = useAuth();
  const [isOnline, setIsOnline] = useState(isElectron ? navigator.onLine : true);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!isElectron) return;
    const unsubSync = syncService.onSyncChange((_, pending) => {
      setPendingCount(pending);
    });
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      unsubSync();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="hidden shrink-0 items-center justify-between border-b border-gray-200 px-4 py-4 lg:flex dark:border-gray-700">
        <UserIdentity />
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Ocultar menú"
            title="Ocultar menú"
            className="hidden rounded-lg p-1.5 text-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 lg:inline-flex 2xl:hidden dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
          >
            <HiChevronDoubleLeft />
          </button>
        )}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        {navSections.map((section, index) => (
          <div key={section.label} className={index === 0 ? "" : "mt-6"}>
            <p className="px-3 text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">
              {section.label}
            </p>
            <div className="mt-1 space-y-1">
              {section.items.map((item) => (
                <SidebarLink
                  key={item.url}
                  title={item.title}
                  url={item.url}
                  icon={item.icon}
                  onClick={onLinkClick}
                />
              ))}
            </div>
          </div>
        ))}

        {isElectron && (
          <div className="mt-6 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  isOnline ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              <span className="text-xs text-gray-600 dark:text-gray-300">
                {isOnline ? "En línea" : "Sin conexión"}
              </span>
            </div>
            {!isOnline && pendingCount > 0 && (
              <p className="mt-1 text-xs text-amber-600 dark:text-amber-300">
                {pendingCount}{" "}
                {pendingCount === 1 ? "pendiente" : "pendientes"}
              </p>
            )}
          </div>
        )}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-gray-200 p-3 dark:border-gray-700">
        <button
          type="button"
          onClick={toggleMode}
          className="flex w-full items-center gap-2.5 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          {isDark ? (
            <HiSun className="text-lg" />
          ) : (
            <HiMoon className="text-lg" />
          )}
          <span>{isDark ? "Modo claro" : "Modo oscuro"}</span>
        </button>

        <button
          type="button"
          onClick={() => logout()}
          className="flex w-full items-center gap-2.5 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-gray-700 dark:text-gray-300 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
        >
          <HiLogout className="text-lg" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
};
