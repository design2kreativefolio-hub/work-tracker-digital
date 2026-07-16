# Deploying to your subdomain

This guide assumes **one subdomain** serves everything, e.g.
`tracker.kreativefolio.com` — replace that with your real subdomain
everywhere below (search-and-replace it once you know it).

**How it works:** the Next.js frontend is built as a plain static site
(HTML/CSS/JS — no Node.js server needed to host it) and uploaded to the
subdomain's document root. The Django backend runs as a Python app
mounted on the *same* subdomain. Apache serves static files directly when
they exist, and falls through to Django for anything else (`/api/...`,
`/admin/...`). Same origin, so there's no CORS to fight and no separate
subdomain to manage.

---

## Case A: cPanel has "Setup Python App"

Check cPanel → **Software** → look for **Setup Python App**. On some
hosts (including this one, as deployed for tracker.kreativefolio.com)
this is instead called **Application Manager** — a Phusion Passenger
based tool with a "Register Application" flow that has no explicit
Python-version picker, and no dedicated per-app virtualenv separate from
the account's own Python. Same underlying idea, different UI:

### 1. Put the code in place *before* registering

Unlike the classic "Setup Python App" wizard, this tool expects the
Application Path folder to already contain the app — registering it
before the code exists silently fails to provision anything.

1. Via Terminal: `mkdir -p ~/tracker-backend`
2. Upload `tracker-backend-deploy.zip` (built from `backend/` — see
   the section below) into that folder via File Manager, then
   **Extract** it there, then delete the zip. You should end up with
   `manage.py`, `passenger_wsgi.py`, `requirements.txt`, `accounts/`,
   `config/`, `tracker/`, `api/` directly inside `~/tracker-backend/`.

### 2. Register the application

1. Application Manager → **Register Application**.
2. **Application Name**: `tracker-backend`
3. **Deployment Domain**: your subdomain, e.g. `tracker.kreativefolio.com`
4. **Application Path**: `tracker-backend` (relative to home — matches
   step 1)
5. **Deployment Environment**: **Production**
6. **Don't touch Environment Variables here** — leave it empty and click
   **Add Variable** for nothing. An open/unsaved variable row can make
   the whole form silently fail to submit. Env vars go in a `.env` file
   on disk instead (see below), which the app already reads via
   `python-dotenv`.
