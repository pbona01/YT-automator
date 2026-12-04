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
  ecosystemSummary: string;
  ctaLabel: string;
  includes: string[];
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
    regularPriceNgn: 55000,
    initialPriceNgn: 30000,
    initialPriceKobo: 3000000,
    optionalMonthlyNgn: 5000,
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
        regularPriceNgn: 55000,
        priceNgn: 30000,
        priceKobo: 3000000,
        paymentTypeLabel: 'Giveaway Price · One-time payment',
        sheetPlanLabel: 'PC Edition — ₦30,000 (1-Time)',
        summary:
          'Build long-form YouTube videos, Shorts, clips, storyboards, motion graphics and custom editing styles from one powerful local studio. Browse all official style previews, source visuals, edit scenes, review projects, render final MP4s and keep every project safely on your PC.',
        bestFor: 'Best for creators who want the full YT Automator experience.',
        ecosystemSummary:
          'Use PC Studio when you want maximum power, deeper studios and permanent local projects.',
        ctaLabel: 'Get PC Studio — ₦30,000',
        includes: [
          'Full YT Automator studio suite',
          '47 official editing styles and moving previews',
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
        regularPriceNgn: 25000,
        priceNgn: 15000,
        priceKobo: 1500000,
        paymentTypeLabel: 'First 20 People Only · One-time payment',
        sheetPlanLabel: 'Mobile Edition — ₦15,000 (1-Time)',
        summary:
          'Open YT Automator Mobile inside Antigravity, browse styles, paste a script or voice-over, approve the plan and let your agent build the video in its workspace. Preview the result, request changes, then download your MP4 and project ZIP to your phone.',
        bestFor: 'Best for quick creation, testing ideas and working anywhere.',
        ecosystemSummary:
          'Use Mobile when you want to create, review and export from your phone with an AI coding agent.',
        ctaLabel: 'Get Mobile Edition — ₦15,000',
        includes: [
          'Phone-friendly style browser',
          '47 official style previews',
          'Agent-powered video planning and rendering',
          'Reap a Style from authorised references',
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
    optionalRenewalHeadline: 'After the first month, ₦5,000/month is completely OPTIONAL.',
    optionalRenewalBody:
      'If you don’t renew, you can still use your existing version of the tool. You just won’t receive new updates or have access to the private community.',
    noCompulsoryMonthlyNote: 'No compulsory monthly payment.',
  },

  navigation: [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Storyboard', href: '#storyboard' },
    { label: 'PC vs Mobile', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],

  hero: {
    eyebrow: 'PC Studio & Mobile Agent Edition · Bene Mentorship',
    headline: 'Turn ideas into videos people watch.',
    subheadline:
      'YT Automator helps you plan, source, edit and render YouTube videos, Shorts, clips and visual stories from a script, voice-over, idea or permitted reference — on PC or right from your phone.',
    primaryCta: 'Get PC Studio — ₦30,000',
    mobileCta: 'Get Mobile Edition — ₦15,000',
    secondaryCta: 'See what it creates',
    trustLine:
      'Choose Full PC Studio on your computer or Mobile Agent Edition inside Antigravity.',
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

  features: [
    {
      id: 'replicate-faceless-style',
      title: 'Replicate any faceless video style fast',
      description: 'Match the pacing, rhythm, and look of top faceless channels.',
      studioTag: 'Style',
      iconKey: 'style',
    },
    {
      id: 'script-to-video',
      title: 'Turn scripts or voice-overs into full videos',
      description: 'Go from raw script or audio to a finished MP4 in minutes.',
      studioTag: 'Long-Form',
      iconKey: 'script',
    },
    {
      id: 'visual-storyboard',
      title: 'Auto-create scene visuals & sync to your audio',
      description: 'Generates visuals per scene so you just review and export.',
      studioTag: 'Storyboard',
      iconKey: 'storyboard',
    },
    {
      id: 'shorts-and-social',
      title: 'Pump out YouTube Shorts, Reels & TikToks',
      description: 'Build scroll-stopping vertical videos without editing for hours.',
      studioTag: 'Shorts',
      iconKey: 'shorts',
    },
    {
      id: 'clip-studio',
      title: 'Turn podcasts & long videos into viral-ready clips',
      description: 'Pull punchy moments with clean captions automatically.',
      studioTag: 'Clips',
      iconKey: 'clips',
    },
    {
      id: 'motion-design-lab',
      title: 'Add pro captions, transitions & motion graphics',
      description: 'Make your videos look high-budget straight from your PC.',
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
      title: 'Run the full PC desktop app on a phone (choose Mobile Edition below)',
      description: 'The full PC edition runs on Windows 10/11 or Mac; phone creators can pick the Mobile Edition.',
    },
    {
      id: 'no-one-click-magic',
      title: 'Skip your final check (you still preview before export)',
      description: 'You still check scenes and fix anything that looks off.',
    },
    {
      id: 'no-free-api-credits',
      title: 'Include free AI API credits (you use your own key)',
      description: 'Optional Gemini images or voices use your own API key.',
    },
    {
      id: 'no-guaranteed-virality',
      title: 'Guarantee viral views or YouTube monetization',
      description: 'Speeds up editing; results still depend on your content.',
    },
  ],

  howItWorks: [
    {
      number: '01',
      label: 'Step 1',
      title: 'Bring your idea',
      description:
        'Start with a script, voice-over, topic, uploaded video, podcast or permitted reference link.',
    },
    {
      number: '02',
      label: 'Step 2',
      title: 'Choose your direction',
      description:
        'Pick a built-in preset, create your own style, or choose a visual direction for your project.',
    },
    {
      number: '03',
      label: 'Step 3',
      title: 'Review before rendering',
      description:
        'Preview scene plans, images, clips and captions. Regenerate or replace anything that does not fit.',
    },
    {
      number: '04',
      label: 'Step 4',
      title: 'Export your video',
      description:
        'Render a complete MP4 locally on your computer, with project files and credits where required.',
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
          'Study a permitted reference’s pacing, title cards, and scene rhythm to build an original reusable style without copying.',
        mediaType: 'image' as const,
        mediaSrc: '/assets/aistudio/image_fcf61c16.webp',
        mediaAlt:
          'YT Automator Style Reaping comparison showing reference framing on the left and original Iron Chronicle style scenes on the right',
        caption: 'Reference pacing vs. original style clone (click to zoom)',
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
      question: 'Are API costs included in the ₦30,000?',
      answer:
        'No. The ₦30,000 one-time payment covers all YT Automator features, installation and setup guidance, one month of free updates, and one month of free private community access. Optional third-party services, AI API usage, proxies and similar accounts are paid for by the customer if they choose to use them.',
    },
    {
      id: 'where-projects-saved',
      question: 'Where are my projects saved?',
      answer: 'Projects are saved locally on the customer’s computer.',
    },
    {
      id: 'how-updates-work',
      question: 'How do updates and the optional ₦5,000/month work?',
      answer:
        'Your ₦30,000 one-time payment includes one month of free updates through the private GitHub repository and one month of free private community access. After the first month, ₦5,000/month is completely optional — there is no compulsory monthly payment. If you do not renew, you can keep using your existing version of YT Automator locally; you just will not receive new updates or private community access.',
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

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}
