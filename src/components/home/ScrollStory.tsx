"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion, MotionValue } from "framer-motion";

const STORY_WORDS = [
  { text: "We", italic: false },
  { text: "believe", italic: false },
  { text: "tools", italic: false },
  { text: "should", italic: false },
  { text: "age", italic: false },
  { text: "like", italic: false },
  { text: "architecture—", italic: true },
  { text: "quiet,", italic: false },
  { text: "tactile,", italic: false },
  { text: "and", italic: false },
  { text: "free", italic: false },
  { text: "of", italic: false },
  { text: "visual", italic: false },
  { text: "noise.", italic: true },
  { text: "Every", italic: false },
  { text: "device", italic: false },
  { text: "at", italic: false },
  { text: "ThyNet", italic: false },
  { text: "is", italic: false },
  { text: "tested", italic: false },
  { text: "for", italic: false },
  { text: "acoustic", italic: false },
  { text: "restraint", italic: true },
  { text: "and", italic: false },
  { text: "enduring", italic: false },
  { text: "craft.", italic: true }
];

function Word({
  word,
  italic,
  progress,
  range
}: {
  word: string;
  italic: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={italic ? "italic text-accent" : "text-ink"}
    >
      {word}{" "}
    </motion.span>
  );
}

export function ScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.8", "end 0.4"]
  });

  return (
    <section ref={containerRef} className="mx-auto max-w-7xl px-6 py-16">
      <div className="overflow-hidden rounded-panel border border-border bg-surface p-8 sm:p-14 lg:p-20 shadow-soft">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">The Manifesto</span>
            <p className="mt-6 font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.22]">
              {STORY_WORDS.map((item, i) => {
                const start = i / STORY_WORDS.length;
                const end = start + 1 / STORY_WORDS.length;
                if (prefersReduced) {
                  return (
                    <span key={i} className={item.italic ? "italic text-accent" : "text-ink"}>
                      {item.text}{" "}
                    </span>
                  );
                }
                return (
                  <Word
                    key={i}
                    word={item.text}
                    italic={item.italic}
                    progress={scrollYProgress}
                    range={[start, end]}
                  />
                );
              })}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface-alt">
              <Image
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85"
                alt="Precision anodized aluminum hardware"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
