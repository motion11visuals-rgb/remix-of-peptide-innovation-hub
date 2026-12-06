import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getMyGiftStatus, getMyProfile, saveMyProfile } from "@/lib/customers.functions";
import { useAuth } from "@/lib/auth";
import { useInventory } from "@/lib/inventory";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FREE_GHK_CODE, freeGhkVialsLeft } from "@/lib/store-policy";

export const Route = createFileRoute("/_authenticated/account")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "My account — Synthesia Labs" },
    { name: "description", content: "Manage your Synthesia Labs contact details and message preferences." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "My account — Synthesia Labs" },
    { property: "og:description", content: "Manage your Synthesia Labs contact details and message preferences." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AccountPage,
});

function AccountPage() {
  const { user, isAdmin, signOut } = useAuth();
  const queryClient = useQueryClient();
  const getProfile = useServerFn(getMyProfile);
  const saveProfile = useServerFn(saveMyProfile);
  const getGiftStatus = useServerFn(getMyGiftStatus);
  const vialsLeft = freeGhkVialsLeft(useInventory()?.["ghk-cu"]);
  const { data: giftStatus } = useQuery({ queryKey: ["my-gift-status", user?.id], queryFn: () => getGiftStatus() });
  const { data: profile, isLoading, error } = useQuery({ queryKey: ["my-profile", user?.id], queryFn: () => getProfile() });
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [promotionsEmail, setPromotionsEmail] = useState(false);
  const [promotionsSms, setPromotionsSms] = useState(false);
  const [checkoutEmail, setCheckoutEmail] = useState(false);
  const [checkoutSms, setCheckoutSms] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name ?? "");
    setPhone(profile.phone ?? "");
    setPromotionsEmail(profile.promotions_email_opt_in);
    setPromotionsSms(profile.promotions_sms_opt_in);
    setCheckoutEmail(profile.checkout_email_reminders_opt_in);
    setCheckoutSms(profile.checkout_sms_reminders_opt_in);
  }, [profile]);

  const save = useMutation({
    mutationFn: () => saveProfile({ data: { fullName, phone, promotionsEmail, promotionsSms, checkoutEmail, checkoutSms } }),
    onSuccess: async () => {
      toast.success("Your account preferences are saved.");
      await queryClient.invalidateQueries({ queryKey: ["my-profile", user?.id] });
    },
    onError: (saveError) => toast.error(saveError instanceof Error ? saveError.message : "Couldn't save your preferences."),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Customer account</p>
          <h1 className="mt-3 font-heading text-3xl">Your contact preferences</h1>
        </div>
        <Button variant="outline" onClick={() => void signOut()}>Sign out</Button>
      </div>
      <section aria-label="Your free GHK-Cu gift" className="mt-6 rounded-xl border border-primary/50 bg-card-gradient p-5 shadow-card">
        <p className="eyebrow">Your welcome gift</p>
        <h2 className="mt-2 font-classic text-xl">A free GHK-Cu 50 mg vial</h2>
        <p className="mt-2 text-sm text-muted-foreground">Completely free, including shipping and processing. Use <strong className="text-foreground">{FREE_GHK_CODE}</strong> at checkout. Limit one per customer. Research use only.</p>
        <p className="mt-2 text-sm font-semibold text-primary-glow">{giftStatus?.claimed ? `Gift claimed${giftStatus.orderRef ? ` · Order ${giftStatus.orderRef}` : ""}` : vialsLeft > 0 ? `Only ${vialsLeft} gift vials left — claim yours now.` : "All welcome gift vials have been claimed."}</p>
        {!giftStatus?.claimed && vialsLeft > 0 && <Button asChild variant="gold" className="mt-4 rounded-full"><Link to="/checkout">Claim your free vial</Link></Button>}
      </section>
      {isAdmin && (
        <div className="mt-6 flex flex-wrap gap-3 rounded-lg border bg-surface p-4">
          <Button asChild variant="goldOutline" size="sm"><Link to="/admin/orders">Owner orders</Link></Button>
          <Button asChild variant="goldOutline" size="sm"><Link to="/admin/customers">Customer list</Link></Button>
        </div>
      )}
      {isLoading && <p className="mt-8 text-muted-foreground">Loading your account…</p>}
      {error && <p role="alert" className="mt-8 text-destructive">Couldn't load your account. Please refresh and try again.</p>}
      {profile && (
        <form onSubmit={submit} className="mt-8 space-y-8">
          <section className="space-y-4 rounded-lg border bg-card p-5">
            <h2 className="text-xl font-semibold">Contact details</h2>
            <div className="space-y-2">
              <Label htmlFor="account-email">Email</Label>
              <Input id="account-email" type="email" value={profile.email ?? ""} readOnly aria-describedby="email-help" />
              <p id="email-help" className="text-xs text-muted-foreground">Your sign-in email cannot be edited here.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-name">Full name</Label>
              <Input id="account-name" required autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-phone">Phone number</Label>
              <Input id="account-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Your mobile number" />
            </div>
          </section>
          <section className="space-y-5 rounded-lg border bg-card p-5">
            <div>
              <h2 className="text-xl font-semibold">Messages you want</h2>
              <p className="mt-1 text-sm text-muted-foreground">Each permission is optional and can be changed anytime.</p>
            </div>
            <Permission id="promotions-email" checked={promotionsEmail} onChange={setPromotionsEmail} title="Promotion and discount emails" description="Email me about sales, promotions, and discount codes." />
            <Permission id="promotions-sms" checked={promotionsSms} onChange={setPromotionsSms} title="Promotion and discount texts" description="Text me about sales, promotions, and discount codes. Message and data rates may apply." />
            <Permission id="checkout-email" checked={checkoutEmail} onChange={setCheckoutEmail} title="Checkout reminder emails" description="Email me if I leave checkout without submitting an order." />
            <Permission id="checkout-sms" checked={checkoutSms} onChange={setCheckoutSms} title="Checkout reminder texts" description="Text me if I leave checkout without submitting an order. Message and data rates may apply." />
          </section>
          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save preferences"}</Button>
        </form>
      )}
      {!isLoading && !error && !profile && <p className="mt-8 text-muted-foreground">Your profile is being prepared. Please refresh in a moment.</p>}
    </div>
  );
}

function Permission({ id, checked, onChange, title, description }: { id: string; checked: boolean; onChange: (value: boolean) => void; title: string; description: string }) {
  return (
    <div className="flex items-start gap-3">
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(value === true)} className="mt-1" />
      <Label htmlFor={id} className="cursor-pointer leading-relaxed">
        <span className="block font-medium">{title}</span>
        <span className="mt-1 block text-xs font-normal text-muted-foreground">{description}</span>
      </Label>
    </div>
  );
}
