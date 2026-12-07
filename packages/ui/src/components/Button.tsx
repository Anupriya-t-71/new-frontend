import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive" | "modalbutton";
export type ButtonSize = "sm" | "md" | "lg" | "icon";
export type ButtonIconPosition = "left" | "right";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconPosition?: ButtonIconPosition;
  label?: string; 
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-dark border hover:bg-[var(--ui-primary-hover)]",
  secondary: "border-transparent bg-secondary text-secondary-foreground hover:brightness-110",
  outline: "border-border bg-card text-foreground hover:bg-accent",
  ghost: "border-transparent bg-transparent text-foreground-secondary hover:bg-accent",
  destructive: "border-transparent bg-destructive text-white hover:brightness-110",
  modalbutton: "bg-transparent text-dark hover:scale-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-8 px-2.5 py-1.5 text-[11px]",
  md: "min-h-[34px] px-3 py-2 text-xs",
  lg: "min-h-10 px-4 py-2.5 text-sm",
  icon: "size-9 p-0",
};

export function Button({
  className = "",
  type = "button",
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  children,
  label, 
  ...props
}: ButtonProps) {
  const hasIcon = icon !== undefined && icon !== null;

  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-sm text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {hasIcon && iconPosition === "left" && (
        <span
          className="inline-flex size-[18px] shrink-0 items-center justify-center leading-none [&>svg]:size-full"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      
      
      {label || children}
      {hasIcon && iconPosition === "right" && (
        <span
          className="inline-flex size-[18px] shrink-0 items-center justify-center leading-none [&>svg]:size-full"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
    </button>
  );
}

