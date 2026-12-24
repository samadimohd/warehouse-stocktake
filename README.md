# جرد المستودع بالصور / Warehouse photo stocktake

تطبيق ويب للجوال: مسح باركود المادة، ثم اسمها وكودها، ثم صورتها وعددها، ثم تصدير Excel فيه الصور.

A static phone web app: scan a barcode, confirm the material, photograph it, enter the quantity, export an Excel sheet with embedded photos.

- `index.html`, `style.css`, `app.js`: the page.
- `i18n.js`: Arabic and English interface text; the header button switches language and direction.
- `store.js`: storage. Uses the claude.ai artifact database when it runs as an artifact, otherwise IndexedDB on the device.
- `vendor/`: ZXing 0.21.3 (barcodes, Apache-2.0; same rewrite), ExcelJS 4.4.0 (writes the workbook, MIT), SheetJS 0.18.5 (reads the materials list, Apache-2.0; raw control characters rewritten as escapes). SheetJS 0.18.5 has known advisories for malicious files, so open only your own exports with it.

Run locally with `python3 -m http.server`. Phones need HTTPS for the live camera; without it, the page reads barcodes from photos.

## Hosting

Upload the site files to any static HTTPS host. `manifest.webmanifest` and `sw.js` let phones install the page and use it offline. There, each phone keeps its own items; the site itself holds no stock data. When you change a file, raise the number in `NAME` in `sw.js`.
