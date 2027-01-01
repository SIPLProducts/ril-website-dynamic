# Simplify main-site Sustainability navigation

## Requested result
Keep **Sustainability** in the main navigation as a direct link that opens its standalone page in a new browser tab. Remove its dropdown and submenu arrow from the main website, because its topics already have their own navigation in the separate section.

## Confirmed current structure
- SiteHeader renders Sustainability through HeaderDropdown on desktop, with the ESG topics as its children.
- The main-site mobile menu also lists these ESG topics under Sustainability.
- SectionHeader separately renders Sustainability’s topic navigation using the existing Admin-managed settings.
- The screenshots show the main-site dropdown and the separate Sustainability header.

## Changes
1. Replace only the main-site desktop Sustainability dropdown with a direct link to `/sustainability`, preserving its label, menu order, styling and new-tab behaviour. Remove its submenu toggle and hover panel.
2. Make the main-site phone/tablet menu use the same direct link, without nested ESG topic links. Keep menu-close behaviour on selection.
3. Remove imports and calculations from SiteHeader that become unused. Do not modify the shared dropdown implementation or other menu items.
4. Keep the Sustainability section’s navigation, ESG page tabs, Footer links and Admin → Website Settings → Sustainability nav unchanged.

## Verification
- On desktop, hovering Sustainability does not open a panel and no Sustainability submenu button remains.
- Clicking Sustainability opens `/sustainability` in a new tab.
- On phone/tablet, the main-site menu contains the direct Sustainability entry without nested topics.
- The new tab retains all existing Sustainability topic navigation and Main website link.
- Other dropdowns, new-tab destinations and menu ordering still behave as before.
- Run relevant navigation tests and check the latest build result.

## Deployment and scope
Frontend-only change: no SQL, API or Admin changes. Production requires a frontend rebuild and redeployment.

The stock-price request remains pending separately: provider public-display licensing, commercial approval and credentials are needed before live activation. It is not included in this navigation change.
