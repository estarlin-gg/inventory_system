import type { ComponentProps, ReactNode } from "react";
import { Button as MaterialButton } from "@material-tailwind/react";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "success"
  | "warning";

type ButtonSize = "sm" | "md" | "lg" | "icon";

type ButtonProps = Omit<
  ComponentProps<typeof MaterialButton>,
  "variant" | "size" | "children"
> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: ReactNode;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/30",
  secondary:
    "bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-400/30 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600",
  outline:
    "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-gray-400/30 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700",
  ghost:
    "bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-400/30 dark:text-gray-300 dark:hover:bg-gray-700",
  danger:
    "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus:ring-rose-400/30 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25",
  success:
    "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-400/30 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25",
  warning:
    "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 focus:ring-amber-300/40 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/25",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm",
  icon: "h-9 w-9 p-0",
};

export const Button = ({
  variant = "primary",
  size = "md",
  className = "",
  ripple = false,
  children,
  ...props
}: ButtonProps) => (
  <MaterialButton
    {...props}
    ripple={ripple}
    className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium normal-case transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
  >
    {children}
  </MaterialButton>
);
