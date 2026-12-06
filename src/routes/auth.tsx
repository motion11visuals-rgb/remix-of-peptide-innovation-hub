import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "Customer sign in — Synthesia Labs" },
    { name: "description", content: "Sign in or create a Synthesia Labs customer account to save your contact and reminder preferences." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Customer sign in — Synthesia Labs" },
    { property: "og:description", content: "Sign in or create a Synthesia Labs customer account to save your contact and reminder preferences." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
});

type Mode = "in" | "up" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const { user, ready, isAdmin, roleReady } = useAuth();
  const [mode, setMode] = useState<Mode>("in");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user && roleReady) {
      void navigate({ to: isAdmin ? "/admin/orders" : "/account", replace: true });
    }
  }, [ready, user, roleReady, isAdmin, navigate]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setMessage(error ? error.message : "Check your email for a password reset link.");
      setBusy(false);
      return;
    }
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}/auth` },
      });
      setMessage(error ? error.message : "Check your email to confirm your account, then sign in. After sign-in you can add your phone and message preferences.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    setBusy(false);
  }

  async function socialSignIn(provider: "google" | "lovable") {
    setMessage("");
    setBusy(true);
    const onLovableHost = /(^|\.)lovable\.(app|dev)$/.test(window.location.hostname);
    if (!onLovableHost && provider === "google") {
      // Own-hosted site (e.g. Vercel) uses its own database's Google provider directly.
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth` } });
      if (error) { setMessage(error.message); setBusy(false); }
      return;
    }
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) setMessage(result.error.message);
    if (!result.redirected) setBusy(false);
  }

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <p className="eyebrow">Synthesia Labs account</p>
      <h1 className="mt-3 font-heading text-3xl">{mode === "up" ? "Create your customer account" : mode === "forgot" ? "Reset your password" : "Welcome back"}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {mode === "up" ? "Save your email and phone, then choose which promotions and checkout reminders you want." : mode === "forgot" ? "Enter your account email and we’ll send you a reset link." : "Sign in to manage your contact details and message preferences. Owners still open their order dashboard from here."}
      </p>

      {mode !== "forgot" && (
        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={() => void socialSignIn("google")}
            disabled={busy}
            className="flex h-11 w-full items-center justify-center rounded-md px-3 text-sm font-medium disabled:opacity-50"
            style={{ backgroundColor: "#FFFFFF", border: "1px solid #747775", color: "#1F1F1F" }}
          >
            <svg aria-hidden="true" className="mr-2.5 size-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
            Continue with Google
          </button>
          <Button type="button" variant="outline" className="h-11 w-full" onClick={() => void socialSignIn("lovable")} disabled={busy}>
            <LogIn /> Continue with Lovable
          </Button>
          <p className="text-center text-xs text-muted-foreground">Google supplies your email, not your phone number. You can add your phone and choose messages afterward.</p>
          <div className="flex items-center gap-3 py-1"><span className="h-px flex-1 bg-border" /><span className="text-xs uppercase tracking-wider text-muted-foreground">or use email</span><span className="h-px flex-1 bg-border" /></div>
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "up" && (
          <div className="space-y-2">
            <Label htmlFor="signup-name">Full name</Label>
            <Input id="signup-name" required autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="auth-email">Email</Label>
          <Input id="auth-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        {mode !== "forgot" && (
          <div className="space-y-2">
            <Label htmlFor="auth-password">Password</Label>
            <Input id="auth-password" type="password" required minLength={8} autoComplete={mode === "up" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
        )}
        <Button type="submit" variant="gold" className="w-full" disabled={busy}>
          {busy ? "Please wait…" : mode === "up" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
        </Button>
      </form>
      {message && <p className="mt-4 rounded-md border bg-surface p-3 text-sm text-muted-foreground" role="status">{message}</p>}
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
        <button className="text-primary underline" type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMessage(""); }}>
          {mode === "in" ? "New customer? Create an account" : "Back to sign in"}
        </button>
        {mode === "in" && <button className="text-primary underline" type="button" onClick={() => { setMode("forgot"); setMessage(""); }}>Forgot password?</button>}
      </div>
    </div>
  );
}
