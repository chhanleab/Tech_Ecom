"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ParallaxHero() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", prefersReduced ? "0%" : "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, prefersReduced ? 1 : 1.08]);

  return (
    <section ref={ref} className="relative h-[92vh] min-h-[640px] w-full overflow-hidden pt-24 px-4 sm:px-6">
      <div className="relative h-full w-full overflow-hidden rounded-panel bg-ink shadow-glass">
        <motion.div style={{ y, scale }} className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=2000&q=90"
            alt="ThyNet flagship workstation in studio light"
            fill
            priority
            className="object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
        </motion.div>

        <div className="relative z-10 flex h-full flex-col justify-end p-8 sm:p-14 lg:p-20 max-w-4xl">
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-block w-fit rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-white backdrop-blur-md"
          >
            Autumn / Winter 2026 Collection
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 font-serif text-4xl sm:text-6xl lg:text-7xl leading-[1.04] text-white"
          >
            Precision-built essentials, engineered for <em className="italic text-blue-400">Focus</em>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-5 max-w-xl text-base sm:text-lg text-white/80 leading-relaxed"
          >
            CNC-milled aluminum workstations, grade-5 titanium phones, and reference beryllium audio—curated without compromise.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <Link href="/shop">
              <Button size="lg" className="bg-white text-ink hover:bg-accent hover:text-white">
                Explore Catalog <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/shop?badge=BESTSELLER">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-white">
                Shop Bestsellers
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
