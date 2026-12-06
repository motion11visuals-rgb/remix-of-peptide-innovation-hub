import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Mail, MessageSquareText, Phone } from "lucide-react";
import { listCustomers } from "@/lib/customers.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "Customers — Synthesia Labs admin" },
    { name: "description", content: "Owner-only customer contact and reminder permissions." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Customers — Synthesia Labs admin" },
    { property: "og:description", content: "Owner-only customer contact and reminder permissions." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: CustomersPage,
});

type CheckoutItem = { name?: string; size?: string; qty?: number };

function CustomersPage() {
  const fetchCustomers = useServerFn(listCustomers);
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-customers"], queryFn: () => fetchCustomers() });
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Owner dashboard</p>
          <h1 className="mt-2 font-heading text-3xl">Customers</h1>
        </div>
        <Button asChild variant="goldOutline"><Link to="/admin/orders">View orders</Link></Button>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Contact customers only through the channels they selected. Unfinished checkouts appear here for reminder follow-up.</p>
      {isLoading && <p className="mt-8">Loading customers…</p>}
      {error && <p role="alert" className="mt-8 text-destructive">Couldn't load customers: {error instanceof Error ? error.message : "unknown error"}</p>}
      {data && !data.ok && <p className="mt-8">This account doesn't have owner access.</p>}
      {data?.ok && data.customers.length === 0 && <p className="mt-8">No customer accounts yet.</p>}
      <div className="mt-8 space-y-4">
        {data?.ok && data.customers.map((customer) => {
          const checkoutItems = customer.checkout && Array.isArray(customer.checkout.items) ? customer.checkout.items as CheckoutItem[] : [];
          return (
            <article key={customer.user_id} className="rounded-lg border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{customer.full_name || "Customer"}</h2>
                  <p className="text-xs text-muted-foreground">Joined {new Date(customer.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  {customer.email && <a className="inline-flex items-center gap-1.5 text-primary underline" href={`mailto:${customer.email}`}><Mail className="size-4" />{customer.email}</a>}
                  {customer.phone && <a className="inline-flex items-center gap-1.5 text-primary underline" href={`tel:${customer.phone}`}><Phone className="size-4" />{customer.phone}</a>}
                </div>
              </div>
              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <p>Promotion emails: <strong>{customer.promotions_email_opt_in ? "Opted in" : "No"}</strong></p>
                <p>Promotion texts: <strong>{customer.promotions_sms_opt_in ? "Opted in" : "No"}</strong></p>
                <p>Checkout emails: <strong>{customer.checkout_email_reminders_opt_in ? "Opted in" : "No"}</strong></p>
                <p>Checkout texts: <strong>{customer.checkout_sms_reminders_opt_in ? "Opted in" : "No"}</strong></p>
              </div>
              {customer.checkout && (
                <div className="mt-4 rounded-md border border-primary/30 bg-surface p-4">
                  <p className="flex items-center gap-2 font-medium text-primary"><MessageSquareText className="size-4" />Unfinished checkout</p>
                  <p className="mt-2 text-sm">{checkoutItems.map((item) => `${item.name ?? "Research item"} ${item.size ?? ""} × ${item.qty ?? 1}`).join("; ") || "Cart items saved"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Last activity {new Date(customer.checkout.updated_at).toLocaleString()} · ${Number(customer.checkout.subtotal).toFixed(2)} merchandise</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
