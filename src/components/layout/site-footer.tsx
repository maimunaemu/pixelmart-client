import Link from "next/link";
import { ArrowUpRight, Mail, X } from "lucide-react";

const footerLinks = [
  { href: "/explore", label: "Explore products" },
  { href: "/about", label: "About PixelMart" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms & conditions" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-strong-surface-foreground/15 bg-strong-surface text-strong-surface-foreground">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:py-14">
        <div className="max-w-sm">
          <Link href="/" className="flex w-fit items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-sm font-black text-primary-foreground">
              P.
            </span>
            <span className="text-lg font-bold tracking-tight">PixelMart</span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-strong-surface-foreground/70">
            A considered marketplace for useful digital goods, built around the
            people who make them.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-strong-surface-foreground/55">
            Explore
          </h2>
          <ul className="mt-4 grid gap-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center gap-1 text-sm font-medium text-strong-surface-foreground/85 hover:text-strong-surface-foreground"
                >
                  {link.label}
                  <ArrowUpRight className="size-3.5 opacity-50" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:justify-self-end">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-strong-surface-foreground/55">
            Say hello
          </h2>
          <a
            className="mt-4 inline-block text-sm font-semibold text-strong-surface-foreground/90 hover:text-strong-surface-foreground"
            href="mailto:hello@pixelmart.example"
          >
            hello@pixelmart.example
          </a>
          <div className="mt-5 flex gap-2">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="PixelMart on X"
              className="grid size-10 place-items-center rounded-full border border-background/20 bg-background/5 transition-colors hover:bg-background/15"
            >
              <X className="size-4" />
            </a>
            <a
              href="mailto:hello@pixelmart.example"
              aria-label="Email PixelMart"
              className="grid size-10 place-items-center rounded-full border border-background/20 bg-background/5 transition-colors hover:bg-background/15"
            >
              <Mail className="size-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-strong-surface-foreground/15">
        <div className="page-shell flex flex-col gap-2 py-4 text-xs text-strong-surface-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PixelMart. Made for makers.</p>
          <p>Digital goods, thoughtfully shared.</p>
        </div>
      </div>
    </footer>
  );
}
