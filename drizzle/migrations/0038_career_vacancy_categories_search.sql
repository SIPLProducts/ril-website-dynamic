ALTER TABLE public.career_vacancies ADD COLUMN IF NOT EXISTS category text;
CREATE INDEX IF NOT EXISTS career_vacancies_public_order_idx ON public.career_vacancies (published, sort_order, id);
CREATE OR REPLACE FUNCTION public.search_career_vacancies(search_text text DEFAULT '', business_unit text DEFAULT '', job_location text DEFAULT '', job_category text DEFAULT '', requested_page integer DEFAULT 1)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
WITH source AS (
 SELECT v.*, coalesce(nullif(btrim(category), ''), 'Other Positions') AS category_name,
 coalesce(nullif(btrim(division), ''), 'Not specified') AS division_name,
 coalesce(nullif(btrim(location), ''), 'Not specified') AS location_name
 FROM public.career_vacancies v WHERE published = true
), matching AS (
 SELECT * FROM source WHERE
 (btrim(search_text) = '' OR strpos(lower(title), lower(btrim(search_text))) > 0 OR strpos(lower(coalesce(nullif(req_id, ''), id::text)), lower(btrim(search_text))) > 0)
 AND (business_unit = '' OR lower(division_name) = lower(business_unit))
 AND (job_location = '' OR lower(location_name) = lower(job_location))
 AND (job_category = '' OR lower(category_name) = lower(job_category))
), totals AS (SELECT count(*) AS total FROM matching), paging AS (
 SELECT total, greatest(1, least(greatest(1, coalesce(requested_page, 1)), ceil(total / 12.0)::integer)) AS page FROM totals
), page_rows AS (
 SELECT matching.* FROM matching ORDER BY sort_order, id LIMIT 12 OFFSET (SELECT (page - 1) * 12 FROM paging)
)
SELECT jsonb_build_object(
 'rows', coalesce((SELECT jsonb_agg(to_jsonb(page_rows) ORDER BY sort_order, id) FROM page_rows), '[]'::jsonb),
 'total', (SELECT total FROM paging), 'page', (SELECT page FROM paging),
 'allTotal', (SELECT count(*) FROM source),
 'categories', coalesce((SELECT jsonb_agg(to_jsonb(g) ORDER BY label) FROM (SELECT lower(category_name) AS value, min(category_name) AS label, count(*) AS count FROM source GROUP BY lower(category_name)) g), '[]'::jsonb),
 'businessUnits', coalesce((SELECT jsonb_agg(to_jsonb(g) ORDER BY label) FROM (SELECT lower(division_name) AS value, min(division_name) AS label FROM source GROUP BY lower(division_name)) g), '[]'::jsonb),
 'locations', coalesce((SELECT jsonb_agg(to_jsonb(g) ORDER BY label) FROM (SELECT lower(location_name) AS value, min(location_name) AS label FROM source GROUP BY lower(location_name)) g), '[]'::jsonb)
);
$$;
REVOKE ALL ON FUNCTION public.search_career_vacancies(text, text, text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_career_vacancies(text, text, text, text, integer) TO anon, authenticated, service_role;