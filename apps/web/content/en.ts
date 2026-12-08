import { brand, links } from '@/lib/site';
import { sr } from './sr';
import type { Bilingual, DemoMenu, SiteContent } from './types';

const swap = (text: Bilingual): Bilingual => ({ primary: text.alt, alt: text.primary });

/**
 * The demo venue is the same Serbian garden café; on the English site its menu simply starts in English
 * (primary ↔ alt swapped), with the switch back to Serbian still showing the "one code, two languages" feature.
 */
const demoMenu: DemoMenu = {
  ...sr.demoMenu,
  tagline: swap(sr.demoMenu.tagline),
  categories: sr.demoMenu.categories.map((category) => ({
    ...category,
    label: swap(category.label),
    items: category.items.map((item) => ({ ...item, name: swap(item.name), description: swap(item.description) })),
  })),
  ui: { primary: sr.demoMenu.ui.alt, alt: sr.demoMenu.ui.primary },
};

/** English translation of `content/sr.ts`. Prices and outbound links live in `lib/site.ts`. */
export const en: SiteContent = {
  locale: 'en',
  htmlLang: 'en',
  ogLocale: 'en_US',
  tagline: 'Scan. Open. Order.',
  taglineParts: ['Scan.', 'Open.', 'Order.'],
  routes: { home: '/en/', how: '/en/how-it-works/', pricing: '/en/pricing/', contact: '/en/contact/' },
  langSwitch: { label: 'Language', name: 'Srpski', short: 'SR', href: '/', hrefLang: 'sr-Latn' },
  printCard: {
    logo: 'YOUR LOGO',
    note: 'Print on 300 gsm matt paper, 90 × 90 mm, single-sided. The link under the code is for phones without a reader.',
    print: 'Print',
    table: 'Table',
  },

  meta: {
    siteName: 'otvori',
    home: {
      title: 'otvori — QR menu and table ordering for cafés, bars and restaurants',
      description:
        'Guests scan a QR code, the menu opens in the browser and the order reaches the waiter’s phone with the table number. No app. Change prices from your phone. 30 days free, no card.',
    },
    how: {
      title: 'How a QR menu with ordering works — otvori',
      description:
        'Three steps for the guest: scan, open, order. What the guest, the waiter and the owner each see — and how a venue gets set up in one afternoon.',
    },
    pricing: {
      title: 'Pricing — Starter 1,490 RSD, Pro 2,990 RSD a month — otvori',
      description:
        'Starter 1,490 RSD and Pro 2,990 RSD a month, two months free when you pay yearly. 30 days free, no card. Menu entry and QR cards from 6,000 RSD.',
    },
    contact: {
      title: 'Contact and menu-entry quotes — otvori',
      description: 'Ask for a quote for menu entry and printed QR cards, or ask us anything. We answer at zdravo@otvori.menu.',
    },
    ogImage: '/og-en.png',
    ogAlt: 'otvori — Scan. Open. Order.',
  },

  a11y: {
    skipToContent: 'Skip to content',
    openMenu: 'Open navigation',
    closeMenu: 'Close navigation',
    mainNav: 'Main navigation',
    footerNav: 'Footer links',
    externalLink: 'opens in a new tab',
    home: 'otvori — home',
  },

  nav: {
    links: [
      { label: 'How it works', href: '/en/#kako-radi' },
      { label: 'What you get', href: '/en/#sta-dobijas' },
      { label: 'Demo', href: '/en/#demo' },
      { label: 'Pricing', href: '/en/#cene' },
      { label: 'FAQ', href: '/en/#pitanja' },
    ],
    signIn: 'Sign in',
    cta: 'Try it free',
  },

  cta: {
    primary: 'Try 30 days free',
    demo: 'See the demo menu',
    quote: 'Ask for a quote',
    note: 'No card. Cancel whenever you like.',
    stickyNote: 'No card',
  },

  hero: {
    eyebrow: 'For cafés, bars and restaurants',
    title: 'The menu that takes orders at the table.',
    titleHighlight: 'orders at the table.',
    sub: 'Guests scan a QR code, the menu opens in the browser and the order reaches the waiter’s phone with the table number. No app, and you change prices from your phone.',
    points: ['No app for guests', 'Menu entered in half an hour', 'Prices changed from your phone'],
    cover: { label: 'Menu', hint: 'Table 7' },
    story: {
      label: 'What ordering from the table looks like',
      description:
        'Animation: a guest scans the QR code on table 7, the menu opens in the browser, the guest adds two items to the cart and sends the order, and the waiter gets it on their phone.',
      stages: ['Scan', 'Open', 'Add', 'Sent'],
      scanHint: 'Point the camera at the code',
      replay: 'Play again',
      waiterNew: 'New order',
      waiterAccept: 'Accept',
      waiterTime: 'just now',
    },
  },

  how: {
    eyebrow: 'How it works',
    title: 'Three steps for the guest. Not a single app.',
    sub: 'From the code on the table to the order on the waiter’s phone takes less time than waving across the terrace.',
    steps: [
      {
        key: 'scan',
        title: 'Scan',
        text: 'The guest points the camera at the code on the table. No install, no sign-up and no need for your Wi‑Fi.',
      },
      {
        key: 'open',
        title: 'Open',
        text: 'The menu opens in the browser in two seconds, in Serbian or English, with today’s prices.',
      },
      {
        key: 'order',
        title: 'Order',
        text: 'The guest picks, adds a note and sends. The order reaches the waiter’s phone with the table number.',
        note: 'Or they just browse — you switch ordering on whenever you like.',
      },
    ],
    more: 'What the guest, the waiter and the owner see',
  },

  features: {
    eyebrow: 'What you get',
    title: 'Everything a shift needs. Nothing that slows it down.',
    sub: 'No three-day training and no thirty-page manual. Anyone who can send a text message can use this.',
    items: {
      orders: {
        title: 'Orders arrive on the waiter’s phone',
        text: 'The guest picks from the menu and sends. The waiter sees the table, the items and the note, accepts with one tap and serves.',
      },
      call: {
        title: 'Call the waiter or ask for the bill, in one tap',
        text: 'Two buttons at the bottom of the menu. The waiter gets a notification with the table number and the guest sees it arrived.',
      },
      prices: {
        title: 'Change prices from your phone',
        text: 'Change the number, press Publish and guests see the new price at once. When something runs out, switch on “Not today” and the dish comes back on the menu by itself at 06:00.',
      },
      allergens: {
        title: 'Allergens and tags',
        text: 'Gluten, milk, eggs, nuts… next to every item, plus vegan, spicy and new tags. No quizzing the waiter.',
      },
      stats: {
        title: 'Statistics per table',
        text: 'See which table scans, what gets viewed and ordered, and when it gets busy.',
      },
      languages: {
        title: 'Serbian and English from one code',
        text: 'The guest picks the language. Same code, same prices, no extra menu to print.',
      },
      branding: {
        title: 'Your logo and your colours',
        text: 'The menu looks like your venue, not like our software.',
        badge: 'Pro',
      },
    },
    visuals: {
      order: {
        table: 'Table 7',
        status: 'New',
        time: '1 min ago',
        lines: ['2 × Flat white', '1 × Avocado toast'],
        note: '“No sugar, please.”',
        accept: 'Accept',
        reject: 'Reject',
      },
      call: { call: 'Call waiter', bill: 'Bill', notified: 'The waiter has been notified' },
      price: { item: 'Flat white', from: 290, to: 310, publish: 'Publish', soldOut: 'Not today', back: 'back at 06:00' },
      stats: {
        caption: 'Scans today',
        tables: [
          { label: 'Table 3', value: 9 },
          { label: 'Table 7', value: 14 },
          { label: 'Table 8', value: 6 },
          { label: 'Garden 2', value: 11 },
          { label: 'Bar', value: 4 },
        ],
      },
      languages: { primary: 'EN', alt: 'SR', samplePrimary: 'Serbian coffee', sampleAlt: 'Domaća kafa' },
      branding: { sample: 'Bašta kod Lipe', colours: ['green', 'terracotta', 'plum', 'navy'] },
    },
  },

  demo: {
    eyebrow: 'Try it now',
    title: 'Take a seat at table 7 and order.',
    sub: 'This is a real, clickable menu, not a recording. Add something to the cart, send it and watch the order reach the waiter.',
    hints: ['Add items to the cart', 'Send to the waiter', 'Accept the order as the waiter'],
    guestLabel: 'Guest’s phone',
    waiterLabel: 'Waiter’s phone',
    waiter: {
      title: 'Orders',
      empty: 'No orders yet.',
      emptyHint: 'Order something on the guest’s phone and it will show up here.',
      newBadge: 'New',
      acceptedBadge: 'Accepted',
      accept: 'Accept',
      deliver: 'Delivered',
      delivered: 'Delivered',
      justNow: 'just now',
      callTitle: 'Waiter called',
      billTitle: 'Bill requested',
      done: 'Done',
      reset: 'Start over',
    },
    loading: 'Loading the demo menu…',
    realDemo: 'Open the real demo menu on your phone',
  },

  setup: {
    eyebrow: 'Menu entry and QR cards',
    title: 'No time? We’ll come to you.',
    text: 'We come to your venue, enter the whole menu with photos and translation, and leave printed QR stands and cards on every table. You only confirm the prices.',
    list: [
      'The whole menu entered, with photos',
      'English translation',
      'A QR card and stand for every table, printed and delivered',
      'A 15-minute walkthrough for the shift',
    ],
    price: 'from 6,000 RSD',
    priceNote: 'One-off. Depends on the number of tables.',
    card: { logo: 'Your logo', table: 'Table' },
  },

  proof: {
    eyebrow: 'Where we are',
    title: 'On tables in Belgrade, Novi Sad and Niš.',
    cities: ['Belgrade', 'Novi Sad', 'Niš'],
    // PLACEHOLDER: same invented names as the Serbian site. Replace with real venues (with their consent) before launch.
    logos: sr.proof.logos,
    logosNote: 'The names and quotes below are examples until the real ones arrive.',
    placeholderTag: 'Example',
    // PLACEHOLDER: invented quotes. `placeholder: true` draws the visible “Example” tag.
    testimonials: [
      {
        quote: 'Since guests order from the table, the waiters run less for orders and carry more.',
        name: 'First Last',
        role: 'tavern owner',
        city: 'Belgrade',
        placeholder: true,
      },
      {
        quote: 'I change the price of draught beer from the kitchen, in ten seconds. The printed menus stay in a drawer.',
        name: 'First Last',
        role: 'bistro owner',
        city: 'Novi Sad',
        placeholder: true,
      },
      {
        quote: 'I thought older guests would complain. They scan without asking.',
        name: 'First Last',
        role: 'restaurant manager',
        city: 'Niš',
        placeholder: true,
      },
    ],
  },

  pricing: {
    eyebrow: 'Pricing',
    title: 'Two prices. No small print.',
    sub: 'The first 30 days are free and we don’t ask for a card. After that you pick a plan or simply don’t continue.',
    toggleLabel: 'Billing period',
    monthly: 'Monthly',
    yearly: 'Yearly',
    yearlyBadge: '2 months free',
    perMonth: 'RSD / month',
    perYear: 'RSD / year',
    yearlySaving: 'You save {amount} RSD a year',
    popular: 'Most popular',
    plans: {
      starter: {
        name: 'Starter',
        forWho: 'For one venue',
        features: [
          'One venue',
          'Unlimited menu items',
          'Ordering and call waiter',
          'QR codes for every table',
          'Serbian + English',
          'Basic statistics',
        ],
      },
      pro: {
        name: 'Pro',
        forWho: 'For several venues or more languages',
        inherits: 'Everything in Starter, plus:',
        features: [
          'Up to 3 venues under one account',
          'More languages',
          'Branding: your logo and colours',
          'Advanced statistics by table and hour',
          'Priority support',
        ],
        extraVenue: {
          monthly: 'Each further venue +{price} RSD a month',
          yearly: 'Each further venue +{price} RSD a year',
        },
      },
    },
    trialNote: '30 days free, no card.',
    setupLine:
      'Menu entry and QR cards for the tables: from 6,000 RSD one-off, depending on the number of tables. A further venue with the same menu: 3,000 RSD.',
    more: 'All about pricing',
  },

  faq: {
    eyebrow: 'FAQ',
    title: 'The questions everybody asks us.',
    sub: 'Yours isn’t here? Write to',
    groups: [
      {
        id: 'guests',
        title: 'Guests and the menu',
        items: [
          {
            q: 'Do guests have to install an app?',
            a: 'No. They point the camera at the code and the menu opens in the browser. No download and no registration.',
          },
          {
            q: 'What if the internet in the venue is weak?',
            a: 'Guests use their own mobile data, not your Wi-Fi. The menu is light and opens on a weak signal too. Keep a couple of printed menus just in case.',
          },
          {
            q: 'Does it work on older phones?',
            a: 'Yes. A phone with a camera and a browser is enough, which is everything since 2017. A short link under the code covers phones without a reader.',
          },
          {
            q: 'Do I have to switch ordering on?',
            a: 'No. You choose: menu only, menu with call-waiter, or full ordering. In a rush you pause it with one switch and the menu keeps working.',
          },
        ],
      },
      {
        id: 'setup',
        title: 'Setting up and working a shift',
        items: [
          {
            q: 'How long does setup take?',
            a: 'You open an account in a minute and enter an average café menu in half an hour — by hand or by importing an Excel sheet. Print the QR codes and you are done. If you have no time, we come and enter everything for you.',
          },
          {
            q: 'Do I need special equipment?',
            a: 'No. The phone or tablet your waiters already have is enough. A new order makes a sound, so nobody has to watch a screen. No printer, no tablets on tables and no special guest Wi‑Fi.',
          },
          {
            q: 'How do waiters get access?',
            a: 'You send them an e-mail invitation or give them a six-digit join code. Waiters take orders and switch off dishes that have run out, while prices and settings can be locked with your PIN.',
          },
          {
            q: 'How do I get QR codes for the tables?',
            a: 'For every table you download the code as an image, or the whole print sheet as a PDF, and print it wherever you like. Or order ready-made cards and stands from us as part of menu entry.',
          },
          {
            q: 'How do I change prices, and what when something runs out?',
            a: 'Open otvori.menu on your phone, change the price and press Publish. When something runs out, switch on “Not today”. The dish comes back on the menu by itself at 06:00.',
          },
          {
            q: 'Is it connected to the cash register?',
            a: 'otvori does not replace your fiscal cash register: the order reaches the waiter and you ring up the bill as you do now. If you want orders to go straight to the register, write to us — we set up integrations by agreement and it depends on the register you use.',
          },
        ],
      },
      {
        id: 'pricing',
        title: 'Pricing and cancelling',
        items: [
          {
            q: 'What happens after 30 days?',
            a: 'You pick Starter or Pro and carry on. If you don’t want to, there is nothing to cancel: we never asked for a card, so there is nothing to charge.',
          },
          {
            q: 'Can I have several venues?',
            a: 'Yes. Pro includes up to 3 venues under one account, each further one is 990 RSD a month. Every venue has its own menu, codes and statistics. If a further venue has the same menu, menu entry for it is 3,000 RSD one-off.',
          },
          {
            q: 'How do I cancel?',
            a: 'With one click in the settings. No phone call and no notice period. The menu works until the end of the paid period.',
          },
        ],
      },
    ],
  },

  finalCta: {
    title: 'Open a menu on every table.',
    text: 'You open an account in a minute. For the first 30 days you pay nothing.',
  },

  footer: {
    description: 'Digital menu and table ordering for cafés, bars and restaurants. Guests scan, open and order.',
    columns: [
      {
        title: 'Product',
        links: [
          { label: 'How it works', href: '/en/how-it-works/' },
          { label: 'What you get', href: '/en/#sta-dobijas' },
          { label: 'Demo', href: '/en/#demo' },
          { label: 'Pricing', href: '/en/pricing/' },
          { label: 'FAQ', href: '/en/#pitanja' },
        ],
      },
      {
        title: 'Account',
        links: [
          { label: 'Try it free', href: links.register },
          { label: 'Sign in', href: links.signIn },
          { label: 'Demo menu', href: links.demoMenu },
          { label: 'Contact', href: '/en/contact/' },
        ],
      },
    ],
    contactTitle: 'Contact',
    copyright: `© ${brand.foundingYear} ${brand.domain} · Belgrade`,
  },

  pages: {
    how: {
      eyebrow: 'How it works',
      title: 'From the code on the table to the order with the waiter.',
      sub: 'The guest installs nothing, the waiter learns nothing new, and you change everything from your phone.',
      rolesTitle: 'Who sees what',
      roles: [
        {
          key: 'guest',
          title: 'Guest',
          points: [
            'Scans the code with the phone camera and the menu opens in the browser.',
            'Picks a language and sees allergens and tags next to every item.',
            'Orders, calls the waiter or asks for the bill in one tap.',
            'Follows the status: sent, accepted, delivered.',
          ],
        },
        {
          key: 'waiter',
          title: 'Waiter',
          points: [
            'A new order makes a sound on the phone.',
            'Sees the table, the items and the note, and accepts with one tap.',
            'If something can’t be done, rejects it with a reason the guest sees at once.',
            'Switches off a dish that has run out with one switch.',
          ],
        },
        {
          key: 'owner',
          title: 'Owner',
          points: [
            'Changes prices and items from the phone and publishes them in one tap.',
            'Locks prices and settings with a PIN, so nobody changes them mid-shift.',
            'Sees which table scans, what gets ordered and when it gets busy.',
            'Pauses ordering in a rush, while the menu keeps working.',
          ],
        },
      ],
      rolloutTitle: 'Set up in one afternoon',
      rolloutSub: 'Four steps from sign-up to the first scan.',
      rollout: [
        { title: 'Open an account', text: 'E-mail, password and the name of the venue. No card.', time: '1 minute' },
        {
          title: 'Enter the menu',
          text: 'By hand, by importing an Excel sheet — or we come and enter everything.',
          time: 'about half an hour',
        },
        {
          title: 'Print the codes',
          text: 'A PDF with a code for every table, or ready-made cards and stands from us.',
          time: '10 minutes',
        },
        {
          title: 'Switch ordering on',
          text: 'Right away, tomorrow or never — the menu works without it too.',
          time: 'whenever you like',
        },
      ],
    },
    pricing: {
      eyebrow: 'Pricing',
      title: 'One price a month. No small print.',
      sub: '30 days free, no card. Paying yearly gives you two months free.',
      faqTitle: 'About pricing and cancelling',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Write to us. A person answers.',
      sub: 'For a quote for menu entry and QR cards, the name of the venue and the number of tables are enough.',
      form: {
        legend: 'Message for otvori',
        topicLabel: 'What are you interested in?',
        topics: [
          { value: 'Menu entry and QR cards', label: 'Menu entry and QR cards' },
          { value: 'A question about the plans', label: 'A question about the plans' },
          { value: 'Something else', label: 'Something else' },
        ],
        name: 'Full name',
        venue: 'Venue name',
        city: 'City',
        tables: 'Number of tables',
        tablesHint: 'Roughly, for the card quote.',
        reach: 'Phone or e-mail',
        reachHint: 'Where we should answer.',
        message: 'Message',
        messagePlaceholder: 'E.g. we have 18 tables and a garden, the menu is two pages…',
        optional: 'optional',
        submit: 'Send message',
        required: 'This field is required.',
        errorSummary: 'Fill in the marked fields and send again.',
        sentTitle: 'Your message is ready in your mail app.',
        sentText:
          'We opened your e-mail app with the message filled in — all that is left is to press Send. If nothing opened, copy the message and send it to',
        copy: 'Copy message',
        copied: 'Copied',
        mailSubject: 'Enquiry from the website',
      },
      directTitle: 'Or directly',
      directText: 'We answer fastest by e-mail.',
      city: 'Belgrade',
      promises: [
        'A menu-entry quote comes with an exact price, no “from–to”.',
        'We don’t call you unless you asked for a call.',
        'We use your details only to answer you.',
      ],
    },
    notFound: {
      title: 'This page is not on the menu.',
      text: 'The link is wrong or the page has moved. Everything important is on the home page.',
      back: 'Back to the home page',
    },
  },

  demoMenu,
};
