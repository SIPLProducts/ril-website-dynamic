-- Run once before deploying the Careers badge frontend; safe to rerun.
CREATE TABLE IF NOT EXISTS public.careers_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  alt_text text NOT NULL DEFAULT '',
  image_url text,
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS careers_badges_public_order_idx ON public.careers_badges (published, sort_order, id);
GRANT SELECT ON public.careers_badges TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.careers_badges TO authenticated;
GRANT ALL ON public.careers_badges TO service_role;
ALTER TABLE public.careers_badges ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'careers_badges' AND policyname = 'Public read published badges') THEN
    CREATE POLICY "Public read published badges" ON public.careers_badges FOR SELECT TO anon, authenticated USING (published);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'careers_badges' AND policyname = 'Staff manage badges') THEN
    CREATE POLICY "Staff manage badges" ON public.careers_badges FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
  END IF;
END $$;
