# Order Up

## Deploy
1. Push these files to a GitHub repo (keep `api/` as a folder, `package.json` at the top level).
2. In Vercel: Add New > Project > import the repo > Deploy (no settings to change).
3. In the project: Storage (or Marketplace) > add **Upstash for Redis** (free plan) > connect it to this project.
4. Deployments > latest > Redeploy.

## Use
- iPad: open `https://YOUR-APP.vercel.app/screen`, turn sound on, show the QR code.
- Phones: scan the code.
- Change quick-pick items in `menu.js`.

## Notes
- No login: anyone with the link can order, and anyone who opens `/screen` can complete orders.
- The screen checks for orders every 2.5 seconds. Close it when not in use to save free-plan quota.
- Orders are deleted after 7 days with no new orders.
