"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="glass-dark relative overflow-hidden rounded-panel px-8 py-14 text-white sm:px-16 sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan/40 blur-[90px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-accent/50 blur-[100px]" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="chip !text-cyan">Field notes and drops</span>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl text-white">
            Early access to limited <em>editions</em>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/75">
            Receive architectural hardware dispatches and first allocation on serialized studio releases. Use code <strong className="text-white">VOLTA10</strong> for 10% off your first order.
          </p>

          {submitted ? (
            <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm text-white">
              <CheckCircle2 className="h-4 w-4 text-cyan" />
              Welcome to the dispatch. Check your inbox for your private key.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                className="h-12 w-full sm:w-80 rounded-full border border-white/20 bg-white/10 px-5 text-sm text-white backdrop-blur-md placeholder:text-white/50 focus:border-cyan focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan/40"
              />
              <Button type="submit" size="lg">
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
