import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_CONFIG, formatNaira } from '../config/siteConfig';
import {
  INITIAL_PREVIEW_STATE,
  buildCloseButtonLabel,
  buildPlayButtonLabel,
  closeImageLightbox,
  closeVideoPreview,
  openImageLightbox,
  openVideoPreview,
} from './previewGalleryLogic';

test('preview state enforces strictly one active video or lightbox preview at a time', () => {
  let state = INITIAL_PREVIEW_STATE;
  assert.equal(state.activeVideoId, null);
  assert.equal(state.lightboxOpen, false);

  state = openVideoPreview(state, 'flight-305');
  assert.equal(state.activeVideoId, 'flight-305');
  assert.equal(state.lightboxOpen, false);

  // Opening a second clip closes the first clip automatically
  state = openVideoPreview(state, 'iron-chronicle');
  assert.equal(state.activeVideoId, 'iron-chronicle');
  assert.equal(state.lightboxOpen, false);

  // Closing a non-active id leaves the active clip untouched
  state = closeVideoPreview(state, 'flight-305');
  assert.equal(state.activeVideoId, 'iron-chronicle');

  // Opening image lightbox pauses/closes the open video preview
  state = openImageLightbox();
  assert.equal(state.activeVideoId, null);
  assert.equal(state.lightboxOpen, true);

  // Closing lightbox returns to idle state
  state = closeImageLightbox(state);
  assert.equal(state.activeVideoId, null);
  assert.equal(state.lightboxOpen, false);
});

test('accessible play and close labels match required naming format', () => {
  assert.equal(buildPlayButtonLabel('Flight 305'), 'Play Flight 305 preview');
  assert.equal(buildCloseButtonLabel('Flight 305'), 'Close Flight 305 preview');
  assert.equal(buildPlayButtonLabel('The Iron Chronicle'), 'Play The Iron Chronicle preview');
});

test('SITE_CONFIG has 3 workflow steps, honest reference wording, and config-driven pricing', () => {
  assert.equal(SITE_CONFIG.howItWorks.length, 3);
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

  // Ensure broad "replicate any style" claim has been replaced
  const allFeatureTitles = SITE_CONFIG.features.map((f) => f.title.toLowerCase()).join(' ');
  assert.ok(!allFeatureTitles.includes('replicate any'));
  assert.ok(allFeatureTitles.includes('authorized reference'));

  // Ensure verified video showcase items are unique real MP4s (no fake padding)
  const videoSrcs = SITE_CONFIG.previews.videos.map((v) => v.videoSrc);
  assert.equal(videoSrcs.length, 2);
  assert.equal(new Set(videoSrcs).size, 2);
});
