"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

export default function OwnerSignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <main className="mx-auto max-w-md px-6 py-32">
    <h1 className="font-display text-3xl">Store owner sign-in</h1>
    <form className="mt-6 space-y-4" onSubmit={async event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      setBusy(true);
      setError("");
      try {
        const result = await signIn("owner", {
          email: form.get("email"), password: form.get("password"), redirect: false, callbackUrl: "/admin"
        });
        if (result?.ok && !result.error) window.location.assign("/admin");
        else setError("Check your email and owner password.");
      } catch {
        setError("Could not reach the store. Try again.");
      } finally {
        setBusy(false);
      }
    }}>
      <label className="block">Owner email<input className="block w-full rounded border p-2 text-black" required type="email" name="email" autoComplete="username" /></label>
      <label className="block">Password<input className="block w-full rounded border p-2 text-black" required type="password" name="password" autoComplete="current-password" /></label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="rounded-full bg-accent px-5 py-2 text-white">{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  </main>;
}
