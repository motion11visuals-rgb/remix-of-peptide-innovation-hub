CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  phone text,
  promotions_email_opt_in boolean NOT NULL DEFAULT false,
  promotions_sms_opt_in boolean NOT NULL DEFAULT false,
  checkout_email_reminders_opt_in boolean NOT NULL DEFAULT false,
  checkout_sms_reminders_opt_in boolean NOT NULL DEFAULT false,
  preferences_updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, promotions_email_opt_in, promotions_sms_opt_in, checkout_email_reminders_opt_in, checkout_sms_reminders_opt_in, preferences_updated_at, updated_at) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers and owners read profiles"
ON public.profiles FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Customers update their own profiles"
ON public.profiles FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NULLIF(NEW.raw_user_meta_data->>'name', ''))
  )
  ON CONFLICT (user_id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_profile
AFTER INSERT OR UPDATE OF email, raw_user_meta_data ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();

INSERT INTO public.profiles (user_id, email, full_name)
SELECT id, email, COALESCE(NULLIF(raw_user_meta_data->>'full_name', ''), NULLIF(raw_user_meta_data->>'name', ''))
FROM auth.users
ON CONFLICT (user_id) DO NOTHING;

CREATE TABLE public.checkout_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  items jsonb NOT NULL,
  subtotal numeric NOT NULL CHECK (subtotal >= 0),
  status text NOT NULL DEFAULT 'started' CHECK (status IN ('started', 'ordered')),
  email_reminder_sent_at timestamptz,
  sms_reminder_sent_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.checkout_reminders TO authenticated;
GRANT UPDATE (items, subtotal, updated_at) ON public.checkout_reminders TO authenticated;
GRANT ALL ON public.checkout_reminders TO service_role;

ALTER TABLE public.checkout_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers and owners read checkout reminders"
ON public.checkout_reminders FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Customers create their own checkout reminders"
ON public.checkout_reminders FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Customers update their own unfinished checkout details"
ON public.checkout_reminders FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()) AND status = 'started')
WITH CHECK (user_id = (select auth.uid()) AND status = 'started');

CREATE INDEX checkout_reminders_user_status_updated_idx
ON public.checkout_reminders (user_id, status, updated_at DESC);
CREATE INDEX checkout_reminders_status_updated_idx
ON public.checkout_reminders (status, updated_at);

ALTER TABLE public.orders ADD COLUMN user_id uuid REFERENCES public.profiles(user_id) ON DELETE SET NULL;
CREATE INDEX orders_user_id_created_idx ON public.orders (user_id, created_at DESC);

UPDATE public.orders AS o
SET user_id = p.user_id
FROM public.profiles AS p
WHERE o.user_id IS NULL AND lower(o.email) = lower(p.email);

COMMENT ON COLUMN public.orders.user_id IS 'Signed-in customer account; null for guest orders.';