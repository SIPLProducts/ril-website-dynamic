-- Apply before deploying Contact Us. Safe to rerun; no addresses or office claims are prefilled.
CREATE TABLE IF NOT EXISTS public.contact_offices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  office_type text NOT NULL DEFAULT 'Registered Office',
  address text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  fax text NOT NULL DEFAULT '',
  details text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS contact_offices_public_order_idx ON public.contact_offices (published, sort_order, id);
GRANT SELECT ON public.contact_offices TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contact_offices TO authenticated;
GRANT ALL ON public.contact_offices TO service_role;
ALTER TABLE public.contact_offices ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_offices' AND policyname='Published offices') THEN
    CREATE POLICY "Published offices" ON public.contact_offices FOR SELECT TO anon USING (published AND btrim(title) <> '' AND btrim(address) <> '');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_offices' AND policyname='Staff read offices') THEN
    CREATE POLICY "Staff read offices" ON public.contact_offices FOR SELECT TO authenticated USING ((published AND btrim(title) <> '' AND btrim(address) <> '') OR (select public.is_staff((select auth.uid()))));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_offices' AND policyname='Staff add offices') THEN
    CREATE POLICY "Staff add offices" ON public.contact_offices FOR INSERT TO authenticated WITH CHECK ((select public.is_staff((select auth.uid()))));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_offices' AND policyname='Staff edit offices') THEN
    CREATE POLICY "Staff edit offices" ON public.contact_offices FOR UPDATE TO authenticated USING ((select public.is_staff((select auth.uid())))) WITH CHECK ((select public.is_staff((select auth.uid()))));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_offices' AND policyname='Staff delete offices') THEN
    CREATE POLICY "Staff delete offices" ON public.contact_offices FOR DELETE TO authenticated USING ((select public.is_staff((select auth.uid()))));
  END IF;
END $$;
