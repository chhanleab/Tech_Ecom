"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ParallaxHero() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", prefersReduced ? "0%" : "18%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, prefersReduced ? 1 : 1.06]);

  return (
    <section ref={ref} className="relative h-[94vh] min-h-[680px] w-full px-4 pb-4 pt-24 sm:px-6">
      <div className="relative h-full w-full overflow-hidden rounded-panel border border-white/40 shadow-glass dark:border-white/15">
        <motion.div style={{ y, scale }} className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=2000&q=90"
            alt="ThyNet flagship workstation in studio light"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#050b22]/85 via-[#0b1a4a]/40 to-cyan/10" />
        </motion.div>

        <div className="relative z-10 flex h-full items-end p-4 sm:p-8 lg:p-12">
          <div className="grid w-full grid-cols-1 items-end gap-5 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="glass-dark rounded-panel p-7 text-white sm:p-10 lg:col-span-8"
            >
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_rgb(34_211_238)]" />
                Autumn / Winter 2026 collection
              </span>

              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
                Precision-built essentials, engineered for <em>focus</em>.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                CNC-milled aluminum workstations, grade-5 titanium phones, and reference beryllium audio, curated without compromise.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/shop">
                  <Button size="lg">
                    Explore catalog <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/shop?badge=BESTSELLER">
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/15">
                    Shop bestsellers
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="hidden flex-col gap-3 lg:col-span-4 lg:flex"
            >
              <div className="glass-dark flex items-center gap-4 rounded-card p-5 text-white">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-cyan">
                  <Truck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Free shipping over $150</p>
                  <p className="text-xs text-white/70">Carbon-neutral courier delivery</p>
                </div>
              </div>
              <div className="glass-dark flex items-center gap-4 rounded-card p-5 text-white">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-cyan">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">2-year warranty</p>
                  <p className="text-xs text-white/70">30-day studio trial and returns</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
