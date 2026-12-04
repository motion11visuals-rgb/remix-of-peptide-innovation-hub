CREATE TABLE public.usa_inventory (
  slug text PRIMARY KEY,
  vials_left integer NOT NULL CHECK (vials_left >= 0)
);
GRANT SELECT ON public.usa_inventory TO anon, authenticated;
GRANT ALL ON public.usa_inventory TO service_role;
ALTER TABLE public.usa_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public stock counts" ON public.usa_inventory FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.usa_inventory (slug, vials_left) VALUES
('retatrutide', 10), ('tirzepatide', 12), ('lipo-c-b12', 8), ('mots-c', 5), ('semax', 10), ('ghk-cu', 10);

CREATE FUNCTION public.deduct_usa_order_stock() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE demand record;
BEGIN
  FOR demand IN
    SELECT i.slug, sum((line->>'qty')::integer) AS qty
    FROM jsonb_array_elements(NEW.items) AS line
    JOIN public.usa_inventory i ON i.slug = line->>'slug'
    GROUP BY i.slug ORDER BY i.slug
  LOOP
    IF demand.qty IS NULL OR demand.qty <= 0 THEN
      RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'Invalid vial quantity';
    END IF;
    UPDATE public.usa_inventory SET vials_left = vials_left - demand.qty
    WHERE slug = demand.slug AND vials_left >= demand.qty;
    IF NOT FOUND THEN
      RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'Insufficient USA stock: ' || demand.slug;
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.deduct_usa_order_stock() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.deduct_usa_order_stock() TO service_role;
CREATE TRIGGER deduct_usa_stock_before_order BEFORE INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.deduct_usa_order_stock();