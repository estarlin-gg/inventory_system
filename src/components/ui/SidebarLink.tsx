import { ElementType } from "react";
import { Link, useLocation } from "react-router-dom";

interface SideBarLinkProps {
  url: string;
  title: string;
  icon?: ElementType;
  onClick?: () => void;
}

export const SidebarLink = ({
  title,
  url,
  icon: Icon,
  onClick,
}: SideBarLinkProps) => {
  const location = useLocation();
  const isActive =
    location.pathname === url || location.pathname.startsWith(url + "/");

  return (
    <Link
      to={url}
      onClick={onClick}
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
        isActive
          ? "bg-blue-100 font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-300"
          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
      }`}
    >
      {Icon && <Icon size={20} />}
      <span className="flex-1 whitespace-nowrap">{title}</span>
    </Link>
  );
};
