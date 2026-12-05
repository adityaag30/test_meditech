import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import styles from "./Button.module.css";

/**
 * `bar`  — grey-blue footer / dialog button ("Change Version", "Cancel", "OK", "Subdivisions").
 * `tool` — small square icon button (grid row tools, lookup arrow).
 */
export type ButtonVariant = "bar" | "tool";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = "bar",
  className,
  type = "button",
  children,
  ref,
  ...rest
}: ButtonProps) {
  const cls = [styles.button, styles[variant], className].filter(Boolean).join(" ");
  return (
    <button ref={ref} type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}

export interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}

/** Navigation styled as a bar button (e.g. "History" opening the history screen). */
export function ButtonLink({ href, variant = "bar", className, children }: ButtonLinkProps) {
  const cls = [styles.button, styles[variant], className].filter(Boolean).join(" ");
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
