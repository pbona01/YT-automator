export type PolicySlug = 'terms' | 'privacy' | 'refunds' | 'support';

export interface PolicySection {
  number: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  emphasisNote?: string;
  contactEmail?: boolean;
}

export interface PolicyNavItem {
  slug: PolicySlug;
  path: `/${PolicySlug}`;
  label: string;
  shortLabel: string;
}

export const POLICY_META = {
  brandName: 'YT Automator',
  community: 'Bene Mentorship',
  legalOwner: '[LEGAL BUSINESS NAME]',
  country: 'Nigeria',
  supportEmail: 'benedictpeter2008@gmail.com',
  lastUpdated: '[INSERT DATE]',
  priceDisplay: '₦30,000 one-time payment',
  copyright: '© 2026 Benedict Peter / Bene Mentorship. All rights reserved.',
} as const;

export const POLICY_NAV_ITEMS: PolicyNavItem[] = [
  { slug: 'terms', path: '/terms', label: 'Terms', shortLabel: 'Terms' },
  { slug: 'privacy', path: '/privacy', label: 'Privacy', shortLabel: 'Privacy' },
  { slug: 'refunds', path: '/refunds', label: 'Refund Policy', shortLabel: 'Refund Policy' },
  { slug: 'support', path: '/support', label: 'Support', shortLabel: 'Support' },
];

export const TERMS_PAGE = {
  slug: 'terms' as const,
  pageTitle: 'YT Automator Terms of Use',
  documentTitle: 'Terms of Use — YT Automator',
  intro:
    'Clear, plain-English terms covering private software access, local installation, customer responsibilities, and Bene Mentorship access.',
  sections: [
    {
      number: '1',
      heading: 'Acceptance',
      paragraphs: [
        'By purchasing, accessing or using YT Automator, the customer agrees to these Terms, the Privacy Policy and the Refund Policy.',
      ],
    },
    {
      number: '2',
      heading: 'What the customer receives',
      paragraphs: [
        'YT Automator is a local creator tool that helps users create and edit content from scripts, voice-overs, ideas, uploaded files and permitted references.',
        'The ₦30,000 one-time purchase includes access to all YT Automator features, installation and setup guidance, one month of free updates, and one month of free private community access.',
      ],
    },
    {
      number: '3',
      heading: 'One-time payment & optional monthly renewal',
      paragraphs: [
        'The listed payment (₦30,000) is a one-time payment with no compulsory monthly payment.',
        'After the first free month, a ₦5,000/month renewal is completely optional. If you choose not to renew, you can keep using your existing version of YT Automator—you simply will not receive new updates or private community access.',
        'Third-party costs are not included unless clearly stated. These can include Gemini API usage, AI services, proxy services, internet data, paid footage, paid music or other external subscriptions.',
      ],
    },
    {
      number: '4',
      heading: 'Local installation',
      paragraphs: [
        'YT Automator runs locally on the customer’s computer.',
        'The customer is responsible for having a compatible computer, internet connection, storage space and the required software.',
        'The customer may use a coding agent such as Codex, Claude Code, Cursor or another suitable tool to assist with setup.',
      ],
    },
    {
      number: '5',
      heading: 'Customer accounts and API keys',
      paragraphs: [
        'Customers use their own accounts, API keys, cookies, proxies and third-party services where needed.',
        'Customers must keep their keys and login details private.',
        'YT Automator does not ask customers to share API keys in public chats, GitHub repositories or community posts.',
      ],
    },
    {
      number: '6',
      heading: 'Content rights and responsible use',
      paragraphs: [
        'Customers are responsible for the content they upload, generate, download, publish or monetise.',
        'Customers must have the necessary rights, permissions and licences for footage, music, images, voice recordings, scripts, reference materials and brand assets.',
        'Customers may analyse permitted reference videos to study editing techniques, but must not copy another creator’s footage, branding, exact sequence or protected material.',
        'Voice cloning is allowed only for the customer’s own voice or a voice for which they have written permission.',
      ],
    },
    {
      number: '7',
      heading: 'Private repository and access',
      paragraphs: [
        'Repository/community access is personal to the approved customer.',
        'Customers must not share, resell, redistribute, publish, leak or give others access to the private repository, installation files, community access, account credentials or product materials without written permission.',
        'Access may be removed where there is fraud, payment abuse, unauthorised sharing, harassment, security abuse or breach of these Terms.',
      ],
    },
    {
      number: '8',
      heading: 'Updates and changes',
      paragraphs: [
        'Your one-time purchase includes one month of free updates released through the private repository. Continued updates after the first month are covered by the optional ₦5,000/month renewal.',
        'Updates are provided as available and may add, change or remove features where necessary for security, compatibility or product improvement. If you do not renew after the first month, you may continue using your existing local version.',
        'Customers should keep their personal projects, API keys, cookies and custom styles local and backed up.',
      ],
    },
    {
      number: '9',
      heading: 'No guaranteed results',
      paragraphs: [
        'YT Automator is a creative workflow tool. Results depend on user inputs, computer performance, internet connection, third-party services, APIs, source material and user review.',
        'We do not guarantee views, subscribers, monetisation, revenue, viral performance, uninterrupted third-party APIs or a specific rendering time.',
      ],
    },
    {
      number: '10',
      heading: 'Support',
      paragraphs: [
        'Support is available at benedictpeter2008@gmail.com.',
        'Customers should include their order details, a clear description of the problem and screenshots/error messages where possible.',
      ],
      emphasisNote: 'Do not send passwords, API keys, cookies or payment card details by email.',
    },
    {
      number: '11',
      heading: 'Limitation',
      paragraphs: [
        'Nothing in these Terms removes rights that cannot legally be excluded.',
        'To the extent permitted by applicable law, YT Automator is not responsible for indirect losses, lost profits, channel strikes, copyright claims caused by customer content, third-party service outages, lost data not backed up by the customer, or decisions made by third-party platforms.',
      ],
    },
    {
      number: '12',
      heading: 'Governing law',
      paragraphs: ['These Terms are governed by applicable laws of the Federal Republic of Nigeria.'],
    },
    {
      number: '13',
      heading: 'Contact',
      paragraphs: ['For questions about these Terms:'],
      contactEmail: true,
    },
  ] as PolicySection[],
};

