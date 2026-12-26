import type { ReactNode } from "react";

export function InfoPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <article className="page-shell max-w-4xl py-14 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
        {eyebrow}
      </p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
        {description}
      </p>
      <div className="mt-10 grid gap-6 border-t border-border pt-8 text-sm leading-7 text-muted-foreground">
        {children}
      </div>
    </article>
  );
}
