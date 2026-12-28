import type { ReactNode } from "react";

type AuthFrameProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthFrame({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthFrameProps) {
  return (
    <section className="page-shell py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-[0_24px_70px_-48px_rgba(16,35,63,0.35)] md:grid-cols-[0.85fr_1.15fr]">
        <aside className="relative isolate flex min-h-56 flex-col justify-between overflow-hidden bg-strong-surface p-7 text-strong-surface-foreground sm:p-9 md:min-h-[38rem]">
          <div aria-hidden className="auth-orbit" />
          <div className="relative z-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-strong-surface-foreground/60">
              {eyebrow}
            </p>
            <h2 className="mt-5 max-w-xs text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Good ideas deserve good tools.
            </h2>
          </div>
          <div className="relative z-10 mt-8 rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
            <span className="text-xs font-medium text-strong-surface-foreground/60">
              A small reminder
            </span>
            <p className="mt-3 text-lg leading-7">
              “Make room for the work only you can do.”
            </p>
            <p className="mt-4 text-xs text-strong-surface-foreground/60">The PixelMart community</p>
          </div>
        </aside>

        <div className="p-6 sm:p-10">
          <div className="mb-7">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
          {children}
          <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
            {footer}
          </div>
        </div>
      </div>
    </section>
  );
}
