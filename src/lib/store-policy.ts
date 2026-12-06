export const BUSINESS_ADDRESS = "12950 NW 17th St, Miami, FL 33182, United States";
export const POLICY_VERSION = "2026-12-06-free-welcome-gift";
export const POLICY_DATE = "December 6, 2026";
export const SHIPPING_FLAT_RATE = 9;
export const FREE_SHIPPING_THRESHOLD = 150;
export const QUALITY_REFUND_CREDIT = 20;
export const ORDER_PROCESSING_DAYS = { min: 1, max: 2 } as const;
export const ORDER_PROCESSING_LABEL = `${ORDER_PROCESSING_DAYS.min}–${ORDER_PROCESSING_DAYS.max} days`;
export const PROCESSING_FEE = 2.99;
/** China warehouse orders: $35 shipping, free when subtotal is over $280. */
export const WAREHOUSE_SHIPPING_RATE = 35;
export const WAREHOUSE_FREE_THRESHOLD = 280;

/** Compare integer cents: exactly $150 still incurs shipping. */
/** Mixed orders ship in two parts: regular items use the regular rule, warehouse kits use the warehouse rule. */
export function orderTotals(subtotal: number, opts: { warehouseSubtotal?: number; now?: Date } = {}) {
  const sale = saleActive(opts.now);
  const cents = Math.round(subtotal * 100);
  const whCents = Math.round((opts.warehouseSubtotal ?? 0) * 100);
  const regCents = cents - whCents;
  const regShip = regCents > 0 && (sale || regCents <= FREE_SHIPPING_THRESHOLD * 100) ? SHIPPING_FLAT_RATE : 0;
  const whShip = whCents > 0 && (sale || whCents <= WAREHOUSE_FREE_THRESHOLD * 100) ? WAREHOUSE_SHIPPING_RATE : 0;
  const shipping = regShip + whShip;
  return { subtotal: cents / 100, shipping, processingFee: PROCESSING_FEE, total: (cents + shipping * 100 + Math.round(PROCESSING_FEE * 100)) / 100 };
}

export const POLICY_LINKS = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/research-use-only", label: "Research Use Only Policy" },
  { to: "/shipping-policy", label: "Shipping Policy" },
  { to: "/return-policy", label: "Return Policy" },
  { to: "/accessibility", label: "Accessibility" },
] as const;

export function isPolicyPath(path: string) {
  return POLICY_LINKS.some((link) => link.to === path.replace(/\/$/, ""));
}
/** Black Friday sale (automatic, no code): 50% off US catalog items, 35% off China warehouse kits, for 10 days. No free shipping while it runs. */
export const SALE_ENDS_AT = new Date("2026-12-05T19:30:00Z");
export const US_SALE_RATE = 0.5;
export const WAREHOUSE_SALE_RATE = 0.35;
export function saleActive(now: Date = new Date()): boolean {
  return now.getTime() < SALE_ENDS_AT.getTime();
}
export function saleDiscount(regularSubtotal: number, warehouseSubtotal: number, now: Date = new Date()): number {
  if (!saleActive(now)) return 0;
  const off = Math.round(Math.round(regularSubtotal * 100) * US_SALE_RATE) + Math.round(Math.round(warehouseSubtotal * 100) * WAREHOUSE_SALE_RATE);
  return off / 100;
}
/** Per-item sale price shown on shopping pages (rounded to cents). */
export function salePrice(price: number, warehouse = false, now: Date = new Date()): number {
  if (!saleActive(now)) return price;
  return Math.round(price * 100 * (1 - (warehouse ? WAREHOUSE_SALE_RATE : US_SALE_RATE))) / 100;
}
/** Signed-in welcome gift: one free GHK-Cu vial, no minimum merchandise purchase. */
export const FREE_GHK_CODE = "FREEGHK";
export function freeGhkEligible(code: string | undefined, signedIn: boolean): boolean {
  return signedIn && (code ?? "").trim().toUpperCase() === FREE_GHK_CODE;
}

export const FREE_GHK_PROMOTION_STOCK = 10;
export function freeGhkVialsLeft(stock: number | null | undefined): number {
  return Math.max(0, Math.min(FREE_GHK_PROMOTION_STOCK, stock ?? FREE_GHK_PROMOTION_STOCK));
}

/** The gift alone is completely free; merchandise in a mixed order keeps normal charges. */
export function checkoutTotals(subtotal: number, opts: { warehouseSubtotal?: number; now?: Date; freeGhk?: boolean } = {}) {
  if (opts.freeGhk && subtotal === 0) return { subtotal: 0, shipping: 0, processingFee: 0, total: 0 };
  return orderTotals(subtotal, opts);
}
