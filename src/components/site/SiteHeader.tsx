import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/products";
import { CartButton } from "./CartSheet";
import { useAuth } from "@/lib/auth";
const mark = { url: "/images/synthesia_mark.png" };

const NAV = [
  { to: "/products", label: "Catalog" },
  { to: "/china-warehouse", label: "China Warehouse" },
  { to: "/quality", label: "Quality & Testing" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <img src={mark.url} alt="Synthesia Labs logo" className="size-10 object-contain" />
      <span className="font-display text-lg font-semibold tracking-tight text-foreground">
        <span className="font-classic tracking-[0.12em]">SYNTHESIA</span>
        <span className="ml-1.5 font-classic font-normal tracking-[0.12em] text-primary">LABS</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, ready } = useAuth();
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
      <div className="border-b bg-surface pt-3">
        <p className="mx-auto max-w-7xl px-6 py-1.5 text-center font-display text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          For laboratory research use only · Not for human consumption
        </p>
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Logo />
        <nav className="hidden items-center gap-4 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-primary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {ready && (
            <Button asChild variant="gold" size="lg" className="hidden rounded-full px-5 md:inline-flex" aria-label={user ? "My account" : "Customer sign in"}>
              <Link to={user ? "/account" : "/auth"}><UserRound /><span>{user ? "My account" : "Sign in / Join"}</span></Link>
            </Button>
          )}
          <Button asChild variant="goldOutline" size="sm" className="hidden xl:inline-flex">
            <Link to="/products">Shop peptides</Link>
          </Button>
          <CartButton />
          <button
            className="text-foreground lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>
      {ready && (
        <div className="border-t bg-accent/50 px-4 py-2 md:hidden">
          <Button asChild variant="gold" className="h-11 w-full rounded-full" aria-label={user ? "My account" : "Customer sign in"}>
            <Link to={user ? "/account" : "/auth"} onClick={() => setOpen(false)}>
              <UserRound /> {user ? "My account" : "Sign in / Create account"} <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
      {open && (
        <nav className="flex flex-col gap-1 border-t px-6 py-4 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="py-2 text-base text-muted-foreground"
              activeProps={{ className: "text-primary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
