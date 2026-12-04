import { getProduct, type Product } from "./products";

export type StockCounts = Record<string, number> | null;

export function withLiveStock(product: Product, counts: StockCounts): Product {
  if (product.vialsLeft === undefined) return product;
  const { vialsLeft: _reported, ...rest } = product;
  const remaining = counts?.[product.slug];
  if (remaining === undefined) return { ...rest, soldOut: true };
  return { ...rest, vialsLeft: remaining, soldOut: product.soldOut === true || remaining === 0 };
}

export function stockProblem(lines: { slug: string; qty: number }[], counts: StockCounts): string | null {
  const demand = new Map<string, number>();
  for (const line of lines) {
    if (getProduct(line.slug)?.vialsLeft === undefined) continue;
    demand.set(line.slug, (demand.get(line.slug) ?? 0) + line.qty);
  }
  for (const [slug, qty] of demand) {
    const remaining = counts?.[slug];
    if (remaining === undefined) return "USA stock could not be checked. Please try again shortly.";
    if (qty > remaining) return `${getProduct(slug)?.name ?? slug}: only ${remaining} USA vials remain. Please update your cart.`;
  }
  return null;
}