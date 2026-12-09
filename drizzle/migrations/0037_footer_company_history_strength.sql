DO $$
DECLARE cid uuid;
BEGIN
  SELECT id INTO cid FROM public.footer_columns WHERE title = 'Company' ORDER BY sort_order LIMIT 1;
  IF cid IS NULL THEN RETURN; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.footer_links WHERE column_id = cid AND href IN ('/history-milestones','/about/strength-strategies')) THEN
    UPDATE public.footer_links SET sort_order = sort_order + 2 WHERE column_id = cid AND sort_order >= 2;
    INSERT INTO public.footer_links (column_id, label, href, new_tab, published, sort_order) VALUES
      (cid, 'History & Milestones', '/history-milestones', false, true, 2),
      (cid, 'Strength & Strategies', '/about/strength-strategies', false, true, 3);
  END IF;
END $$;