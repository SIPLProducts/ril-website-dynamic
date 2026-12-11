-- Run once before deploying the updated frontend. Existing footer columns are untouched.
-- Re-running never duplicates a column or restores client-deleted links.
WITH added_column AS (
  INSERT INTO public.footer_columns (title, published, sort_order)
  SELECT 'Sustainability', true, COALESCE(MAX(sort_order), 0) + 1
  FROM public.footer_columns
  HAVING NOT EXISTS (SELECT 1 FROM public.footer_columns WHERE lower(trim(title)) = 'sustainability')
  RETURNING id
), defaults(slug, label, position) AS (
  VALUES ('policies', 'Policies', 1), ('environmental', 'Environmental', 2),
    ('social', 'Social', 3), ('governance', 'Governance', 4),
    ('esg-reporting', 'Sustainability (ESG) Reports', 5), ('esg-rating', 'ESG Rating', 6)
), nav AS (
  SELECT item->>'slug' AS slug, item->>'label' AS label, ordinality AS position
  FROM public.site_settings,
    jsonb_array_elements(CASE WHEN jsonb_typeof(value) = 'array' THEN value ELSE '[]'::jsonb END)
      WITH ORDINALITY AS entries(item, ordinality)
  WHERE key = 'sustainability_nav'
), chosen AS (
  SELECT d.slug, COALESCE(NULLIF(trim(n.label), ''), d.label) AS label,
    ROW_NUMBER() OVER (ORDER BY COALESCE(n.position, 100 + d.position), d.position) AS position
  FROM defaults d
  LEFT JOIN (SELECT DISTINCT ON (slug) slug, label, position FROM nav ORDER BY slug, position) n USING (slug)
)
INSERT INTO public.footer_links (column_id, label, href, new_tab, published, sort_order)
SELECT c.id, d.label, '/esg/' || d.slug, false, true, d.position::integer
FROM added_column c CROSS JOIN chosen d;
