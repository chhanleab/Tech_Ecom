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
      <div className="rounded-panel bg-ink px-8 py-14 sm:px-16 sm:py-20 text-bg">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-400">
            Field Notes & Drops
          </span>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-white">
            Early access to limited <em className="italic text-blue-400">Editions</em>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/75">
            Receive architectural hardware dispatches and first allocation on serialized studio releases. Use code <strong className="text-white">VOLTA10</strong> for 10% off your first order.
          </p>

          {submitted ? (
            <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm text-white">
              <CheckCircle2 className="h-4 w-4 text-blue-400" />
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
                className="h-12 w-full sm:w-80 rounded-full border border-white/20 bg-white/10 px-5 text-sm text-white placeholder:text-white/50 focus:border-blue-400 focus:outline-none"
              />
              <Button type="submit" size="lg" className="bg-white text-ink hover:bg-accent hover:text-white">
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
