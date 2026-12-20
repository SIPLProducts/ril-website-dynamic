# RIL Website – Self-Hosted Deployment (server 10.200.1.8, public IP 38.31.132.10)

## What runs where
| Folder on server | What it is | Port |
|---|---|---|
| `/apps/website/ril-website/frontend` | Website + `/admin` portal (one Node app, run by PM2) | 3000 (internal) |
| `/apps/website/ril-website/backend/supabase` | Supabase in Docker: database, admin logins/User Management, uploaded files | 8000 (internal only) |
| `/apps/website/ril-website/nginx` | Nginx config: public HTTPS entry | 443 (+80 redirect) |

There is no separate Node "backend": the app's server code is inside `dist/server`. Supabase is the backend.

```text
Visitor -> https://ril.siplproducts.com (443) -> Nginx
   /rest /auth /storage /realtime  -> Supabase (127.0.0.1:8000)
   everything else (site + /admin) -> Node app (127.0.0.1:3000) -> Supabase
```

## Step 0 – Server prerequisites (already done: Node 22, npm, PM2, Nginx)
Install Docker (HTTPS only, works with your firewall):
```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER   # log out and back in
docker compose version
```

## Step 1 – Copy this `deploy/` folder to the server
```bash
sudo mkdir -p /apps/website/ril-website/{frontend,backend,nginx}
# WinSCP: deploy/frontend/* -> frontend/, deploy/backend/supabase -> backend/, deploy/nginx/* -> nginx/
```

## Step 2 – Start Supabase (backend)
```bash
cd /apps/website/ril-website/backend/supabase
sudo bash install-supabase.sh
```
It downloads Supabase, creates passwords/keys, starts Docker, loads all tables (`sql/01_schema.sql`) and the private file bucket (`sql/02_storage.sql`). **Save the printed Studio username, password, ANON_KEY and SERVICE_ROLE_KEY.**

Open Studio from inside the office network: `http://10.200.1.8:8000` and log in with that username/password.

## Step 3 – Create the Super Admin
1. Studio → Authentication → Users → Add user (your email + password, Auto confirm ON).
2. Studio → SQL Editor → paste `sql/03_super_admin.sql` (change email/name) → Run.

## Step 4 – Build on your laptop
```bash
git pull
npm install
cp deploy/frontend/.env.example .env     # paste ANON_KEY into VITE_SUPABASE_PUBLISHABLE_KEY
npm run build                            # creates dist/
tar -czf ril-dist.tar.gz dist
```
Upload `ril-dist.tar.gz` to `/apps/website/ril-website/frontend/`.

## Step 5 – Start the website
```bash
cd /apps/website/ril-website/frontend
cp .env.example .env && nano .env        # paste ANON_KEY and SERVICE_ROLE_KEY
bash deploy.sh                           # unpacks dist, installs mail library, starts PM2
pm2 startup                              # run the command it prints, so it restarts after reboot
curl -I http://127.0.0.1:3000            # should show 200
```

## Step 6 – Nginx + SSL
```bash
sudo cp /apps/website/ril-website/nginx/ril.conf /etc/nginx/sites-available/ril
sudo ln -sf /etc/nginx/sites-available/ril /etc/nginx/sites-enabled/ril
sudo rm -f /etc/nginx/sites-enabled/default
# First SSL certificate (needs DNS ril.siplproducts.com -> 38.31.132.10 and port 80 open):
sudo certbot certonly --webroot -w /var/www/html -d ril.siplproducts.com
sudo nginx -t && sudo systemctl reload nginx
```
If port 80 can't be opened, ask IT for a company SSL certificate and put its paths in `ril.conf`.

## Step 7 – Email (OTP, password reset, careers applications)
Admin → Email Configuration: enter your company SMTP host/port/user/password → Send test → Save.

## Updating the site later
Laptop: `npm run build && tar -czf ril-dist.tar.gz dist` → upload → server: `bash deploy.sh`.
`deploy.sh` also grants Nginx read/traverse access to `dist/` and its parent folders, so images and PDFs keep working after every deployment.

### Self-contained images and logos
The repository includes actual built-in images and video in `src/assets/self-hosted/`. On self-hosted builds, image pointer imports resolve to real local files through Vite; no Lovable address is used by those imports. After a successful build, legacy database and seed image paths are copied from these files into `dist/public/__l5e/` without internet access. The old paths are retained only for compatibility; Nginx serves actual files locally, not a Lovable proxy. Missing images stop the build instead of producing an incomplete release. Existing PDFs retain separate build-time downloads because some exceed the repository's per-file size limit; the workstation needs internet for those documents, but deployed images need no Lovable connection.

1. Pull the latest source including `src/assets/self-hosted/`, then run `npm install` and `npm run build` on your workstation.
2. Package the **entire** `dist/` directory (including `dist/public/__l5e/` and `dist/public/assets/`) and upload it; do not deploy only the JavaScript files.
3. Run the existing `bash deploy.sh` on the client server. In each active Nginx server block (HTTP/HTTPS and any domain-specific block), `/__l5e/` must serve `frontend/dist/public` locally using the block in `deploy/nginx/ril.conf`, not proxy to Lovable. Keep the existing certificate, domain, backend and admin restrictions unchanged; run `sudo nginx -t` before reloading.
4. Hard-refresh and check header/footer logos, ESG page photos, and an existing document on the private IP, public IP and client domain. Check that image responses have an image content type, not HTML.

This does not transfer admin-uploaded files from another installation. Those still require their bytes in the client's private storage and continue to use same-origin `/files/` URLs with the existing privacy checks. No database migration is needed for this packaging fix.

