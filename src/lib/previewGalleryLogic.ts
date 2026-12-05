import type { VerifiedVideoPreview } from '../config/siteConfig.ts';

export interface PreviewSelectionState {
  activeVideoId: string | null;
  lightboxOpen: boolean;
}

export const INITIAL_PREVIEW_STATE: PreviewSelectionState = {
  activeVideoId: null,
  lightboxOpen: false,
};

/**
 * Guarantees strictly one preview is active at a time:
 * opening a video closes any other open video and any open image lightbox.
 */
export function openVideoPreview(
  _state: PreviewSelectionState,
  videoId: string
): PreviewSelectionState {
  return {
    activeVideoId: videoId,
    lightboxOpen: false,
  };
}

export function closeVideoPreview(
  state: PreviewSelectionState,
  videoId?: string
): PreviewSelectionState {
  if (videoId && state.activeVideoId !== videoId) {
    return state;
  }
  return {
    ...state,
    activeVideoId: null,
  };
}

/**
 * Opening the image lightbox automatically closes any playing inline video preview.
 */
export function openImageLightbox(): PreviewSelectionState {
  return {
    activeVideoId: null,
    lightboxOpen: true,
  };
}

export function closeImageLightbox(state: PreviewSelectionState): PreviewSelectionState {
  return {
    ...state,
    lightboxOpen: false,
  };
}

export function buildPlayButtonLabel(shortTitle: string): string {
  return `Play ${shortTitle} preview`;
}

export function buildCloseButtonLabel(shortTitle: string): string {
  return `Close ${shortTitle} preview`;
}

export function getFeaturedPreviews(
  videos: readonly VerifiedVideoPreview[]
): VerifiedVideoPreview[] {
  return videos.filter((video) => video.featured);
}

export function getPreviewCategories(videos: readonly VerifiedVideoPreview[]): string[] {
  const unique = new Set<string>();
  for (const video of videos) {
    if (video.filterCategory) {
      unique.add(video.filterCategory);
    }
  }
  return ['All', ...Array.from(unique)];
}

export function filterVideoPreviews(
  videos: readonly VerifiedVideoPreview[],
  category: string,
  query: string
): VerifiedVideoPreview[] {
  const normalizedCategory = category.trim();
  const normalizedQuery = query.trim().toLowerCase();

  return videos.filter((video) => {
    const matchesCategory =
      !normalizedCategory ||
      normalizedCategory === 'All' ||
      video.filterCategory === normalizedCategory;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [video.title, video.shortTitle, video.category, video.filterCategory, video.description]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}
