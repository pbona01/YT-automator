import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PREVIEW_STATE,
  buildCloseButtonLabel,
  buildPlayButtonLabel,
  closeImageLightbox,
  closeVideoPreview,
  openImageLightbox,
  openVideoPreview,
} from './previewGalleryLogic.ts';
import { SITE_CONFIG, formatNaira } from '../config/siteConfig.ts';

test('preview state enforces strictly one active video or lightbox preview at a time', () => {
  const s1 = openVideoPreview(INITIAL_PREVIEW_STATE, 'flight-305');
  assert.deepEqual(s1, { activeVideoId: 'flight-305', lightboxOpen: false });

  // Opening second clip closes first clip automatically
  const s2 = openVideoPreview(s1, 'iron-chronicle');
  assert.deepEqual(s2, { activeVideoId: 'iron-chronicle', lightboxOpen: false });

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
  const s6 = closeVideoPreview(s2, 'iron-chronicle');
  assert.deepEqual(s6, INITIAL_PREVIEW_STATE);
});

test('accessible play and close labels match required naming format', () => {
  assert.equal(buildPlayButtonLabel('Flight 305'), 'Play Flight 305 preview');
  assert.equal(buildPlayButtonLabel('The Iron Chronicle'), 'Play The Iron Chronicle preview');
  assert.equal(buildCloseButtonLabel('Flight 305'), 'Close Flight 305 preview');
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

  // Only verified real MP4 previews are listed (no fake padding)
  assert.equal(SITE_CONFIG.previews.videos.length, 2);
  const videoPaths = new Set(SITE_CONFIG.previews.videos.map((v) => v.videoSrc));
  assert.equal(videoPaths.size, 2);
});
