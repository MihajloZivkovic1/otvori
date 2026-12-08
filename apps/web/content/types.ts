/**
 * The shape of everything a visitor can read. `content/sr.ts` (the source of truth) and `content/en.ts` implement
 * it; both are registered in `content/index.ts`. The blog is Serbian only and keeps its strings in `lib/blog.ts`.
 */

export type Locale = 'sr' | 'en';

export interface PageMeta {
  title: string;
  description: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export type FeatureKey = 'orders' | 'call' | 'prices' | 'allergens' | 'stats' | 'languages' | 'branding';
export type StepKey = 'scan' | 'open' | 'order';

/** Allergen codes used by the real product. */
export type AllergenCode = 'G' | 'M' | 'E' | 'N' | 'S' | 'F' | 'C' | 'Se';
export type ItemTag = 'vegan' | 'spicy' | 'new';
export type DemoIcon = 'coffee' | 'egg' | 'flame' | 'glass';
/** The demo menu is bilingual on purpose: its language switch shows the "one code, two languages" feature. */
export type DemoLang = 'primary' | 'alt';
export type Bilingual = Record<DemoLang, string>;

export interface DemoItem {
  id: string;
  name: Bilingual;
  description: Bilingual;
  /** Whole RSD. */
  price: number;
  allergens?: AllergenCode[];
  tag?: ItemTag;
  /** "Nema danas": shown dimmed, cannot be ordered. */
  unavailable?: boolean;
}

export interface DemoCategory {
  id: string;
  label: Bilingual;
  icon: DemoIcon;
  items: DemoItem[];
}

export interface DemoUi {
  langName: string;
  table: string;
  kitchenNote: string;
  add: string;
  remove: string;
  unavailable: string;
  /** Plural forms for "stavka": [one, few, many]. */
  itemForms: [string, string, string];
  send: string;
  total: string;
  cart: string;
  emptyCart: string;
  callWaiter: string;
  bill: string;
  waiterNotified: string;
  sentTitle: string;
  sentText: string;
  acceptedTitle: string;
  acceptedText: string;
  orderAgain: string;
  steps: [string, string, string];
  allergens: Record<AllergenCode, string>;
  tags: Record<ItemTag, string>;
}

export interface DemoMenu {
  venue: string;
  venueInitial: string;
  tagline: Bilingual;
  tableNumber: number;
  orderNumber: number;
  categories: DemoCategory[];
  ui: Record<DemoLang, DemoUi>;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  id: 'guests' | 'setup' | 'pricing';
  title: string;
  items: FaqItem[];
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  city: string;
  /** True until a real, approved quote replaces it. Rendered with a visible "placeholder" tag. */
  placeholder: boolean;
}

export interface SiteContent {
  locale: Locale;
  htmlLang: string;
  ogLocale: string;
  tagline: string;
  taglineParts: [string, string, string];
  /** Internal paths of this language's pages (with the trailing slash the static export uses). */
  routes: { home: string; how: string; pricing: string; contact: string };
  /** The link to the same site in the other language. */
  langSwitch: { label: string; name: string; short: string; href: string; hrefLang: string };
  /** `/print/qr-card/`: the print-ready table card. */
  printCard: { logo: string; note: string; print: string; table: string };
  meta: {
    siteName: string;
    home: PageMeta;
    how: PageMeta;
    pricing: PageMeta;
    contact: PageMeta;
    /** Path of the 1200×630 share image (`npm run assets` draws one per language). */
    ogImage: string;
    ogAlt: string;
  };
  a11y: {
    skipToContent: string;
    openMenu: string;
    closeMenu: string;
    mainNav: string;
    footerNav: string;
    externalLink: string;
    home: string;
  };
  nav: {
    links: NavLink[];
    signIn: string;
    cta: string;
  };
  cta: {
    primary: string;
    demo: string;
    quote: string;
    note: string;
    stickyNote: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    /** The part of `title` drawn in terracotta with the hand-drawn underline. Must be a substring of `title`. */
    titleHighlight: string;
    sub: string;
    points: string[];
    cover: { label: string; hint: string };
    story: {
      label: string;
      /** Read by screen readers instead of the animation. */
      description: string;
      stages: [string, string, string, string];
      scanHint: string;
      replay: string;
      waiterNew: string;
      waiterAccept: string;
      waiterTime: string;
    };
  };
  how: {
    eyebrow: string;
    title: string;
    sub: string;
    steps: { key: StepKey; title: string; text: string; note?: string }[];
    more: string;
  };
  features: {
    eyebrow: string;
    title: string;
    sub: string;
    items: Record<FeatureKey, { title: string; text: string; badge?: string }>;
    visuals: {
      order: { table: string; status: string; time: string; lines: string[]; note: string; accept: string; reject: string };
      call: { call: string; bill: string; notified: string };
      price: { item: string; from: number; to: number; publish: string; soldOut: string; back: string };
      stats: { caption: string; tables: { label: string; value: number }[] };
      languages: { primary: string; alt: string; samplePrimary: string; sampleAlt: string };
      branding: { sample: string; colours: [string, string, string, string] };
    };
  };
  demo: {
    eyebrow: string;
    title: string;
    sub: string;
    hints: [string, string, string];
    guestLabel: string;
    waiterLabel: string;
    waiter: {
      title: string;
      empty: string;
      emptyHint: string;
      newBadge: string;
      acceptedBadge: string;
      accept: string;
      deliver: string;
      delivered: string;
      justNow: string;
      callTitle: string;
      billTitle: string;
      done: string;
      reset: string;
    };
    loading: string;
    realDemo: string;
  };
  setup: {
    eyebrow: string;
    title: string;
    text: string;
    list: string[];
    price: string;
    priceNote: string;
    card: { logo: string; table: string };
  };
  proof: {
    eyebrow: string;
    title: string;
    cities: string[];
    logos: string[];
    logosNote: string;
    placeholderTag: string;
    testimonials: Testimonial[];
  };
  pricing: {
    eyebrow: string;
    title: string;
    sub: string;
    toggleLabel: string;
    monthly: string;
    yearly: string;
    yearlyBadge: string;
    perMonth: string;
    perYear: string;
    /** "{amount}" is replaced with the formatted saving. */
    yearlySaving: string;
    popular: string;
    plans: {
      starter: { name: string; forWho: string; features: string[] };
      pro: { name: string; forWho: string; inherits: string; features: string[]; extraVenue: Record<'monthly' | 'yearly', string> };
    };
    trialNote: string;
    setupLine: string;
    more: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    sub: string;
    groups: FaqGroup[];
  };
  finalCta: {
    title: string;
    text: string;
  };
  demoMenu: DemoMenu;
  footer: {
    description: string;
    columns: { title: string; links: NavLink[] }[];
    contactTitle: string;
    copyright: string;
  };
  pages: {
    how: {
      eyebrow: string;
      title: string;
      sub: string;
      rolesTitle: string;
      roles: { key: 'guest' | 'waiter' | 'owner'; title: string; points: string[] }[];
      rolloutTitle: string;
      rolloutSub: string;
      rollout: { title: string; text: string; time: string }[];
    };
    pricing: {
      eyebrow: string;
      title: string;
      sub: string;
      faqTitle: string;
    };
    contact: {
      eyebrow: string;
      title: string;
      sub: string;
      form: {
        legend: string;
        topicLabel: string;
        topics: { value: string; label: string }[];
        name: string;
        venue: string;
        city: string;
        tables: string;
        tablesHint: string;
        reach: string;
        reachHint: string;
        message: string;
        messagePlaceholder: string;
        optional: string;
        submit: string;
        required: string;
        errorSummary: string;
        sentTitle: string;
        sentText: string;
        copy: string;
        copied: string;
        mailSubject: string;
      };
      directTitle: string;
      directText: string;
      city: string;
      promises: string[];
    };
    notFound: {
      title: string;
      text: string;
      back: string;
    };
  };
}
