-- Remove the "Whistle Blower Policy" card from Composition of Board Committees (Investors > Corporate Governance > Board & Committees).
-- The policy stays available under Corporate Governance > Policies.
delete from public.esg_items
where page_slug = 'board-committees' and kind = 'governance_item' and title = 'Whistle Blower Policy';
