<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Website architecture
- Serialize each request's QueryClient cache through Router dehydrate/hydrate so public content and images remain identical between server HTML and the first browser render.
- Keep the target TanStack bootstrap and pinned dependencies; import site pages, shared site components, and static content modules from the supplied website to preserve its experience without replacing runtime infrastructure.
- Store imported binary media as Lovable asset pointers; keep the favicon as a real public file so browser icons resolve.

## Admin & dynamic content
- Mount the notification host once in the root layout; contact feedback shows inline validation and distinguishes saved enquiries from emailed notifications so failures cannot appear silent or claim email delivery.
- Paginate only Regulation 46 after existing document filtering and sorting using the browser-safe investor pagination helper; this keeps other investor lists and link resolution unchanged.
- Shared image display controls reuse `site_settings.accolade_images` with namespaced `media:` keys normalized to same-origin references; legacy award-ID entries remain intact, and optimistic timestamp checks prevent concurrent edits from replacing each other.
- Investor Relations documents and contacts live in the database (`ir_documents` keyed by `section_key` = `category/subTab[/child]`, `ir_contacts`); the tab structure stays in `src/lib/investor-relations.ts` so layouts stay code-controlled while content is admin-editable.
- Regulation 46 policy actions resolve explicit PDFs or the latest published matching Corporate Governance policy and otherwise preserve the disclosure's configured same-site page link; do not copy URLs into a second store, guess related policies, or expose sample PDFs, so admin replacements remain current without changing other document viewers.
- Familiarization entries reuse the investor document editor and description field with optional attachments; render formatted text safely and bypass topic-based redirects in this tab so its uploaded files open rather than navigate back to another section.
- Investor Relations cards route to another sub-page only through the `LINKS` table in `src/routes/investors.tsx`, and never when that table's target is the tab the visitor is already reading; such a card opens the document viewer instead, so no card can offer a link that goes nowhere.
- Board committee presentation nests initially collapsed, single-open committee accordions inside a collapsed Composition accordion, using existing published governance rows, member grids, sanitized rich text and optional document actions; this contains long lists without a second member store.
- The admin portal lives at `/admin` (client-only, noindex, never linked from the public site). Staff = `admin` or `super_admin` in `user_roles` plus an active `admin_profiles` row; RLS uses `is_staff`/`is_super_admin`. There is no public sign-up: super admins create accounts through server functions in `src/lib/admin-users.functions.ts`.
- Per-user email OTP is enforced in the login flow: password check, then sign-out, then `signInWithOtp` and `verifyOtp` (because the auth provider has no per-user MFA flag).
- Uploaded files stay in the private `investor-documents` bucket as `storage:<path>`; public reads use stable same-origin `/files/` URLs. The file handler verifies an exact public-content reference using anonymous RLS before privileged storage access, so unpublished uploads and resumes stay private and browser URLs never depend on storage hosts or expiring signatures.
- Admin OTP and reset emails go through SMTP settings in `email_settings` (server-only, service role) via `worker-mailer`, falling back to built-in auth emails when SMTP is off/incomplete; codes/links come from `auth.admin.generateLink` so verification stays native.
- Career submissions persist the application and resume before awaiting email delivery and its status update; reuse the uploaded resume buffer and isolate mail failures so request completion cannot drop automatic notifications or lose applications.
- Sustainability (ESG) page content lives in `esg_pages` + `esg_items` (kind = metric|accordion|governance_item|report); `src/lib/esg-sections.ts` keeps only the tab list and types so tabs stay code-controlled.
- Environmental and Social accordion images use their existing `esg_items.url` field and same-origin file delivery, keeping each image attached to its detail without a second content store.
- Social Inclusion cards show the stored percentages with their own percentage charts; never derive counts from employee totals, which duplicated the Employees chart. Diversity & Inclusion editing reuses the existing accordion row.
- Social KPIs use compact 5/3/2-column grids and a shared hover/tap detail popover that reuses the existing chart renderer and calculations, so all figures, remarks and chart choices remain available without horizontal scrolling.
- Sustainability is a standalone page at `/sustainability` (not a home-page section) with full site navigation and footer, so visitors can move freely to other pages.
- Management people (board/executive/senior) live in `management_people` with profile paragraphs in a `sections` jsonb; `src/lib/management.ts` keeps the group list and section headings so layouts stay code-controlled.

## Self-hosting
- `vite.config.ts` switches nitro to the `node-server` preset with output in `dist/` only outside the Lovable sandbox, so `npm run build` makes a self-hostable Node server (`node dist/server/index.mjs`) while Lovable publishing stays unchanged.
- Self-hosted builds set the browser backend URL to window.location.origin (vite define in vite.config.ts) so private IP, public IP and domain all work; Nginx proxies /auth|rest|storage|realtime/v1 on every port.
- Simple admin-edited page lists (history_milestones, subsidiaries, management_system_items, careers_landing_cards) use the generic HomeListEditor and getPageList reader, with code defaults as fallback, so new list pages need no bespoke admin code.
- Admin-editable site-wide settings (ESG trend data, ESG image overrides, menu order, Sustainability nav, PDF viewer options) live as jsonb rows in `site_settings`, parsed by `src/lib/site-settings.ts` with code defaults as fallback, so a missing or bad row never breaks the site.
- Sustainability Excel samples ("ESG Data" sheet) carry only Section, #, Data point, Unit, FY columns, Change, % change, per-year Source FY columns, Notes, plus drop-down Chart type/Direction/Percentage; # maps to admin card order (legacy Metric ID still honoured) and imports keep existing chart titles/segments, so clients edit a minimal sheet without losing chart settings.
- Environmental charts overlay trend lines on comparison bars and retain a data-backed compliance indicator; Social shares year-wise bar colours and hides summary/source copy while preserving chart choices and stored Excel data.
- Environmental public KPI presentation uses benefit polarity for green reduction indicators, with corporate orange for other changes; numerical sign remains available to admin data editors.
- ESG Rating (NSE) data lives in `site_settings` key `esg_rating`, parsed by `src/lib/esg-rating.ts`; admin uploads read values from the PDF in the browser (pdfjs + `extractRating`) and staff review before saving, so missing fields are never guessed.

- SMTP sends use an 8s connect/greeting timeout and a 25s overall cap (src/lib/send-mail.server.ts) so an unreachable mail server never holds a form open for long.
- ESG trend years may carry optional `segments` (e.g. Men/Women), drawn as grouped bars with a legend in `MetricTrend.tsx`; a trend `title` overrides the default chart heading, so split charts need no separate data store.
- ESG Governance highlights use three groups (Board, Committees, Ethics) derived from existing governance rows (title contains "committee" → Committees); detail topics remain only in In Detail, avoiding duplicated content and a second data store.
- Isolate governance highlight styling in GovernanceHighlights; preserve published content and disclosure behavior.

- Footer columns use footer_columns/footer_links and Footer admin, independent of Website navigation, for client editing.
