<!-- path: instructions.md -->
# Install: Official Results Announcement (popup, result PDF page, roll-number search)

## What is new

- **Popup on the home page**: "Official Results Announcement", with two buttons (View the result, Search by roll number). Shown once per browser; closing it (button, Esc, outside click) is remembered. The header, hero and footer also got a Results link, so it is always reachable.
- **`results.html`**: the official PDF shown in the page (PDF.js, bundled, no CDN, works on phones). Page box, previous/next, zoom, download, and a link to the original on spsc.gov.pk. A link like `results.html#page=29&y=694` opens that page and highlights the row.
- **`results-search.html`**: type a six-digit roll number, get Serial No., Roll No., Name, Domicile and Marks obtained, plus a link that opens the row in the PDF. A roll that is not in the list gets a clear "not in the list" message. `results-search.html?roll=403020` opens a result directly (shareable).
- Works in all five skins, desktop and phone.

## Install

1. Unzip over your repo working copy (new files plus the updated `index.html`). **Keep your own `assets/firebase-config.js`** (not in the zip).
2. No build step. Do not run `build.py` for this (it does not touch `data/results/`).
3. Commit and push. Open the live site in a private window to see the popup.

   ```
   git add -A
   git commit -m "Add official CCE-2026 screening result: popup, PDF viewer, roll search"
   git push
   ```

## Check after deploy

- Home page: popup appears, Esc closes it, a reload does not show it again. To see it again, clear `spsc_rs_pop` in the browser's local storage.
- `results-search.html`: search `403020` (expect Mursal Furqan Kumbhar, Sr. 1571, Rural, 79) and a roll that is not in the list (expect the "not in the list" message).
- `results.html`: pages load as you scroll; the "See this row in the PDF" link from a search result highlights the row.

## Good to know

- The search data (`data/results/cce2026-screening.json`) was read from the scanned PDF by software and checked as described in `data/results/README.md`. The pages say so and point to the PDF and spsc.gov.pk. SPSC's notice also says the Commission may correct the result at any stage.
- Search is by roll number only (exact match), as asked. Names are not searchable on the site; the downloaded PDF has an invisible text layer, so Ctrl+F finds names there.
- PDF.js is Apache-2.0 and listed in `assets/vendor/THIRD_PARTY_NOTICES.md`. The page needs a browser from the last few years (module scripts). Older ones see a message with a direct PDF link.
- If SPSC publishes a corrected list: replace the PDF, regenerate the JSON, and bump `VER` in `assets/js/results-popup.js` to show the popup again.

## Still open from before

- Replace `assets/img/og.jpg` with your generated 1200x630 image before sharing links.
- Run `cleanup.ps1` if you have not, and redeploy `Code.gs` (new version) if you have not.
