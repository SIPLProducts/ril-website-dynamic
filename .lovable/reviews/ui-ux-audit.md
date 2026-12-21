# Public website UI/UX audit

## Scope
Use L&T as a corporate presentation reference, retaining Ramky colours, content, destinations, Admin editing and business behaviour. No database, API, authentication or deployment changes.

## Evidence collected before changes
Public pages were inspected at 1280, 933 and 390 CSS pixels. No horizontal page overflow was found in the sampled pages. Reviewed Home, five About sections, Subsidiaries, History, Careers, Life at Ramky, Open Positions, Senior Management, Accolades, Media, Contact, Investors, Sustainability and ESG sections. The correct Reports and Rating URLs are `/esg/esg-reporting` and `/esg/esg-rating`; the initial audit also checked two nonexistent shorthand URLs and did not treat those as defects.

L&T's homepage and accessible navigation were read directly. Its grouped business navigation, consistent compact section headings, restrained calls to action and generous whitespace inform this work. Some external media remained unloaded in the reference browser, so no unsupported claim is made about its exact animation timing.

## Confirmed inconsistencies and improvements
- About headings reach 72px while other public page headings range from 30px to 48px. Introduce shared fluid page/hero/section typography without flattening the compact Open Positions layout or numeric ESG charts.
- Home section spacing uses several large 80–112px values. Standardize public section rhythm and limit long headings through balanced wrapping rather than deleting copy.
- Leadership role labels are smaller than 12px. Raise labels to a legible 12px minimum while retaining all names and roles.
- Careers badge imagery reaches 288px high and career-card images grow with screen width. Keep the required full-width badge-over-two-cards arrangement with medium, bounded image sizes.
- Existing card and hero animation styles lack consistent reduced-motion coverage. Add public-only reduced-motion handling and modest progressive scroll/page motion; never conceal content while waiting for JavaScript.
- Landmark projects advance on a timer without a pause control. Add pause/play and reduced-motion support; manual navigation stops automatic rotation.
- The existing full-width menus already work at the audited sizes. Preserve their behaviour, destinations and keyboard controls, adding only restrained opening transitions.
- Add a keyboard skip link and consistent public focus indicators. Do not apply new presentation rules to Admin.

## Verification
Run navigation, recruitment, document, chart and presentation regression tests. Check public pages at desktop/tablet/phone sizes, menu interaction, compact Careers, reduced motion, and unchanged protected Admin. Production remains a separate frontend rebuild/redeployment.
## Results
25 public URLs checked at 1280, 933 and 390 pixels with no horizontal overflow or runtime page errors. Full-width panels for all five main dropdowns and Escape closing passed. Keyboard skip link focuses main content. Reduced-motion mode and project slideshow play/pause/manual stopping passed. Careers images remain at or below 180px in the checked layouts; Admin login has no public enhancements. All 233 tests pass. Independent review found one test-fixture missing export, now corrected. Physical-device, signed-in Admin persistence and production deployment were not exercised.