export const PRIVACY_PAGE = {
  slug: 'privacy' as const,
  pageTitle: 'YT Automator Privacy Policy',
  documentTitle: 'Privacy Policy — YT Automator',
  intro:
    'How your order, community, and support information is handled—and why your local video projects remain on your own computer.',
  sections: [
    {
      number: '1',
      heading: 'Introduction',
      paragraphs: [
        'This Privacy Policy explains how [LEGAL BUSINESS NAME], operating YT Automator and Bene Mentorship, handles personal information.',
      ],
    },
    {
      number: '2',
      heading: 'Information we may collect',
      bullets: [
        'Name',
        'Email address',
        'Payment/order confirmation details',
        'Community membership details',
        'Support messages and screenshots voluntarily sent to us',
        'Basic technical information needed to diagnose a support issue, only when voluntarily provided',
      ],
      emphasisNote:
        'We do not ask customers to send us their API keys, GitHub passwords, cookies.txt files, proxy credentials, payment card details or private project files.',
    },
    {
      number: '3',
      heading: 'Why we use information',
      paragraphs: ['We use information to:'],
      bullets: [
        'Confirm purchase and provide access',
        'Send installation/access instructions',
        'Provide support',
        'Manage community membership',
        'Prevent fraud or unauthorised access',
        'Improve product support and service',
      ],
    },
    {
      number: '4',
      heading: 'Local files and creative projects',
      paragraphs: [
        'YT Automator is designed to run locally on the customer’s computer.',
        'Customer projects, local renders, API keys, cookies, proxies and personal styles remain on the customer’s device unless the customer deliberately sends something to support.',
      ],
    },
    {
      number: '5',
      heading: 'Third-party services',
      paragraphs: [
        'Customers may choose to use third-party services such as GitHub, Paystack, Whop, Gemini/Google AI Studio, YouTube or other AI/API providers.',
        'Those services have their own privacy policies and terms.',
        'YT Automator is not responsible for the independent privacy practices of those third parties.',
      ],
    },
    {
      number: '6',
      heading: 'Sharing',
      paragraphs: [
        'We do not sell personal information.',
        'We may share limited information only with service providers needed to process payments, provide community/repository access, deliver support, comply with law or protect against fraud/security abuse.',
      ],
    },
    {
      number: '7',
      heading: 'Retention',
      paragraphs: [
        'We keep purchase and support information only for as long as reasonably needed for access, support, accounting, legal obligations and dispute resolution.',
        'Customers can request deletion of information where applicable, subject to records we must retain by law.',
      ],
    },
    {
      number: '8',
      heading: 'Security',
      paragraphs: [
        'We use reasonable safeguards for information we control.',
        'Customers are responsible for protecting their own computer, API keys, GitHub account, cookies, proxies and local project files.',
      ],
    },
    {
      number: '9',
      heading: 'Your choices and rights',
      paragraphs: [
        'Customers may contact us to request access, correction, deletion, restriction or objection where applicable.',
        'To make a request, email benedictpeter2008@gmail.com with the subject line “Privacy Request.”',
        'We may request reasonable information to verify identity.',
      ],
    },
    {
      number: '10',
      heading: 'Children',
      paragraphs: [
        'YT Automator is not intended for children who cannot legally enter into a purchase agreement without appropriate consent.',
      ],
    },
    {
      number: '11',
      heading: 'Changes',
      paragraphs: [
        'We may update this Privacy Policy when the product or law changes. The latest version will be posted on this page.',
      ],
    },
    {
      number: '12',
      heading: 'Contact',
      paragraphs: ['Privacy questions:'],
      contactEmail: true,
    },
  ] as PolicySection[],
};

