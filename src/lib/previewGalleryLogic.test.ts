import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PREVIEW_STATE,
  buildCloseButtonLabel,
  buildPlayButtonLabel,
  closeImageLightbox,
  closeVideoPreview,
  filterVideoPreviews,
  getFeaturedPreviews,
  getPreviewCategories,
  openImageLightbox,
  openVideoPreview,
} from './previewGalleryLogic.ts';
import { SITE_CONFIG, formatNaira } from '../config/siteConfig.ts';

test('preview state enforces strictly one active video or lightbox preview at a time', () => {
  const s1 = openVideoPreview(INITIAL_PREVIEW_STATE, 'flight-305');
  assert.deepEqual(s1, { activeVideoId: 'flight-305', lightboxOpen: false });

  // Opening second clip closes first clip automatically
  const s2 = openVideoPreview(s1, 'born-in-lore');
  assert.deepEqual(s2, { activeVideoId: 'born-in-lore', lightboxOpen: false });

  // Opening image lightbox pauses/closes active video
  const s3 = openImageLightbox();
  assert.deepEqual(s3, { activeVideoId: null, lightboxOpen: true });

  // Closing image lightbox returns cleanly to idle state
  const s4 = closeImageLightbox(s3);
  assert.deepEqual(s4, INITIAL_PREVIEW_STATE);

  // Closing a non-matching video ID leaves the currently active video untouched
  const s5 = closeVideoPreview(s2, 'flight-305');
  assert.deepEqual(s5, s2);

  // Closing the active video returns cleanly to idle state
  const s6 = closeVideoPreview(s2, 'born-in-lore');
  assert.deepEqual(s6, INITIAL_PREVIEW_STATE);
});

test('accessible play and close labels match required naming format', () => {
  assert.equal(buildPlayButtonLabel('Flight 305'), 'Play Flight 305 preview');
  assert.equal(buildPlayButtonLabel('Born in Lore'), 'Play Born in Lore preview');
  assert.equal(buildPlayButtonLabel('The Masculine Lab'), 'Play The Masculine Lab preview');
  assert.equal(buildPlayButtonLabel('Side Character'), 'Play Side Character preview');
  assert.equal(buildCloseButtonLabel('Flight 305'), 'Close Flight 305 preview');
});

test('catalog helpers return 4 featured previews, real categories, search results, and empty state', () => {
  const videos = SITE_CONFIG.previews.videos;
  assert.equal(videos.length, 5);

  const uniqueVideoPaths = new Set(videos.map((v) => v.videoSrc));
  assert.equal(uniqueVideoPaths.size, 5);

  const featured = getFeaturedPreviews(videos);
  assert.equal(featured.length, 4);

  const categories = getPreviewCategories(videos);
  assert.equal(categories[0], 'All');
  assert.ok(categories.includes('Animated Lore'));
  assert.ok(categories.includes('Motion Graphics'));
  assert.ok(categories.includes('Cartoon Breakdown'));

  const loreOnly = filterVideoPreviews(videos, 'Animated Lore', '');
  assert.equal(loreOnly.length, 1);
  assert.equal(loreOnly[0].id, 'born-in-lore');

  const searchMatches = filterVideoPreviews(videos, 'All', '60fps');
  assert.equal(searchMatches.length, 1);
  assert.equal(searchMatches[0].id, 'side-character');

  const noResults = filterVideoPreviews(videos, 'All', 'nonexistent-style-xyz');
  assert.equal(noResults.length, 0);
});

test('SITE_CONFIG matches redesigned navigation, 3-step workflow, honest reference wording, and config-driven pricing', () => {
  assert.deepEqual(
    SITE_CONFIG.navigation.map((n) => n.href),
    ['#styles', '#how-it-works', '#pricing', '#faq']
  );

  assert.equal(SITE_CONFIG.howItWorks.length, 3);
  assert.deepEqual(
    SITE_CONFIG.howItWorks.map((s) => s.title),
    ['Bring a script or voice-over', 'Review the scenes', 'Export the video']
  );

  assert.ok(
    SITE_CONFIG.features.some((item) =>
      item.title.toLowerCase().includes('original visual direction from an authorized reference')
    ),
    'features must use the honest authorized-reference wording'
  );
  assert.ok(
    SITE_CONFIG.features.every((item) => !item.title.toLowerCase().includes('replicate any')),
    'features must not promise to replicate any style'
  );

  // Prices come from config, not duplicated hard-coded literals
  assert.equal(SITE_CONFIG.pricing.plans.pc.priceNgn, 30000);
  assert.equal(SITE_CONFIG.pricing.plans.mobile.priceNgn, 15000);
  assert.equal(
    SITE_CONFIG.pricing.plans.pc.ctaLabel,
    `Get PC Studio — ${formatNaira(SITE_CONFIG.pricing.plans.pc.priceNgn)}`
  );
  assert.equal(
    SITE_CONFIG.pricing.plans.mobile.ctaLabel,
    `Get Mobile Edition — ${formatNaira(SITE_CONFIG.pricing.plans.mobile.priceNgn)}`
  );
});
