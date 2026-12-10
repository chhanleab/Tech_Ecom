"use client";

import { useEffect, useState } from "react";
import { getProviders, signIn } from "next-auth/react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function SignInForm() {
  const [register, setRegister] = useState(false);
  const [visible, setVisible] = useState(false);
  const [google, setGoogle] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [destination, setDestination] = useState("/account");

  useEffect(() => {
    getProviders().then(providers => setGoogle(Boolean(providers?.google))).catch(() => {});
    const query = new URLSearchParams(window.location.search);
    try {
      const target = new URL(query.get("callbackUrl") || "/account", window.location.origin);
      if (target.origin === window.location.origin && !target.pathname.startsWith("/api/")) setDestination(target.pathname + target.search);
    } catch {}
    if (query.has("error")) setError(query.get("error") === "OAuthAccountNotLinked"
      ? "This email already has an account. Sign in with your original method first to link Google."
      : "Sign-in could not be completed. Please try again.");
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    setBusy(true);
    setError("");
    try {
      if (register) {
        const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: form.get("name"), email, password }) });
        if (!response.ok) throw new Error((await response.json()).error || "Account creation failed. Try again.");
      }
      const result = await signIn("password", { email, password, callbackUrl: destination, redirect: false });
      if (result?.ok && !result.error) window.location.assign(result.url || destination);
      else setError(register ? "Account created. Sign in to continue." : "Could not sign in. Check your email and password, or try again later.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not connect. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const input = "block h-12 w-full rounded-xl border border-border bg-transparent px-4 text-base text-ink focus:outline-accent";
  return <main className="mx-auto w-full max-w-md px-4 pb-24 pt-28 sm:pt-36">
    <section className="glass-surface rounded-panel border border-border p-6 shadow-soft sm:p-8">
      <h1 className="font-display text-3xl text-ink">{register ? "Create your account" : "Sign in to ThyNet"}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {register && <label className="block space-y-1 text-sm"><span>Your name</span><input className={input} name="name" autoComplete="name" required maxLength={80} /></label>}
        <label className="block space-y-1 text-sm"><span>Email address</span><input className={input} type="email" required name="email" autoComplete="username" maxLength={254} /></label>
        <div>
          <label htmlFor="account-password" className="text-sm">Password</label>
          <div className="relative mt-1">
            <input id="account-password" className={input + " pr-12"} type={visible ? "text" : "password"} required name="password"
              minLength={register ? 12 : 1} maxLength={128} autoComplete={register ? "new-password" : "current-password"} />
            <button type="button" aria-label={visible ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 px-3" onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {register && <p className="mt-1 text-xs text-muted">Use at least 12 characters.</p>}
        </div>
        {error && <p role="alert" className="text-sm text-ink">{error}</p>}
        <Button className="w-full" type="submit" loading={busy}>{register ? "Create account" : "Sign in"}</Button>
      </form>
      {google && <Button className="mt-3 w-full" variant="outline" disabled={busy} onClick={() => signIn("google", { callbackUrl: destination })}>Continue with Google</Button>}
      <p className="mt-6 text-center text-sm">{register ? "Already have an account?" : "New to ThyNet?"}{" "}
        <button type="button" disabled={busy} className="font-semibold underline" onClick={() => { setRegister(!register); setError(""); setVisible(false); }}>
          {register ? "Sign in" : "Create an account"}
        </button>
      </p>
    </section>
  </main>;
}
