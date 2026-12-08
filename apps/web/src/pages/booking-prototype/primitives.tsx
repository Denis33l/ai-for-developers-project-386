// ПРОТОТИП: общие мелкие примитивы для вариантов Booking Page.

import type { ReactNode } from "react";
import { Link } from "react-router";

import { cn } from "@/lib/utils";

export const inputClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Alert({
  tone = "error",
  title,
  children,
  action,
}: {
  tone?: "error" | "info" | "success";
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 text-sm",
        tone === "error" && "border-destructive/40 bg-destructive/5",
        tone === "success" && "border-emerald-600/40 bg-emerald-50 text-emerald-950",
        tone === "info" && "border-border bg-secondary/50",
      )}
      role={tone === "error" ? "alert" : "status"}
    >
      <p className="font-medium">{title}</p>
      {children ? <div className="mt-1 text-muted-foreground">{children}</div> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function PrototypeHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link className="font-semibold" to="/">
          Запись на звонок
        </Link>
        <Link
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          to="/"
        >
          На главную
        </Link>
      </div>
    </header>
  );
}
