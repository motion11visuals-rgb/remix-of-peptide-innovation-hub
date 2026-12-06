import { Link } from "@tanstack/react-router";
import { ArrowRight, Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInventory } from "@/lib/inventory";
import { freeGhkVialsLeft } from "@/lib/store-policy";

export function SignInOffer({ onDismiss }: { onDismiss: () => void }) {
  const vialsLeft = freeGhkVialsLeft(useInventory()?.["ghk-cu"]);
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
          <p className="mt-2 text-sm text-muted-foreground">One free GHK-Cu 50 mg research vial. Free shipping and no processing fee. Just a free account.</p>
          <p className="mt-2 text-sm font-semibold text-primary-glow">{vialsLeft > 0 ? `Only ${vialsLeft} gift vials left — claim yours now.` : "All welcome gift vials have been claimed."}</p>
        </div>
      </div>
      <div className="mt-4">
        <p className="mb-3 text-sm text-muted-foreground">Your free-vial code will appear in your account after you sign in or join. Limit one per customer.</p>
        {vialsLeft > 0 && <Button asChild variant="gold" size="lg" className="h-12 w-full rounded-full px-4 sm:px-6">
          <Link to="/auth">Sign in / Join to get your code <ArrowRight /></Link>
        </Button>}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">No purchase, subscription, or required marketing opt-in. Research use only.</p>
    </aside>
  );
}