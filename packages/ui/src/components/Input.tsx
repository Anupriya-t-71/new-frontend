import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type InputSize = "sm" | "md" | "lg";
export type InputIconPosition = "left" | "right" | "end";
export type LabelColor = "text-dark" | "gray";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  icon?: ReactNode;
  iconPosition?: InputIconPosition;
  size?: InputSize;
  htmlSize?: number;
  labelColor?: LabelColor;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className = "",
    label,
    helperText,
    error,
    icon,
    iconPosition = "end",
    size = "md",
    htmlSize,
    id,
    required,
    type = "text",
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    labelColor,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasHelperText = helperText !== undefined && helperText !== null;
  const hasError = error !== undefined && error !== null;
  const helperId = hasHelperText ? `${inputId}-helper` : undefined;
  const errorId = hasError ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, helperId, errorId].filter(Boolean).join(" ") || undefined;

  if (type === "checkbox") {
    return (
      <div className="flex flex-col gap-1 pt-1 pb-1">
        <div
          className={cn(
            "inline-flex items-center gap-2 text-xs text-slate-600 font-medium w-fit",
            labelColor === "text-dark" && "text-dark font-semibold",
            props.disabled && "opacity-60"
          )}
        >
          <input
            {...props}
            ref={ref}
            type="checkbox"
            id={inputId}
            required={required}
            aria-describedby={describedBy}
            aria-invalid={hasError ? true : ariaInvalid}
            className={cn(
              "h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer transition-all shrink-0",
              hasError && "border-destructive",
              className
            )}
          />
          {label && (
            <span className="select-none cursor-default">
              {label}
              {required && (
                <span className="text-destructive" aria-hidden="true">
                  {" "}*
                </span>
              )}
            </span>
          )}
        </div>
        {hasError && (
          <div className="text-[10px] leading-4 text-destructive font-medium" id={errorId} role="alert">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-1.5">
      {label != null && (
        <label className={`text-xs font-semibold text-foreground-secondary ${labelColor}`} htmlFor={inputId}>
          {label}
          {required && (
            <span className="text-destructive" aria-hidden="true">
              {" "}
              *
            </span>
          )}
        </label>
      )}
      <div className={cn("relative flex items-center")}>
        {icon && (
          <span
            className={cn(
              "pointer-events-none absolute top-1/2 inline-flex -translate-y-1/2 text-muted-foreground [&>svg]:size-4",
              iconPosition === "left" ? "left-3" : "right-3",
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <input
          {...props}
          ref={ref}
          type={type}
          id={inputId}
          required={required}
          size={htmlSize}
          aria-describedby={describedBy}
          aria-invalid={hasError ? true : ariaInvalid}
          className={cn(
            "w-full min-w-0 rounded-sm border border-border bg-card text-xs text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
            size === "sm" && "min-h-8 px-2.5 py-1.5 text-[11px]",
            size === "md" && "min-h-9 px-3 py-2",
            size === "lg" && "min-h-10 px-3.5 py-2.5 text-sm",
            icon != null && iconPosition === "left" && "pl-10",
            icon != null && iconPosition === "right" && "pr-10",
            hasError && "border-destructive focus-visible:outline-destructive",
            className,
          )}
        />
      </div>
      {hasHelperText && (
        <div className="text-[10px] leading-4 text-muted-foreground" id={helperId}>
          {helperText}
        </div>
      )}
      {hasError && (
        <div className="text-[10px] leading-4 text-destructive" id={errorId} role="alert">
          {error}
        </div>
      )}
    </div>
  );
});