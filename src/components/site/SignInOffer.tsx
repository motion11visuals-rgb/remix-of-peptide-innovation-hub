import { Link } from "@tanstack/react-router";
import { ArrowRight, Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FREE_GHK_CODE } from "@/lib/store-policy";

export function SignInOffer({ onDismiss }: { onDismiss: () => void }) {
  return (
    <aside aria-label="Free GHK-Cu sign-in offer" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border border-primary/50 bg-card-gradient p-5 shadow-card sm:inset-x-6 sm:bottom-6 sm:p-6">
      <button type="button" onClick={onDismiss} aria-label="Dismiss sign-in offer" className="absolute right-2 top-2 grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
        <X className="size-4" />
      </button>
      <div className="flex items-start gap-4 pr-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-full border border-primary/30 bg-accent text-accent-foreground"><Gift className="size-6" /></span>
        <div className="min-w-0">
          <p className="eyebrow">A welcome gift for your lab</p>
          <h2 className="mt-1 font-classic text-xl font-semibold text-foreground sm:text-2xl">Sign in. Get a free GHK-Cu.</h2>
          <p className="mt-2 text-sm text-muted-foreground">One free GHK-Cu 50 mg research vial. No minimum purchase. Just a free account.</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="rounded-lg border border-dashed border-primary/50 bg-background/70 px-3 py-2">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Your checkout code</p>
          <p className="font-display text-lg font-semibold tracking-widest text-foreground">{FREE_GHK_CODE}</p>
        </div>
        <Button asChild variant="gold" size="lg" className="h-12 rounded-full px-4 sm:px-6">
          <Link to="/auth">Sign in / Join <ArrowRight /></Link>
        </Button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">No subscription or required marketing opt-in. Shipping and processing fees apply. Research use only.</p>
    </aside>
  );
}