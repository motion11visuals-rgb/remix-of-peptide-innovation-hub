ALTER TABLE public.orders ADD COLUMN discount numeric NOT NULL DEFAULT 0;
ALTER TABLE public.orders ADD CONSTRAINT orders_discount_nonnegative CHECK (discount >= 0 AND discount <= subtotal);
ALTER TABLE public.orders DROP CONSTRAINT orders_total_matches;
ALTER TABLE public.orders ADD CONSTRAINT orders_total_matches CHECK (total IS NULL OR total = subtotal + shipping + lab_tools_total + processing_fee - discount);