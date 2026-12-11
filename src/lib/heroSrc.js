// The 6 occasion hero JPGs are committed to main (9b3cd71) but cannot be
// pushed to gh-pages through Muse's UTF-8-only connector, so serve them from
// the jsDelivr CDN mirror of main until Gemini deploys the binaries to
// gh-pages — then delete this rewrite and the relative paths just work.
// Used by landing page heroes AND homepage occasion thumbnails/tiles/cards.
// NOTE: @main, not a pinned commit — a pinned SHA 403'd on
// yacht-management.jpg. If the repo ever goes private these break.
//
// BUG FIXED 2026-12-11: Vite rewrites '/media/hero/x.jpg' string literals
// with the deploy base, so at runtime heroImg arrives as
// '/one-marine-miami-staging/media/hero/x.jpg'. The old anchored regex
// (^/media/hero/...) never matched, the rewrite silently no-opped, and
// landing heroes + review highlight cards requested the local path → 404
// on gh-pages → broken-image heroes. Match the filename anywhere in the
// path instead.
const HERO_CDN =
  'https://cdn.jsdelivr.net/gh/Herk88/one-marine-miami-staging@main/public';

export function heroSrc(path) {
  const m = /\/media\/hero\/(birthdays|bachelorettes|sandbar-trips|corporate-events|proposals|yacht-management)\.jpg$/.exec(
    path || ''
  );
  return m ? `${HERO_CDN}/media/hero/${m[1]}.jpg` : path;
}
