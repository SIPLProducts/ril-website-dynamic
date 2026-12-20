-- Run once on the self-hosted database before deploying the renamed Careers UI.
-- This data-only update is NOT automatically applied by deploy.sh or run-migrations.sh.
-- Safe to rerun; custom labels, URLs, order and publication settings stay unchanged.
BEGIN;

UPDATE public.footer_links
SET label = 'Open Positions'
WHERE label = 'Current Positions' AND href = '/current-positions';

UPDATE public.careers_landing_cards
SET title = 'Open Positions'
WHERE title = 'Current Positions' AND href = '/current-positions';

COMMIT;