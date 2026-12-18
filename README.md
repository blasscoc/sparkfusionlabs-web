# Spark Fusion Labs — `sparkfusionlabs.com`

Official static web presence and Lattice QCD Gauge Field Catalog for **Spark Fusion Labs** *(v0.1 — Under Construction)*.

## Architecture
- **100% Static Read-Only Site (`public/`):** Zero backend runtime, zero database, zero cookies, zero external CDNs or third-party trackers. Self-hosted WOFF2 typography (`Inter`, `JetBrains Mono`).
- **Hardened Container (`Dockerfile` + `nginx.conf`):** Unprivileged `nginxinc/nginx-unprivileged:1.27-alpine` (non-root UID 101), `GET/HEAD` only, `server_tokens off`, strict `Content-Security-Policy` (`default-src 'self'`, zero inline scripts/styles), HSTS preload, `X-Frame-Options: DENY`, `Permissions-Policy`, `COOP/CORP`.
- **DNS & Email Hardening (`sparkfusion-labs` GCP Cloud DNS):** DNSSEC enabled, CAA restricted to `pki.goog` / `letsencrypt.org`, anti-spoofing `SPF -all`, `DMARC p=reject`, null DKIM lock.
- **Keyless CI/CD:** GitHub Actions authenticates to GCP via Workload Identity Federation (OIDC) — zero static service-account JSON keys.

## Updating the Gauge Field Catalog
Edit `public/data/ensembles.json`, open a PR against `main`, and merge — GitHub Actions validates the JSON/HTML/CSP policy and automatically deploys to Cloud Run.