### Uploaded-image update
Rebuild and deploy the latest website code; no SQL migration is needed for this update. Published uploaded images and documents now use `/files/<path>` on the visitor's current address. Nginx must proxy `/files/` to the Node website (port 3000), like other website requests, without rewriting or redirecting it to port 8000. The website's server-only backend URL and service key must point to the self-hosted backend. Existing uploaded bytes must already be present there; this update does not copy missing files between installations. Private resumes and unpublished uploads remain inaccessible from this public endpoint. This does not remove browser certificate warnings when accessing HTTPS through an IP not covered by the certificate.

## Firewall checklist for IT
- Inbound 443 (and 80 for SSL renewal) from internet → 38.31.132.10 → 10.200.1.8
- Port 8000 and 3000: internal only, never public
- Outbound 443 for Docker image download (already open)

## Moving existing data (optional)
The self-hosted database starts empty. Ask us to export current content from Lovable Cloud as SQL and run it in Studio → SQL Editor.

---
## UPDATE: Port 443 only, IP only (no domain), /admin internal only
Replaces the Nginx/SSL steps above.
```bash
# 1. Database tables (after Supabase is running; create your user in Studio first for 03_super_admin.sql)
cd /apps/website/ril-website/backend/supabase && sudo bash run-migrations.sh
# 2. Backend .env (supabase-src/docker/.env): set
#    SITE_URL=https://38.31.132.10  API_EXTERNAL_URL=https://38.31.132.10  SUPABASE_PUBLIC_URL=https://38.31.132.10
#    then: cd supabase-src/docker && sudo docker compose up -d
# 3. Certificate + Nginx
cd /apps/website/ril-website/nginx && sudo bash make-selfsigned-cert.sh
sudo cp ril.conf /etc/nginx/sites-available/ril-website
sudo ln -sf /etc/nginx/sites-available/ril-website /etc/nginx/sites-enabled/ril-website
sudo rm -f /etc/nginx/sites-enabled/default /etc/nginx/sites-enabled/ril
sudo nginx -t && sudo systemctl reload nginx
```
- Public website: https://38.31.132.10
- Admin (office only): https://10.200.1.8/admin — from the internet /admin returns 403.
- Frontend .env: VITE_SUPABASE_URL=https://38.31.132.10 (rebuild dist after changing).
- Self-signed certificate: browsers show a one-time "Not secure" warning; click Advanced → Proceed.
- IT: open only inbound 443 → 38.31.132.10 → 10.200.1.8. Ports 80, 3000, 8000 stay closed.

### Sustainability footer upgrade
Before deploying this frontend, run `deploy/backend/supabase/sql/41_footer_sustainability.sql` once against the self-hosted database. It creates the editable Sustainability column and six links only if that column is absent, preserving saved Website navigation names/order. Existing columns and publication choices are untouched; re-running cannot restore deleted links. This SQL is not automatically applied by `deploy.sh` or `run-migrations.sh`. Then rebuild and deploy as usual. Manage all footer columns in Admin → Footer → Link Columns; Website settings → Sustainability nav still controls the header and page tabs independently. No storage transfer or permission change is involved.

### Open Positions browsing upgrade
Run `deploy/backend/supabase/sql/43_career_vacancy_categories_search.sql` once in the self-hosted database **before** rebuilding and deploying the frontend. It adds the optional category to existing vacancies and the public, publication-filtered search function, with the same existing access rules. This SQL is not applied by `deploy.sh` or `run-migrations.sh`; re-running it is safe. No jobs, application records, files or publication choices are changed. In Admin → Careers → Open Positions, edit each vacancy’s Category; enter a custom name or choose a suggestion. Blank categories appear under Other Positions, and only categories with published vacancy records appear on the public page. Counts represent job listings, not assumed employee headcounts. Recruitment flyers keep their separate existing application actions and are not included in vacancy counts or filters.

To remove the Open Positions introductory paragraph on an existing self-hosted site, clear **Admin → Careers → Open Positions → Page intro** and save, or run `deploy/backend/supabase/sql/44_clear_open_positions_intro.sql` once in that site's database. Do not rerun it after deliberately adding new intro text. This is a content update, not a schema migration, and frontend deployment alone does not clear saved text. The Admin editor remains available.


### Careers employer badges upgrade
Run `deploy/backend/supabase/sql/45_careers_badges.sql` in the self-hosted database before rebuilding and deploying the frontend. It adds the badge content table and publication/staff access rules; it is safe to rerun and is not applied by `deploy.sh` or `run-migrations.sh`. No existing cards, vacancies or applications change. In **Admin → Careers → Careers Page → Employer badges**, add/upload, edit, reorder, hide or delete a badge. All live badges with images appear on the left; the existing cards occupy the right side on desktop, and sections stack on phones/tablets. Without a live badge image, cards use the full width. Badge files use the existing private upload bucket and exact same-origin public file checks; unpublished badges remain private. No badges or accreditation claims are prefilled.

### Contact Us offices upgrade
Run `deploy/backend/supabase/sql/46_contact_offices.sql` once in the self-hosted database **before** rebuilding and deploying the frontend. It is safe to rerun and is not applied automatically by `deploy.sh` or `run-migrations.sh`. Hosted and self-hosted access rules match: visitors see only published offices with a title and address; active staff can maintain all records. No office addresses or accreditation claims are prefilled.

Use **Admin → Footer → Contact & About → Office locations → Add office** to add the Head Office and the Mumbai, Dubai and Lucknow offices (or additional offices). Enter title, city, office type, address, one phone number per line, email, optional fax and extra details. Save with Live enabled to publish, use arrows to reorder, and hide or delete as needed. The header Contact button now opens `/contact`; existing `/#contact` destinations still reach the footer, whose published office section uses the same office records. Contact Us is also available in the Footer link picker. No media transfer or Nginx rule change is required.