7. Click **Deploy**.
8. Back on the Application Manager list, a new **"Ensure dependencies"**
   action appears next to the app — click it. This is the step that
   actually runs `pip install -r requirements.txt` (on this host, using
   the system Python via `/usr/bin/pip install --user`, not a dedicated
   virtualenv — check with `/usr/bin/pip --version` / `python3 --version`
   what you're actually working with; ours was Python 3.9).

**If Python is old (3.9 here) and "Ensure dependencies" fails** with pip
unable to find a matching Django version: your `requirements.txt` is
pinned to a Django line that dropped support for that Python version.
Django 5.0+ requires Python 3.10+; if you're stuck on Python 3.9, pin
`Django>=4.2,<5` instead (4.2 is LTS, supported through April 2026) and
loosen the other pins to ranges rather than exact versions, since a
host's default pip index may lag behind the very latest patch releases.
This project's `requirements.txt` already reflects that constraint.

If "Ensure dependencies" fails for another reason, run the suggested
command directly in Terminal to see the real error (the UI only shows
"failed", not why):
```bash
cd ~/tracker-backend && /usr/bin/pip install --user -r requirements.txt
```

### 3. Configure and migrate

1. Create `.env` in the Application root (via File Manager's "Edit" or
   SFTP) — **do not reuse your local `.env`**, generate fresh values:
   ```bash
   DJANGO_SECRET_KEY=<generate a new 50-char random string>
   DJANGO_DEBUG=False
   DJANGO_ALLOWED_HOSTS=tracker.kreativefolio.com
   CORS_ALLOWED_ORIGINS=https://tracker.kreativefolio.com
   CSRF_TRUSTED_ORIGINS=https://tracker.kreativefolio.com
   MANAGER_INVITE_CODE=<pick a real secret code>
   MARKETER_REFERRAL_CODE=<pick a real secret code>
   FRONTEND_URL=https://tracker.kreativefolio.com

   # Forgot-password emails — ask your host for an SMTP mail account
   # (cPanel → Email Accounts → create e.g. no-reply@kreativefolio.com,
   # then cPanel → Email Accounts → Connect Devices shows the SMTP host/port)
   EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
   EMAIL_HOST=mail.kreativefolio.com
   EMAIL_PORT=587
   EMAIL_HOST_USER=no-reply@kreativefolio.com
   EMAIL_HOST_PASSWORD=<that mailbox's password>
   EMAIL_USE_TLS=True
   DEFAULT_FROM_EMAIL=no-reply@kreativefolio.com
   ```
   Generate a secret key with (using the activated virtualenv):
   ```bash
   python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
   ```
   Without the `EMAIL_*` vars set, "Forgot password" emails silently print
   to the server log instead of being delivered — fine to leave for a
   while, but set them up before real users rely on the feature.
4. Run migrations and collect static files (admin panel CSS):
   ```bash
   python manage.py migrate
   python manage.py collectstatic --noinput
   ```
5. In cPanel's Python App page, click **Restart**.
6. Test it: visit `https://tracker.kreativefolio.com/api/health/` — you
   should see `{"status":"ok"}`. If you get a 500, check the app's error
   log (linked from the Python App page).

### 3. Upload the frontend

On your own machine:

```bash
cd frontend
npm install
npm run build
```

This produces a static site in `frontend/out/`. Upload **the contents of
`out/`** (not the folder itself) into the subdomain's document root — the
same one cPanel showed you in step 1.4 (e.g. `public_html/tracker/`).
The `passenger_wsgi.py`/app files from step 2 should **not** be in this
same document root; only the built frontend files go there. If cPanel
put your Python app's static-file serving into that exact document root
too, that's fine — Apache/Passenger serves whichever exists first
(static file wins, falls through to Django otherwise).

Visit `https://tracker.kreativefolio.com/login/` — you should see the
login page, and registering should work end-to-end.

---

## Case B: No "Setup Python App" available

Some shared hosting genuinely can't run a persistent Python/WSGI process.
In that case, split the two pieces:

- **Frontend**: still just static files — upload `frontend/out/` to your
  subdomain's document root exactly as in Case A step 3. This part works
  on *any* web host, no change needed.
- **Backend**: needs somewhere that can run Python. Cheapest reliable
  options: [Railway](https://railway.app) or [Render](https://render.com)
  free/low-cost tiers — both auto-deploy a Django app from a Git repo in
  a few clicks, no server management. Use a **second** subdomain for it
  (e.g. `tracker-api.kreativefolio.com`, pointed via CNAME to whatever
  hostname Railway/Render gives you), since those platforms don't share
  your cPanel's subdomain.
  - If you go this route, set `frontend/.env.production`'s
    `NEXT_PUBLIC_API_URL=https://tracker-api.kreativefolio.com` (not
    empty) before running `npm run build`, and set the backend's
    `CORS_ALLOWED_ORIGINS`/`CSRF_TRUSTED_ORIGINS` to
    `https://tracker.kreativefolio.com` (the frontend's origin) instead
    of itself.
  - Say the word if you end up here — the exact steps differ enough from
    Case A that it's worth walking through together rather than guessing.

---

## DNS

If the subdomain was created through cPanel's own **Subdomains** tool and
your domain's nameservers already point at this hosting account, DNS is
usually automatic — no separate record needed.

If your DNS lives elsewhere (Cloudflare, GoDaddy, etc.) and the subdomain
isn't resolving, add either:
- **A record**: `tracker` → your server's IP address (find it in cPanel's
  home page, "Shared IP Address" or similar), or
- **CNAME record**: `tracker` → your main domain (only if your host says
  to do it this way — check their docs, this varies by host).

## SSL

cPanel almost always includes free **AutoSSL** (Let's Encrypt) — check
**SSL/TLS Status** in cPanel and make sure it's issued a certificate for
the subdomain. It usually runs automatically within a few hours of the
subdomain existing with correct DNS.

---

## After it's live

- Register the first account as **Manager** using your real
  `MANAGER_INVITE_CODE` from the production `.env` — this is your admin
  account.
- Delete/rotate the demo invite codes (`KFMAN%8594@` /
  `KFMARK7328$` from local dev) if they ever ended up in production —
  they shouldn't be reused as real production secrets.
- Redeploying after future code changes: re-run `npm run build` and
  re-upload `out/` for frontend changes; for backend changes, upload the
  changed files, re-run `pip install -r requirements.txt` if
  dependencies changed, `python manage.py migrate` if models changed,
  then **Restart** the app in cPanel's Python App page.

## Troubleshooting

- **500 error on any `/api/...` page**: check the Python app's error log
  in cPanel. Usually a missing env var or `pip install` that didn't run
  inside the right virtualenv.
- **Login/register does nothing, console shows a CORS or Network error**:
  `NEXT_PUBLIC_API_URL` was baked into the frontend build incorrectly —
  confirm `frontend/.env.production` has `NEXT_PUBLIC_API_URL=` (empty)
  for the single-subdomain setup, then rebuild.
- **Static frontend pages 404 on direct visit/refresh** (e.g.
  `/dashboard/` works via clicking around but 404s on reload): confirm
  you uploaded `out/dashboard/index.html` (not just `out/dashboard.html`)
  — `trailingSlash: true` in `next.config.ts` is what makes this line up
  with Apache's default directory-index behavior.
- **Django admin at `/admin/` looks unstyled**: `collectstatic` wasn't
  run, or ran in the wrong virtualenv. Re-run step 2.4.
