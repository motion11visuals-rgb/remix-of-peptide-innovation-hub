-- Run against the app database. All fixtures and stock changes roll back.
DO $$
DECLARE fixture public.orders%ROWTYPE; remaining integer; failed boolean;
BEGIN
  BEGIN
    UPDATE public.usa_inventory SET vials_left = 10 WHERE slug = 'retatrutide';
    UPDATE public.usa_inventory SET vials_left = 10 WHERE slug = 'ghk-cu';
    INSERT INTO public.orders (order_ref,customer_name,email,organization,address,city,state,zip,items,subtotal,shipping,processing_fee,total,payment_method,proof_path)
    VALUES ('AU-STKCHK','Inventory SQL Test','sql-stock-test@example.com','Test Lab','TEST - DO NOT SHIP','Miami','FL','33182',
      '[{"slug":"retatrutide","size":"5 mg","qty":2},{"slug":"retatrutide","size":"10 mg","qty":1},{"slug":"cw-retatrutide","size":"5 mg × 10 vials","qty":1}]',0,0,0,0,'zelle','test-only') RETURNING * INTO fixture;
    SELECT vials_left INTO remaining FROM public.usa_inventory WHERE slug='retatrutide';
    IF remaining <> 7 THEN RAISE EXCEPTION 'Expected 10 - 2 - 1 = 7 USA vials; China kit must not deduct'; END IF;
    UPDATE public.orders SET status='approved' WHERE id=fixture.id;
    SELECT vials_left INTO remaining FROM public.usa_inventory WHERE slug='retatrutide';
    IF remaining <> 7 THEN RAISE EXCEPTION 'Approval must not deduct again'; END IF;
    failed := false;
    BEGIN
      INSERT INTO public.orders (order_ref,customer_name,email,organization,address,city,state,zip,items,subtotal,shipping,processing_fee,total,payment_method,proof_path)
      VALUES ('AU-STKERR','Inventory SQL Test','sql-stock-test@example.com','Test Lab','TEST - DO NOT SHIP','Miami','FL','33182',
        '[{"slug":"ghk-cu","qty":1},{"slug":"retatrutide","qty":8}]',0,0,0,0,'zelle','test-only');
    EXCEPTION WHEN SQLSTATE 'P0001' THEN failed := true;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Overselling must reject the order'; END IF;
    SELECT vials_left INTO remaining FROM public.usa_inventory WHERE slug='ghk-cu';
    IF remaining <> 10 THEN RAISE EXCEPTION 'Rejected orders must roll back every product deduction'; END IF;
    failed := false;
    BEGIN
      INSERT INTO public.orders (order_ref,customer_name,email,organization,address,city,state,zip,items,subtotal,shipping,processing_fee,total,payment_method,proof_path)
      VALUES ('AU-STKCHK','Inventory SQL Test','sql-stock-test@example.com','Test Lab','TEST - DO NOT SHIP','Miami','FL','33182',
        '[{"slug":"retatrutide","qty":1}]',0,0,0,0,'zelle','test-only');
    EXCEPTION WHEN unique_violation THEN failed := true;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Duplicate order references must reject'; END IF;
    SELECT vials_left INTO remaining FROM public.usa_inventory WHERE slug='retatrutide';
    IF remaining <> 7 THEN RAISE EXCEPTION 'Duplicate attempts must not deduct'; END IF;
    RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='Rollback passing stock-test fixtures';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
  END;
END;
$$;