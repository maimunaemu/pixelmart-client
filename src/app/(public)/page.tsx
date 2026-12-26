"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Layers3,
  Palette,
  Search,
  Sparkles,
} from "lucide-react";

const categories = [
  {
    name: "Website templates",
    detail: "Polished starting points for the web",
    icon: Layers3,
    count: "01",
  },
  {
    name: "UI kits",
    detail: "Flexible systems for your next idea",
    icon: Sparkles,
    count: "02",
  },
  {
    name: "Illustration & graphics",
    detail: "Characterful details for every canvas",
    icon: Palette,
    count: "03",
  },
];

const highlights = [
  "Independent creators, not anonymous catalogs",
  "Clear product details before you purchase",
  "One-time purchases with instant access",
];

export default function HomePage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-border bg-[#f0eee8]">
        <div aria-hidden className="hero-orbit">
          <span className="hero-orbit__marker" />
        </div>
        <div className="page-shell relative z-10 grid min-h-[38rem] items-center gap-12 py-16 lg:grid-cols-[1fr_0.88fr] lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
              <span className="size-2 rounded-full bg-primary" />
              A marketplace made by makers
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Make your next idea
              <span className="block text-primary">feel possible.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Find thoughtful templates, tools, and digital assets made by
              independent creators. Less busywork, more good work.
            </p>

            <form
              action="/explore"
              className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-[0_12px_36px_-24px_rgba(16,35,63,0.28)] sm:flex-row sm:items-center"
            >
              <label className="flex min-h-12 flex-1 items-center gap-3 px-3">
                <Search className="size-5 shrink-0 text-muted-foreground" />
                <span className="sr-only">Search digital products</span>
                <input
                  type="search"
                  name="q"
                  placeholder="Try “portfolio template”"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Find something good
                <ArrowRight className="size-4" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
              <span>Templates</span>
              <span className="size-1 rounded-full bg-border" />
              <span>UI kits</span>
              <span className="size-1 rounded-full bg-border" />
              <span>Illustrations</span>
              <span className="size-1 rounded-full bg-border" />
              <span>Source code</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-[34rem]"
          >
            <div className="relative aspect-[1.04/1] rounded-[2rem] border border-[#dcd7ce] bg-[#eeeae2] p-5 shadow-[0_35px_80px_-60px_rgba(16,35,63,0.5)] sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    The creator shelf
                  </p>
                  <p className="mt-1 text-sm font-semibold">Good things, made well</p>
                </div>
                <span className="grid size-10 place-items-center rounded-full bg-card">
                  <ArrowDownRight className="size-4" />
                </span>
              </div>

              <div className="absolute inset-x-5 bottom-5 top-24 grid grid-cols-[1.1fr_0.9fr] gap-3 sm:inset-x-7 sm:bottom-7 sm:top-28">
                <div className="flex flex-col justify-between rounded-[1.4rem] bg-[#10233f] p-5 text-white sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-white/65">Fieldnotes Studio</span>
                    <span className="size-2 rounded-full bg-[#f28a60]" />
                  </div>
                  <div>
                    <span className="mb-3 inline-flex rounded-full border border-white/25 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-white/75">
                      Digital journal
                    </span>
                    <p className="max-w-[13rem] text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                      Room to make a little magic.
                    </p>
                    <p className="mt-4 text-xs text-white/60">Notion workspace · $18</p>
                  </div>
                </div>
                <div className="grid grid-rows-[1fr_0.82fr] gap-3">
                  <div className="flex flex-col justify-between rounded-[1.4rem] bg-[#e5bda9] p-4 sm:p-5">
                    <div className="flex items-start justify-between">
                      <span className="grid size-9 place-items-center rounded-full bg-[#f7eee8]">
                        <Layers3 className="size-4" />
                      </span>
                      <span className="rounded-full bg-[#f7eee8] px-2.5 py-1 text-[10px] font-semibold">
                        BESTSELLER
                      </span>
                    </div>
                    <div>
                      <p className="text-lg font-semibold leading-tight sm:text-xl">
                        Soft Shapes
                      </p>
                      <p className="mt-1 text-xs text-[#694e45]">Illustration pack · $12</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-[1.4rem] bg-card p-4 sm:p-5">
                    <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f3e7d8]">
                      <Palette className="size-5 text-[#b46a4f]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Sunday type</p>
                      <p className="mt-1 text-xs text-muted-foreground">Brand kit · $24</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm sm:flex">
              <span className="grid size-9 place-items-center rounded-full bg-[#e5efdf] text-[#35623d]">
                <Check className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold">A good find</p>
                <p className="text-[11px] text-muted-foreground">Ready when you are</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="page-shell py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
              Browse your way
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Start with a spark.
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold hover:text-primary"
          >
            See all products <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
              >
                <Link
                  href={`/explore?category=${encodeURIComponent(category.name)}`}
                  className="group flex min-h-48 flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-transform hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {category.count}
                    </span>
                  </div>
                  <div className="mt-7 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">{category.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{category.detail}</p>
                    </div>
                    <ArrowUpRight className="size-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-[#f0eee8]">
        <div className="page-shell grid gap-8 py-12 md:grid-cols-[0.8fr_1.2fr] md:items-center md:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
              Made for thoughtful work
            </p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-tight">
              Useful things. Real people behind them.
            </h2>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex gap-3 rounded-xl border border-border bg-background p-4 text-sm leading-6"
              >
                <Check className="mt-1 size-4 shrink-0 text-primary" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
