import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "dark" | "light";

type BaseProps = {
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
};

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type ButtonAsLink = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type ButtonProps = ButtonAsButton | ButtonAsLink;

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand-red text-white shadow-[0_16px_38px_rgba(186,0,19,0.2)] hover:bg-[#99000f]",
  secondary:
    "border border-border-soft bg-white text-foreground hover:border-brand-red hover:text-brand-red",
  dark: "bg-graphite text-white hover:bg-deep-black",
  light: "border border-warm-white/25 bg-warm-white/10 text-white hover:border-warm-white hover:bg-warm-white hover:text-deep-black",
};

export function Button(props: ButtonProps) {
  const { children, className, variant = "primary" } = props;
  const classes = cn(
    "inline-flex min-h-12 items-center justify-center rounded-md px-6 text-sm font-semibold uppercase tracking-[0.1em] transition-all duration-200",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red",
    variants[variant],
    className,
  );

  if ("href" in props && props.href) {
    const anchorProps = { ...props };
    delete anchorProps.children;
    delete anchorProps.className;
    delete anchorProps.variant;

    return (
      <a className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  const buttonProps = { ...props } as ButtonHTMLAttributes<HTMLButtonElement>;
  delete buttonProps.children;
  delete buttonProps.className;
  delete (buttonProps as ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }).variant;

  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
