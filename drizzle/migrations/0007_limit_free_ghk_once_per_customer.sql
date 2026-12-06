ALTER TABLE public.orders ADD COLUMN gift_code text;

UPDATE public.orders
SET gift_code = 'FREEGHK'
WHERE user_id IS NOT NULL AND notes ILIKE 'Coupon FREEGHK:%';

CREATE UNIQUE INDEX orders_one_free_ghk_per_customer
ON public.orders (user_id)
WHERE gift_code = 'FREEGHK';

COMMENT ON COLUMN public.orders.gift_code IS 'Verified welcome-gift coupon; unique per customer for FREEGHK.';

CREATE POLICY "Customers read their own gift claims"
ON public.orders FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) AND gift_code = 'FREEGHK');