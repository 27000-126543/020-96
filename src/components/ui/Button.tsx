import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "warn";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
  block?: boolean;
}

const variantMap: Record<Variant, string> = {
  primary: "qc-btn-primary",
  secondary: "qc-btn-secondary",
  ghost: "qc-btn-ghost",
  danger: "qc-btn bg-danger-500 text-white hover:bg-danger-600 shadow-sm",
  warn: "qc-btn bg-warn-500 text-white hover:bg-warn-600 shadow-sm",
};

const sizeMap: Record<Size, string> = {
  sm: "px-2.5 py-1.5 text-xs",
  md: "",
  lg: "px-5 py-2.5 text-base",
};

export const Button = ({
  variant = "primary",
  size = "md",
  icon,
  rightIcon,
  loading,
  block,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) => {
  return (
    <button
      className={cn(variantMap[variant], sizeMap[size], block && "w-full", className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        icon
      )}
      {children && <span>{children}</span>}
      {!loading && rightIcon}
    </button>
  );
};
