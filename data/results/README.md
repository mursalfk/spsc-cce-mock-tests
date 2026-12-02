<!-- path: data/results/README.md -->
# CCE-2026 Screening Test result

- `CCE2026-Screening-Result.pdf`: the official SPSC list (Public Notice NO.PSC/EXAM (S.S)/2026/514, dated 02.12.2026, 60 pages). The page images are unchanged; an invisible text layer was added so the file is searchable. Original: https://spsc.gov.pk/written-result/Dec2026/Screening_CCE-2026.pdf
- `cce2026-screening.json`: the same list as data, used by `results-search.html`.
  Shape: `{"meta":{...},"rows":[[sr, roll, name, dom, marks, page, y], ...]}`, `dom` is `R` (Rural) or `U` (Urban), `y` is the row centre in permille of the page height (used to highlight the row in the PDF viewer).

The JSON was read from the scanned PDF with two OCR engines, disagreements were settled by reading the page images, and the result was checked for 3,251 contiguous serial numbers, 3,251 unique six-digit roll numbers and marks in non-increasing order. A random sample of 40 rows was re-read against the images with no differences. It can still contain a mistake, which is why the pages say to check the PDF.

To fix a row: edit it in the JSON (keep the order and the `page` and `y` values). To replace the whole result (if SPSC issues a corrected list): replace the PDF, regenerate the JSON, and change `VER` in `assets/js/results-popup.js` so the popup shows again.
