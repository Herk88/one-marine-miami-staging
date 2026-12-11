// Deferred image loading (round 4 — iOS decoded-image memory).
//
// The homepage used to decode ~35 full-size photos at load (~150–200 MB of
// decoded bitmaps) plus an autoplaying hero video. On iPhone (Safari and the
// in-app WKWebView) that exceeds the decoded-image memory budget: tiles,
// fleet cards, add-ons and landing heroes paint as solid black voids, and
// the checkout drawer panel never rasterizes. The same files in the same
// markup paint fine on a light page (test-paint.html), and desktop has no
// such budget — so the fix is to decode far fewer images up front.
//
// Images below the fold ship with data-src instead of src. This observer
// promotes data-src -> src only when the image nears the viewport (vertical
// scroll AND horizontal rail position both count), so at any moment only a
// handful of photos are decoded. loading="lazy" + decoding="async" on the
// tags are a backup for browsers that prefetch gated images once promoted.

let observer = null;

function promote(img) {
  const src = img.dataset.src;
  if (src) {
    img.src = src;
    img.removeAttribute('data-src');
  }
}

function getObserver() {
  if (typeof IntersectionObserver === 'undefined') return null;
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            promote(entry.target);
          }
        });
      },
      // Start loading well before the image scrolls/swipes into view
      // (600px, 2026-12-11 audit: 240px left black voids on phones).
      { rootMargin: '600px' }
    );
  }
  return observer;
}

// Observe every not-yet-loaded gated image under `root`. Safe to call after
// every re-render: already-promoted images no longer carry data-src.
export function gateImages(root = document) {
  const io = getObserver();
  root.querySelectorAll('img[data-src]').forEach((img) => {
    if (io) io.observe(img);
    else promote(img);
  });
}
