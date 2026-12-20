-- Remove the introductory paragraph while preserving the Admin Page intro editor.
UPDATE public.careers_life_content
SET positions_intro = ''
WHERE id = 1;