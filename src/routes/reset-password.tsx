import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "Reset your password — Synthesia Labs" },
    { name: "description", content: "Choose a new Synthesia Labs customer account password." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Reset your password — Synthesia Labs" },
    { property: "og:description", content: "Choose a new Synthesia Labs customer account password." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [recovery, setRecovery] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    setRecovery(hash.get("type") === "recovery");
    setChecking(false);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    await navigate({ to: "/account", replace: true });
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <p className="eyebrow">Customer account</p>
      <h1 className="mt-3 font-heading text-3xl">Choose a new password</h1>
      {checking ? <p className="mt-6 text-muted-foreground">Checking your reset link…</p> : recovery ? (
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <Button type="submit" variant="gold" className="w-full" disabled={saving}>{saving ? "Saving…" : "Save new password"}</Button>
          {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        </form>
      ) : (
        <div className="mt-6">
          <p className="text-muted-foreground">This password reset link is missing or invalid. Request a new one from the sign-in page.</p>
          <Button asChild variant="goldOutline" className="mt-6"><Link to="/auth">Back to sign in</Link></Button>
        </div>
      )}
    </div>
  );
}
