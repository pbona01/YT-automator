export type CheckoutPlanId = 'pc' | 'mobile';

export interface LaunchSlotCounts {
  pcClaimed: number;
  pcTotal: number;
  mobileClaimed: number;
  mobileTotal: number;
}

export interface PricingPlanConfig {
  id: CheckoutPlanId;
  label: string;
  fullTitle: string;
  tagline: string;
  shortLabel: string;
  badge: string;
  regularPriceNgn: number;
  priceNgn: number;
  priceKobo: number;
  paymentTypeLabel: string;
  sheetPlanLabel: string;
  summary: string;
  bestFor: string;
  setupClarification: string;
  ecosystemSummary: string;
  ctaLabel: string;
  includes: string[];
}

export interface VerifiedVideoPreview {
  id: string;
  shortTitle: string;
  title: string;
  category: string;
  filterCategory: string;
  featured: boolean;
  durationLabel: string;
  formatLabel: string;
  description: string;
  videoSrc: string;
  posterSrc: string;
}

export interface VerifiedStillPreview {
  id: string;
  step: string;
  title: string;
  summary: string;
  mediaSrc: string;
  mediaAlt: string;
  caption: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  studioTag: string;
  iconKey:
    | 'script'
    | 'storyboard'
    | 'style'
    | 'clips'
    | 'shorts'
    | 'motion';
}

export interface StepItem {
  number: string;
  label: string;
  title: string;
  description: string;
}

