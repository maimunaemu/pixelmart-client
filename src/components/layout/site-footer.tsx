import Link from "next/link";
import { ArrowUpRight, Instagram, X } from "lucide-react";

const footerLinks = [
  { href: "/explore", label: "Explore products" },
  { href: "/about", label: "About PixelMart" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms & conditions" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-[#f0eee8]">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:py-14">
        <div className="max-w-sm">
          <Link href="/" className="flex w-fit items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-foreground text-sm font-black text-background">
              P.
            </span>
            <span className="text-lg font-bold tracking-tight">PixelMart</span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            A considered marketplace for useful digital goods, built around the
            people who make them.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Explore
          </h2>
          <ul className="mt-4 grid gap-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center gap-1 text-sm font-medium hover:text-primary"
                >
                  {link.label}
                  <ArrowUpRight className="size-3.5 opacity-50" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:justify-self-end">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Say hello
          </h2>
          <a
            className="mt-4 inline-block text-sm font-semibold hover:text-primary"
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
              className="grid size-10 place-items-center rounded-full border border-border bg-background transition-colors hover:bg-accent"
            >
              <X className="size-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="PixelMart on Instagram"
              className="grid size-10 place-items-center rounded-full border border-border bg-background transition-colors hover:bg-accent"
            >
              <Instagram className="size-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-border/80">
        <div className="page-shell flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PixelMart. Made for makers.</p>
          <p>Digital goods, thoughtfully shared.</p>
        </div>
      </div>
    </footer>
  );
}
