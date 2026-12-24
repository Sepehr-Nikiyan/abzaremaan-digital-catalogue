# Digital Catalog

Static digital product catalog (vanilla JS, no build step, no dependencies).

## Run locally
    python -m http.server 8080
Then open http://localhost:8080 (ES modules and the service worker do not work from file://).

## Structure
The checked-in `catalog.json` is the initial/offline fallback; production reads public updates from the separate `abzaremaan-catalogue-data` repository. `assets/js/data.js` remains a bundled fallback. The Cloudflare Worker admin backend is maintained and deployed separately from this static site.