export interface ControlPillar {
  id: string;
  title: string;
  description: string;
  iconKey: 'local' | 'review' | 'styles';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

const PC_REGULAR_PRICE_NGN = 55000;
const PC_PRICE_NGN = 30000;
const MOBILE_REGULAR_PRICE_NGN = 25000;
const MOBILE_PRICE_NGN = 15000;
const OPTIONAL_MONTHLY_NGN = 5000;

export const SITE_CONFIG = {
  brand: {
    name: 'YT Automator',
    community: 'Bene Mentorship',
    communityUrl: 'https://whop.com/benestudio-2',
    footerTagline:
      'Built for creators who want faster workflows without losing creative control.',
    disclaimer:
      'Customers are responsible for their own content rights, footage, voice permissions, accounts, API usage and publishing decisions.',
  },

  pricing: {
    headline: 'One ecosystem. Two ways to create.',
    currency: 'NGN' as const,
    currencySymbol: '₦',
    regularPriceNgn: PC_REGULAR_PRICE_NGN,
    initialPriceNgn: PC_PRICE_NGN,
    initialPriceKobo: PC_PRICE_NGN * 100,
    optionalMonthlyNgn: OPTIONAL_MONTHLY_NGN,
    totalLaunchSlots: 30,
    claimedLaunchSlots: 15,
    mobileTotalLaunchSlots: 20,
    mobileClaimedLaunchSlots: 5,
    paymentTypeLabel: 'Giveaway Price · One-time payment',
    ctaLabel: 'Get access through Bene Mentorship',
    plans: {
      pc: {
        id: 'pc',
        label: 'PC Studio',
        fullTitle: 'YT Automator Studio — Full PC Edition',
        tagline: 'Your complete video-production workspace.',
        shortLabel: 'PC (Windows / Mac)',
        badge: 'Full PC Edition',
        regularPriceNgn: PC_REGULAR_PRICE_NGN,
        priceNgn: PC_PRICE_NGN,
        priceKobo: PC_PRICE_NGN * 100,
        paymentTypeLabel: 'Giveaway Price · One-time payment',
        sheetPlanLabel: `PC Edition — ${formatNaira(PC_PRICE_NGN)} (1-Time)`,
        summary:
          'Build long-form YouTube videos, Shorts, clips, storyboards, motion graphics and custom editing styles from one powerful local studio. Browse all official style previews inside the app, source visuals, edit scenes, review projects, render final MP4s and keep every project safely on your PC.',
        bestFor: 'Best for creators who want the full YT Automator experience.',
        setupClarification:
          'Local Windows 10/11 or macOS workspace — requires one-time setup with a coding agent (Codex, Claude Code, Cursor, or similar).',
        ecosystemSummary:
          'Use PC Studio when you want maximum power, deeper studios and permanent local projects.',
        ctaLabel: `Get PC Studio — ${formatNaira(PC_PRICE_NGN)}`,
        includes: [
          'Full YT Automator studio suite',
          '47 official editing styles and in-app moving previews',
          'Full project, render and asset management',
          'Long-form videos, Shorts, clips and motion design',
          'Deep Style Reaper analysis and saved custom styles',
          'Local project storage and reusable assets',
          'Export to CapCut or Premiere Pro and make edits there',
          'Better control for serious, repeated production',
          'Create images using Google Flow and turn them into one full video',
          'One month of FREE updates & private community access',
        ],
      },
      mobile: {
        id: 'mobile',
        label: 'Mobile Edition',
        fullTitle: 'YT Automator Mobile — Agent Edition',
        tagline: 'Create from your phone with your coding agent.',
        shortLabel: 'Mobile (Antigravity)',
        badge: 'Agent Edition · Phone',
        regularPriceNgn: MOBILE_REGULAR_PRICE_NGN,
        priceNgn: MOBILE_PRICE_NGN,
        priceKobo: MOBILE_PRICE_NGN * 100,
        paymentTypeLabel: 'First 20 People Only · One-time payment',
        sheetPlanLabel: `Mobile Edition — ${formatNaira(MOBILE_PRICE_NGN)} (1-Time)`,
        summary:
          'Open YT Automator Mobile inside Antigravity, browse in-product styles, paste a script or voice-over, approve the plan and let your agent build the video in its workspace. Preview the result, request changes, then download your MP4 and project ZIP to your phone.',
        bestFor: 'Best for quick creation, testing ideas and working anywhere.',
        setupClarification:
          'Runs through Antigravity with your coding agent — not a standalone phone app.',
        ecosystemSummary:
          'Use Mobile when you want to create, review and export from your phone with an AI coding agent.',
        ctaLabel: `Get Mobile Edition — ${formatNaira(MOBILE_PRICE_NGN)}`,
        includes: [
          'Phone-friendly in-product style browser',
          '47 official in-product style previews',
          'Agent-powered video planning and rendering',
          'Build original styles from authorized references',
          'Save personal styles with STYLE.md and SKILL.md',
          'MP4 and project ZIP export',
          'No laptop needed for basic agent-powered creation',
          'One month of FREE updates & private community access',
        ],
      },
    } as Record<CheckoutPlanId, PricingPlanConfig>,
    includes: [
      'Access to all YT Automator features',
      'Installation and setup guidance',
      'One month of FREE updates',
      'One month of FREE private community access',
    ],
    optionalRenewalHeadline: `After the first month, ${formatNaira(OPTIONAL_MONTHLY_NGN)}/month is completely OPTIONAL.`,
    optionalRenewalBody:
      'If you don’t renew, you can still use your existing version of the tool. You just won’t receive new updates or have access to the private community.',
    noCompulsoryMonthlyNote: 'No compulsory monthly payment.',
  },

  navigation: [
    { label: 'Styles', href: '#styles' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'PC vs Mobile', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],

  hero: {
    eyebrow: 'YT AUTOMATOR',
    headline: 'Turn a script or voice-over into a faceless YouTube video.',
    subheadline:
      'Plan your scenes, review or replace visuals, and export a finished MP4.',
    primaryCta: 'See what it creates',
    mobileCta: `Get Mobile Edition — ${formatNaira(MOBILE_PRICE_NGN)}`,
    secondaryCta: 'Compare editions',
    trustLine:
      'PC Studio for Windows and macOS · Mobile Agent Edition runs through Antigravity.',
    media: {
      workspaceScreenshot: '/assets/aistudio/image_ef011d67.webp',
      styleReapingImage: '/assets/aistudio/image_fcf61c16.webp',
      workingVideoImage: '/assets/aistudio/image_4ca10dfa.webp',
      reelVideo: '/assets/aistudio/reel_14a927f7.mp4',
      reelPoster: '/assets/aistudio/reel_poster.webp',
      trueCrimeVideo: '/assets/aistudio/True_Crime_Showcase_8bc0210f.mp4',
      trueCrimePoster: '/assets/aistudio/true_crime_poster.webp',
    },
  },

  previews: {
    eyebrow: 'STYLE LIBRARY',
    headline: 'See what you can make.',
    description: 'Tap a style to watch a real preview.',
    catalogHonestyNote:
      'Five verified MP4 exports are published publicly here. All 47 official style previews are included inside the PC Studio and Mobile Agent workspaces.',
    videos: [
      {
        id: 'flight-305',
        shortTitle: 'Flight 305',
        title: 'Flight 305',
        category: 'True Crime Documentary',
        filterCategory: 'Documentary',
        featured: true,
        durationLabel: '1:09',
        formatLabel: '720p Web Preview',
        description:
          'A complete true crime documentary edit built with YT Automator: archival document motion graphics, scene transitions, synchronized narration, pacing, and clean captions.',
        videoSrc: '/assets/aistudio/True_Crime_Showcase_8bc0210f.mp4',
        posterSrc: '/assets/aistudio/true_crime_poster.webp',
      },
      {
        id: 'born-in-lore',
        shortTitle: 'Born in Lore',
        title: 'Born in Lore',
        category: 'Animated Lore Storytelling',
        filterCategory: 'Animated Lore',
        featured: true,
        durationLabel: '0:55',
        formatLabel: '720p Web Preview',
        description:
          'Character-driven 2D lore storytelling with custom illustrated scenes, chapter cards, animated maps, polaroid reveals, and synced voice-over narration.',
        videoSrc: '/assets/aistudio/shrek_born_in_lore_preview_0ae981fc.mp4',
        posterSrc: '/assets/aistudio/born_in_lore_poster.webp',
      },
      {
        id: 'masculine-lab',
        shortTitle: 'The Masculine Lab',
        title: 'The Masculine Lab',
        category: 'Editorial Motion Graphics',
        filterCategory: 'Motion Graphics',
        featured: true,
        durationLabel: '1:00',
        formatLabel: '720p Web Preview',
        description:
          'Minimalist self-improvement motion design featuring editorial typography, floating callout cards, animated data graphs, and crisp pacing.',
        videoSrc: '/assets/aistudio/masculine-lab-60s-v2_45547f94.mp4',
        posterSrc: '/assets/aistudio/masculine_lab_poster.webp',
      },
      {
        id: 'side-character',
        shortTitle: 'Side Character',
        title: 'Side Character',
        category: 'Cartoon Breakdown / Listicle',
        filterCategory: 'Cartoon Breakdown',
        featured: true,
        durationLabel: '1:14',
        formatLabel: '720p 60fps Preview',
        description:
          'Fast-paced 60fps cartoon countdown edit with kinetic captions, dramatic silhouette reveals, character progress badges, and punchy transitions.',
        videoSrc: '/assets/aistudio/sidecharacter67_1min_preview_60fps_bb54c3f4.mp4',
        posterSrc: '/assets/aistudio/side_character_poster.webp',
      },
      {
        id: 'iron-chronicle',
        shortTitle: 'The Iron Chronicle',
        title: 'The Iron Chronicle',
        category: 'Illustrated Story / Motion Graphics',
        filterCategory: 'Illustrated Story',
        featured: false,
        durationLabel: '0:26',
        formatLabel: 'Local MP4 Export',
        description:
          'Animated story scenes, callout captions, evidence board frames, and infographic sequences synced to voice-over timing and exported locally.',
        videoSrc: '/assets/aistudio/reel_14a927f7.mp4',
        posterSrc: '/assets/aistudio/reel_poster.webp',
      },
    ] as VerifiedVideoPreview[],
    stills: [
      {
        id: 'style-reaping',
        step: 'Storyboard Capture 01',
        title: 'Style Reaping — Reference vs. Original Direction',
        summary:
          'Study an authorized reference’s pacing, title cards, and scene rhythm to build an original reusable style without copying footage.',
        mediaSrc: '/assets/aistudio/image_fcf61c16.webp',
        mediaAlt:
          'YT Automator Style Reaping comparison showing reference framing on the left and original Iron Chronicle style scenes on the right',
        caption: 'Reference pacing vs. original visual direction (click to inspect full size)',
      },
      {
        id: 'storyboard-sheet',
        step: 'Storyboard Capture 02',
        title: 'Storyboard Scene Sheet — Review Before Rendering',
        summary:
          'YT Automator maps every scene frame-by-frame so you can inspect visual continuity or regenerate any frame before rendering the final MP4.',
        mediaSrc: '/assets/aistudio/image_4ca10dfa.webp',
        mediaAlt:
          'YT Automator working on The Iron Chronicle video showing the full generated storyboard scene sheet',
        caption: 'Full storyboard contact sheet generated for review (click to inspect full size)',
      },
    ] as VerifiedStillPreview[],
  },

  features: [
    {
      id: 'original-visual-direction',
      title: 'Build an original visual direction from an authorized reference',
      description: 'Study pacing, rhythm, and title structure to save your own reusable style.',
      studioTag: 'Style',
      iconKey: 'style',
    },
    {
      id: 'script-to-video',
      title: 'Turn scripts or voice-overs into full videos',
      description: 'Go from raw script or narration audio to a reviewed, rendered MP4.',
      studioTag: 'Long-Form',
      iconKey: 'script',
    },
    {
      id: 'visual-storyboard',
      title: 'Generate scene visuals and sync them to your audio',
      description: 'Drafts visuals per scene so you review, swap, and approve before export.',
      studioTag: 'Storyboard',
      iconKey: 'storyboard',
    },
    {
      id: 'shorts-and-social',
      title: 'Build YouTube Shorts, Reels, and TikToks faster',
      description: 'Assemble vertical edits with pacing and captions without starting from scratch.',
      studioTag: 'Shorts',
      iconKey: 'shorts',
    },
    {
      id: 'clip-studio',
      title: 'Turn podcasts and long videos into captioned clips',
      description: 'Extract strong moments from long recordings with clean timed captions.',
      studioTag: 'Clips',
      iconKey: 'clips',
    },
    {
      id: 'motion-design-lab',
      title: 'Add captions, transitions, and motion graphics',
      description: 'Combine visual overlays, callouts, and structured motion inside your studio.',
      studioTag: 'Motion',
      iconKey: 'motion',
    },
  ] as FeatureItem[],

  limitations: [
    {
      id: 'no-ai-video-gen',
      title: 'Generate AI video clips from text (like Sora or Runway)',
      description: 'Uses images, clips, captions, and motion—not raw text-to-video AI.',
    },
    {
      id: 'no-phone-or-cloud',
      title: 'Run as a standalone phone app (PC is local desktop; Mobile runs through Antigravity)',
      description: 'PC Studio runs locally on Windows 10/11 or macOS; Mobile runs inside Antigravity with your coding agent.',
    },
    {
      id: 'no-one-click-magic',
      title: 'Skip your final check (you still preview scenes before export)',
      description: 'You still review scenes and fix or regenerate anything that looks off.',
    },
    {
      id: 'no-free-api-credits',
      title: 'Include free AI API credits (optional Gemini images/voices use your own key)',
      description: 'Optional Gemini images or voices use your own API key and billing.',
    },
    {
      id: 'no-guaranteed-virality',
      title: 'Guarantee viral views or YouTube monetization',
      description: 'Speeds up production; results still depend on your script and publishing strategy.',
    },
  ],

  howItWorks: [
    {
      number: '01',
      label: 'Step 1',
      title: 'Bring a script or voice-over',
      description:
        'Start by pasting a script, uploading your voice-over narration, or supplying an authorized reference link to guide pacing and visual direction.',
    },
    {
      number: '02',
      label: 'Step 2',
      title: 'Review the scenes',
      description:
        'Preview the generated scene plan, images, clips, and captions frame-by-frame. Regenerate or swap anything that does not fit before rendering.',
    },
    {
      number: '03',
      label: 'Step 3',
      title: 'Export the video',
      description:
        'Render your final MP4 locally on your PC (or export your MP4 and project ZIP from Antigravity on Mobile), ready to publish or refine in CapCut/Premiere.',
    },
  ] as StepItem[],

  storyboardSpotlight: {
    eyebrow: 'Visual Storyboard Spotlight',
    headline: 'From voice-over to visual story.',
    description:
      'Upload your narration or paste your script. YT Automator automatically divides it into scenes, creates image directions and generates the visuals using your own Gemini account. You preview the scenes, regenerate anything you dislike, then continue to synchronize visuals with the narration and render the final MP4.',
    stages: [
      {
        id: 'style-reaping',
        step: 'Stage 01',
        title: 'Style Reaping & Direction',
        summary:
          'Study an authorized reference’s pacing, title cards, and scene rhythm to build an original reusable style without copying.',
        mediaType: 'image' as const,
        mediaSrc: '/assets/aistudio/image_fcf61c16.webp',
        mediaAlt:
          'YT Automator Style Reaping comparison showing reference framing on the left and original Iron Chronicle style scenes on the right',
        caption: 'Reference pacing vs. original visual direction (click to zoom)',
      },
      {
        id: 'scenes',
        step: 'Stage 02',
        title: 'Automatic scenes + generated visuals',
        summary:
          'YT Automator maps every scene frame-by-frame so you can inspect visual continuity or regenerate any frame before rendering.',
        mediaType: 'image' as const,
        mediaSrc: '/assets/aistudio/image_4ca10dfa.webp',
        mediaAlt:
          'YT Automator working on The Iron Chronicle video showing the full generated storyboard scene sheet',
        caption: 'Full storyboard scene sheet generated for review (click to zoom)',
      },
      {
        id: 'export',
        step: 'Stage 03',
        title: 'Reviewed MP4 export',
        summary:
          'Once scenes are approved, synchronize visuals, captions, motion, and voice-over timing into a finished local MP4.',
        mediaType: 'video' as const,
        mediaSrc: '/assets/aistudio/reel_14a927f7.mp4',
        posterSrc: '/assets/aistudio/reel_poster.webp',
        mediaAlt: 'Finished animated video review rendered with YT Automator: The Iron Chronicle',
        caption: 'Actual video review rendered with YT Automator (0:26 MP4)',
      },
    ],
    featuredShowcase: {
      eyebrow: 'Full Documentary Output · Made with YT Automator',
      title: 'Flight 305 — True Crime Showcase',
      description:
        'A complete 1-minute true crime documentary edit built with YT Automator: archival document motion graphics, scene transitions, synchronized narration, sound design pacing, and clean captions.',
      videoSrc: '/assets/aistudio/True_Crime_Showcase_8bc0210f.mp4',
      posterSrc: '/assets/aistudio/true_crime_poster.webp',
      durationLabel: '01:09 · 720p Web Preview',
    },
  },

  creatorControl: {
    eyebrow: 'Creative Ownership',
    headline: 'Built for creators who want control',
    description:
      'You stay in the director’s chair at every step. Create personal styles and presets tailored to your channel, with your local projects and user styles structured to remain separate from normal tool updates.',
    pillars: [
      {
        id: 'stay-local',
        title: 'Your projects stay local',
        description:
          'Everything runs on localhost on your own machine. Scripts, voice-overs, renders, and personal workspace folders stay with you—not locked inside a cloud editor.',
        iconKey: 'local',
      },
      {
        id: 'review-first',
        title: 'Review before you render',
        description:
          'No blind one-click black box. Inspect scene plans, generated visuals, sourced clips, and caption timing—then regenerate or swap anything before final MP4 export.',
        iconKey: 'review',
      },
      {
        id: 'reusable-styles',
        title: 'Build reusable styles',
        description:
          'Save your own visual directions and channel presets once and reuse them across projects. Your user styles and local projects are intended to remain separate from normal tool updates.',
        iconKey: 'styles',
      },
    ] as ControlPillar[],
  },

  requirements: {
    headline: 'What you need',
    description:
      'Clear, upfront requirements so you know exactly how YT Automator installs and runs on your machine before purchasing.',
    required: [
      'Windows 10/11 or macOS computer',
      'Private GitHub access after payment',
      'Python 3.12 or newer',
      'Node.js 20 or newer',
      'FFmpeg',
      'Enough disk space for video files and renders',
      'A capable coding agent such as Codex, Claude Code, Cursor or another suitable agent for installation/help',
    ],
    optional: [
      'Gemini API key for AI image generation and Gemini voices',
      'YouTube cookies from an account the customer controls, where YouTube downloading requires it',
      'Their own footage, brand assets or voice-over',
      'Optional paid AI/API accounts selected by the customer',
      'Proxies only if they already own or have permission to use them',
    ],
    highlightedNote:
      'API costs are separate. Customers use their own accounts and keys for optional AI services.',
  },

  included: {
    eyebrow: 'Inside Your Access',
    headline: 'What you receive',
    description:
      'Everything provided after your payment is confirmed through Bene Mentorship—clear deliverables without inflated promises.',
    items: [
      'Access to the private YT Automator GitHub repository',
      'Detailed installation instructions for their coding agent',
      'The local YT Automator application',
      'Built-in presets and shipped style previews',
      'Visual Storyboard, Short Studio, Clip Studio, Motion Design Lab and other creator tools',
      'In-app guides that explain each tab',
      'One month of FREE updates and one month of FREE private community access (optional ₦5,000/month afterwards — no compulsory monthly payment)',
    ],
  },

  faqs: [
    {
      id: 'website-or-software',
      question: 'Is this a website or software?',
      answer:
        'It is software that runs locally on your own computer through localhost after installation.',
    },
    {
      id: 'need-to-code',
      question: 'Do I need to know how to code?',
      answer:
        'No. You need a capable coding agent to help install and work with the tool, and the app includes guides for each section.',
    },
    {
      id: 'generate-automatically',
      question: 'Does it generate everything automatically?',
      answer:
        'It automates much of the planning, scene creation, visual generation, clip sourcing and editing workflow. You still review the visuals and approve the final direction before rendering.',
    },
    {
      id: 'image-prompts',
      question: 'Do I need to write image prompts?',
      answer:
        'Not for Visual Storyboard. You upload a voice-over or paste a script, choose a visual direction, and the tool creates scene/image directions automatically. You can optionally edit or regenerate individual scenes.',
    },
    {
      id: 'own-voiceover',
      question: 'Can I use my own voice-over?',
      answer:
        'Yes. Upload your narration and the tool can build the visual story around its timing.',
    },
    {
      id: 'generate-voiceovers',
      question: 'Can it generate voice-overs?',
      answer:
        'Yes, with supported voice options. Gemini voices require the customer’s own Gemini API key.',
    },
    {
      id: 'youtube-links',
      question: 'Can it use YouTube links?',
      answer:
        'Yes, depending on the workflow. It can use permitted video links for research, style analysis or clipping. Users are responsible for having permission to use uploaded or downloaded material.',
    },
    {
      id: 'long-videos-to-clips',
      question: 'Can it turn long videos into clips?',
      answer:
        'Yes. Clip Studio is designed for podcasts, interviews, streams and long videos.',
    },
    {
      id: 'copy-style-exactly',
      question: 'Can it copy another creator’s video style exactly?',
      answer:
        'No. It can study editing techniques such as pacing, captions and scene rhythm, then help create an original style. It should not copy another creator’s footage, branding or exact sequence.',
    },
    {
      id: 'need-gemini-key',
      question: 'Do I need a Gemini key?',
      answer:
        'Only for Gemini-powered images and Gemini voice features. Other parts of the tool can work without it.',
    },
    {
      id: 'api-costs-included',
      question: `Are API costs included in the ${formatNaira(PC_PRICE_NGN)} / ${formatNaira(MOBILE_PRICE_NGN)} price?`,
      answer:
        `No. Your one-time payment (${formatNaira(PC_PRICE_NGN)} for PC Studio or ${formatNaira(MOBILE_PRICE_NGN)} for Mobile Agent Edition) covers YT Automator access, setup guidance, one month of free updates, and one month of free private community access. Optional third-party services, AI API usage, proxies and similar accounts are paid for by the customer if they choose to use them.`,
    },
    {
      id: 'where-projects-saved',
      question: 'Where are my projects saved?',
      answer: 'Projects are saved locally on the customer’s computer (or downloaded as MP4 and project ZIP from Antigravity on Mobile).',
    },
    {
      id: 'how-updates-work',
      question: `How do updates and the optional ${formatNaira(OPTIONAL_MONTHLY_NGN)}/month work?`,
      answer:
        `Your one-time payment includes one month of free updates through the private GitHub repository and one month of free private community access. After the first month, ${formatNaira(OPTIONAL_MONTHLY_NGN)}/month is completely optional — there is no compulsory monthly payment. If you do not renew, you can keep using your existing version of YT Automator; you just will not receive new updates or private community access.`,
    },
    {
      id: 'share-repo-access',
      question: 'Can I share my repository access?',
      answer:
        'No. Access is for the approved customer account only. Do not share the private repository, installation files or access credentials.',
    },
  ] as FaqItem[],

  support: {
    email: 'benedictpeter2008@gmail.com',
    whatsappLabel: 'Bene Mentorship Support',
    whatsappUrl: 'https://wa.me/2349042149436',
  },
} as const;

export const DEFAULT_LAUNCH_SLOTS: LaunchSlotCounts = {
  pcClaimed: SITE_CONFIG.pricing.claimedLaunchSlots,
  pcTotal: SITE_CONFIG.pricing.totalLaunchSlots,
  mobileClaimed: SITE_CONFIG.pricing.mobileClaimedLaunchSlots,
  mobileTotal: SITE_CONFIG.pricing.mobileTotalLaunchSlots,
};