export const REFUNDS_PAGE = {
  slug: 'refunds' as const,
  pageTitle: 'YT Automator Refund Policy',
  documentTitle: 'Refund Policy — YT Automator',
  summaryHighlight:
    'YT Automator is a digital product. Please read the requirements and product description before payment. If we cannot provide the promised access or there is a material product issue we cannot resolve, contact us and we will review your refund request fairly.',
  sections: [
    {
      number: '1',
      heading: 'Before payment',
      paragraphs: ['Customers should review:'],
      bullets: [
        'Computer requirements',
        'Required installation tools',
        'Whether they have a compatible Windows/macOS computer',
        'That optional API, Gemini, proxy and third-party costs are separate',
        'That the tool requires customer review before final rendering',
        'That private access must not be shared',
      ],
    },
    {
      number: '2',
      heading: 'Eligible refund situations',
      paragraphs: ['A refund may be considered where:'],
      bullets: [
        'Payment was successful but access was not provided',
        'The customer was charged twice for the same purchase',
        'A material product issue prevents normal access or installation and support cannot resolve it within 7 days after the customer provides the required information',
        'A refund is required by applicable law',
      ],
    },
    {
      number: '3',
      heading: 'Situations normally not eligible for refund',
      paragraphs: ['A refund is normally not available where:'],
      bullets: [
        'The customer has already received/accessed the private repository or digital product and there is no unresolved material product failure',
        'The issue is caused by an unsupported computer, missing storage, poor internet, antivirus restrictions, unsupported operating system or failure to meet stated requirements',
        'The issue is caused by the customer’s third-party account, API key, payment account, Gemini quota/billing, YouTube account, proxy provider or another external service',
        'The customer changed their mind after access was delivered',
        'The customer shared, attempted to share, resell or misuse private access',
        'The customer refuses reasonable troubleshooting steps',
      ],
      emphasisNote:
        'This policy does not remove any refund or consumer rights that apply under Nigerian law.',
    },
    {
      number: '4',
      heading: 'How to request a refund',
      paragraphs: ['Email benedictpeter2008@gmail.com with:'],
      bullets: [
        'Subject: Refund Request — YT Automator',
        'Full name',
        'Email used for payment',
        'Payment date and receipt/reference',
        'Clear reason for the request',
        'Screenshots or error messages where relevant',
      ],
      emphasisNote:
        'Never include passwords, API keys, cookies or payment card details in your email.',
    },
    {
      number: '5',
      heading: 'Response time',
      paragraphs: [
        'We aim to acknowledge refund requests within 3 business days and resolve valid requests as quickly as reasonably possible.',
      ],
    },
    {
      number: '6',
      heading: 'Approved refunds',
      paragraphs: [
        'Approved refunds are sent to the original payment method where possible.',
        'Processing time may depend on the payment provider or bank.',
      ],
    },
    {
      number: '7',
      heading: 'Fraud and abuse',
      paragraphs: [
        'We may decline a request where there is evidence of fraud, chargeback abuse, access sharing or deliberate misuse, subject to applicable law.',
      ],
    },
    {
      number: '8',
      heading: 'Contact',
      paragraphs: ['Refund support:'],
      contactEmail: true,
    },
  ] as PolicySection[],
};

export const SUPPORT_PAGE = {
  slug: 'support' as const,
  pageTitle: 'YT Automator Support',
  documentTitle: 'Support — YT Automator',
  heroText:
    'Need help getting YT Automator running? Send us the details and we will help you identify the next step.',
  checklistTitle: 'Before emailing support, include:',
  checklist: [
    'Your operating system: Windows or macOS',
    'What you were trying to do',
    'The full error message',
    'A screenshot where helpful',
    'Whether you are using a script, voice-over, YouTube link or uploaded file',
    'Your purchase email or order reference',
  ],
  securityWarning:
    'Never send API keys, passwords, cookies.txt files, proxy credentials or payment card details to support.',
  responseTimeText:
    'We aim to acknowledge support messages within 2–3 business days. Complex installation, rendering or third-party account issues may take longer.',
  quickFixesTitle: 'Common quick fixes',
  quickFixes: [
    'Restart YT Automator',
    'Refresh localhost with Ctrl + F5',
    'Check that FFmpeg, Node.js and Python are installed',
    'Run the preflight check',
    'Confirm Gemini keys are saved only in local .env',
    'Check that the tool is updated from the correct private GitHub repository',
    'Attach the full error message instead of only a cropped screenshot',
  ],
};

export function resolvePolicySlug(pathname: string): PolicySlug | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/terms') return 'terms';
  if (normalized === '/privacy') return 'privacy';
  if (normalized === '/refunds') return 'refunds';
  if (normalized === '/support') return 'support';
  return null;
}
