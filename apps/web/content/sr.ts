import { brand, links } from '@/lib/site';
import type { SiteContent } from './types';

/**
 * Sav tekst sajta na srpskom (latinica, "ti" obraćanje) — izvor istine; `content/en.ts` je prevod.
 * Cene i spoljni linkovi su u `lib/site.ts`.
 */
export const sr: SiteContent = {
  locale: 'sr',
  htmlLang: 'sr-Latn',
  ogLocale: 'sr_RS',
  tagline: 'Skeniraj. Otvori. Naruči.',
  taglineParts: ['Skeniraj.', 'Otvori.', 'Naruči.'],
  routes: { home: '/', how: '/kako-radi/', pricing: '/cene/', contact: '/kontakt/' },
  langSwitch: { label: 'Jezik', name: 'English', short: 'EN', href: '/en/', hrefLang: 'en' },
  printCard: {
    logo: 'TVOJ LOGO',
    note: 'Štampa na 300 g mat papiru, 90 × 90 mm, jednostrano. Link ispod koda ostaje za telefone bez čitača.',
    print: 'Štampaj',
    table: 'Sto',
  },

  meta: {
    siteName: 'otvori',
    home: {
      title: 'otvori — QR meni i naručivanje sa stola za kafiće, kafane i restorane',
      description:
        'Gost skenira QR kod, meni se otvori u pretraživaču i narudžbina stiže konobaru na telefon, sa brojem stola. Bez aplikacije. Cene menjaš sa telefona. 30 dana besplatno, bez kartice.',
    },
    how: {
      title: 'Kako radi QR meni sa naručivanjem — otvori',
      description:
        'Tri koraka za gosta: skeniraj, otvori, naruči. Šta vidi gost, šta konobar, a šta vlasnik — i kako izgleda uvođenje u lokal za jedno popodne.',
    },
    pricing: {
      title: 'Cene — Starter 1.490 RSD, Pro 2.990 RSD mesečno — otvori',
      description:
        'Starter 1.490 RSD i Pro 2.990 RSD mesečno, godišnje dva meseca gratis. 30 dana besplatno, bez kartice. Unos menija i QR kartice od 6.000 RSD.',
    },
    contact: {
      title: 'Kontakt i ponuda za unos menija — otvori',
      description:
        'Zatraži ponudu za unos menija i štampu QR kartica ili postavi pitanje. Odgovaramo na zdravo@otvori.menu.',
    },
    ogImage: '/og.png',
    ogAlt: 'otvori — Skeniraj. Otvori. Naruči.',
  },

  a11y: {
    skipToContent: 'Preskoči na sadržaj',
    openMenu: 'Otvori navigaciju',
    closeMenu: 'Zatvori navigaciju',
    mainNav: 'Glavna navigacija',
    footerNav: 'Linkovi u podnožju',
    externalLink: 'otvara se u novoj kartici',
    home: 'otvori — početna',
  },

  nav: {
    links: [
      { label: 'Kako radi', href: '/#kako-radi' },
      { label: 'Šta dobijaš', href: '/#sta-dobijas' },
      { label: 'Demo', href: '/#demo' },
      { label: 'Cene', href: '/#cene' },
      { label: 'Pitanja', href: '/#pitanja' },
    ],
    signIn: 'Prijava',
    cta: 'Probaj besplatno',
  },

  cta: {
    primary: 'Probaj 30 dana besplatno',
    demo: 'Pogledaj demo meni',
    quote: 'Zatraži ponudu',
    note: 'Bez kartice. Otkazuješ kad hoćeš.',
    stickyNote: 'Bez kartice',
  },

  hero: {
    eyebrow: 'Za kafiće, kafane i restorane',
    title: 'Meni koji sam prima narudžbine sa stola.',
    titleHighlight: 'narudžbine sa stola.',
    sub: 'Gost skenira QR kod, meni se otvori u pretraživaču i narudžbina stigne konobaru na telefon, sa brojem stola. Bez aplikacije, a cene menjaš sa telefona.',
    points: ['Bez aplikacije za gosta', 'Meni uneseš za pola sata', 'Cene menjaš sa telefona'],
    cover: { label: 'Meni', hint: 'Sto 7' },
    story: {
      label: 'Kako izgleda naručivanje sa stola',
      description:
        'Animacija: gost skenira QR kod na stolu 7, meni se otvori u pretraživaču, gost doda dve stavke u korpu i pošalje narudžbinu, a konobar je dobije na telefon.',
      stages: ['Skeniraj', 'Otvori', 'Dodaj', 'Poslato'],
      scanHint: 'Uperi kameru u kod',
      replay: 'Pusti ponovo',
      waiterNew: 'Nova narudžbina',
      waiterAccept: 'Prihvati',
      waiterTime: 'upravo sad',
    },
  },

  how: {
    eyebrow: 'Kako radi',
    title: 'Tri koraka za gosta. Nijedna aplikacija.',
    sub: 'Od koda na stolu do narudžbine kod konobara prođe manje nego što traje dozivanje preko bašte.',
    steps: [
      {
        key: 'scan',
        title: 'Skeniraj',
        text: 'Gost uperi kameru u kod na stolu. Bez instalacije, bez prijave i bez tvog Wi‑Fi‑ja.',
      },
      {
        key: 'open',
        title: 'Otvori',
        text: 'Meni se otvori u pretraživaču za dve sekunde, na srpskom ili engleskom, sa cenama od danas.',
      },
      {
        key: 'order',
        title: 'Naruči',
        text: 'Gost izabere, doda napomenu i pošalje. Narudžbina stigne konobaru na telefon, sa brojem stola.',
        note: 'Ili samo pogleda meni — naručivanje uključuješ kad hoćeš.',
      },
    ],
    more: 'Šta vide gost, konobar i vlasnik',
  },

  features: {
    eyebrow: 'Šta dobijaš',
    title: 'Sve što smena traži. Ništa što je usporava.',
    sub: 'Nema obuke od tri dana ni uputstva od trideset strana. Ko ume da pošalje poruku, ume i ovo.',
    items: {
      orders: {
        title: 'Narudžbine stižu konobaru na telefon',
        text: 'Gost bira iz menija i pošalje. Konobar vidi sto, stavke i napomenu, prihvati jednim dodirom i nosi.',
      },
      call: {
        title: 'Poziv konobara i račun, jednim dodirom',
        text: 'Dva dugmeta na dnu menija. Konobar dobije obaveštenje sa brojem stola, a gost vidi da je stiglo.',
      },
      prices: {
        title: 'Cene menjaš sa telefona',
        text: 'Promeniš broj, pritisneš Objavi i gost odmah vidi novu cenu. Kad nešto nestane, uključiš „Nema danas” i jelo se samo vrati na meni u 06:00.',
      },
      allergens: {
        title: 'Alergeni i oznake',
        text: 'Gluten, mleko, jaja, orašasti plodovi… uz svaku stavku, plus oznake vegansko, ljuto i novo. Bez zapitkivanja konobara.',
      },
      stats: {
        title: 'Statistika po stolu',
        text: 'Vidiš koji sto skenira, šta se gleda i naručuje i kad je gužva.',
      },
      languages: {
        title: 'Srpski i engleski sa jednog koda',
        text: 'Gost bira jezik. Isti kod, iste cene, nijedan dodatni meni za štampu.',
      },
      branding: {
        title: 'Tvoj logo i tvoje boje',
        text: 'Meni izgleda kao tvoj lokal, ne kao naš softver.',
        badge: 'Pro',
      },
    },
    visuals: {
      order: {
        table: 'Sto 7',
        status: 'Nova',
        time: 'pre 1 min',
        lines: ['2 × Flat white', '1 × Tost sa avokadom'],
        note: '„Bez šećera, molim.”',
        accept: 'Prihvati',
        reject: 'Odbij',
      },
      call: { call: 'Pozovi konobara', bill: 'Račun', notified: 'Konobar je obavešten' },
      price: { item: 'Flat white', from: 290, to: 310, publish: 'Objavi', soldOut: 'Nema danas', back: 'vraća se u 06:00' },
      stats: {
        caption: 'Skeniranja danas',
        tables: [
          { label: 'Sto 3', value: 9 },
          { label: 'Sto 7', value: 14 },
          { label: 'Sto 8', value: 6 },
          { label: 'Bašta 2', value: 11 },
          { label: 'Šank', value: 4 },
        ],
      },
      languages: { primary: 'SR', alt: 'EN', samplePrimary: 'Domaća kafa', sampleAlt: 'Serbian coffee' },
      branding: { sample: 'Bašta kod Lipe', colours: ['zelena', 'terakota', 'šljiva', 'teget'] },
    },
  },

  demo: {
    eyebrow: 'Probaj odmah',
    title: 'Sedi za sto\u00a07 i naruči.',
    sub: 'Ovo je pravi klikabilan meni, ne snimak. Dodaj nešto u korpu, pošalji i gledaj kako narudžbina stiže konobaru.',
    hints: ['Dodaj stavke u korpu', 'Pošalji konobaru', 'Prihvati narudžbinu kao konobar'],
    guestLabel: 'Telefon gosta',
    waiterLabel: 'Telefon konobara',
    waiter: {
      title: 'Narudžbine',
      empty: 'Još nema narudžbina.',
      emptyHint: 'Naruči nešto na telefonu gosta i stići će ovde.',
      newBadge: 'Nova',
      acceptedBadge: 'Prihvaćena',
      accept: 'Prihvati',
      deliver: 'Doneto',
      delivered: 'Doneto',
      justNow: 'upravo sad',
      callTitle: 'Poziv konobara',
      billTitle: 'Traži račun',
      done: 'Rešeno',
      reset: 'Počni ispočetka',
    },
    loading: 'Učitavam demo meni…',
    realDemo: 'Otvori pravi demo meni na svom telefonu',
  },

  setup: {
    eyebrow: 'Unos menija i QR kartice',
    title: 'Nemaš vremena? Dođemo mi.',
    text: 'Dođemo u lokal, unesemo ceo meni sa slikama i prevodom i ostavimo odštampane QR stalke i kartice na svakom stolu. Ti samo potvrdiš cene.',
    list: [
      'Unos celog menija sa fotografijama',
      'Prevod na engleski',
      'QR kartica i stalak za svaki sto, odštampano i dostavljeno',
      'Obuka od 15 minuta za smenu',
    ],
    price: 'od 6.000 RSD',
    priceNote: 'Jednokratno. Zavisi od broja stolova.',
    card: { logo: 'Tvoj logo', table: 'Sto' },
  },

  proof: {
    eyebrow: 'Gde nas ima',
    title: 'Na stolovima u Beogradu, Novom Sadu i Nišu.',
    cities: ['Beograd', 'Novi Sad', 'Niš'],
    // PLACEHOLDER: izmišljeni nazivi. Zameni logotipima stvarnih lokala (uz njihovu saglasnost) pre objave.
    logos: ['Kafana Kod Duda', 'Bistro Kej', 'Caffe Trem', 'Pivnica Bačva', 'Poslastičarnica Višnja', 'Pekara Zrno'],
    logosNote: 'Nazivi i izjave ispod su primeri dok ne stignu pravi.',
    placeholderTag: 'Primer',
    // PLACEHOLDER: izmišljene izjave. `placeholder: true` crta vidljivu oznaku „Primer”; postavi na false kad uneseš pravu.
    testimonials: [
      {
        quote: 'Otkad gosti naručuju sa stola, konobari manje trče po narudžbinu, a više nose.',
        name: 'Ime Prezime',
        role: 'vlasnik kafane',
        city: 'Beograd',
        placeholder: true,
      },
      {
        quote: 'Cenu točenog promenim iz kuhinje, za deset sekundi. Štampani meniji mi stoje u fioci.',
        name: 'Ime Prezime',
        role: 'vlasnica bistroa',
        city: 'Novi Sad',
        placeholder: true,
      },
      {
        quote: 'Mislio sam da će stariji gosti da se bune. Skeniraju bez pitanja.',
        name: 'Ime Prezime',
        role: 'menadžer restorana',
        city: 'Niš',
        placeholder: true,
      },
    ],
  },

  pricing: {
    eyebrow: 'Cene',
    title: 'Dve cene. Nijedno sitno slovo.',
    sub: 'Prvih 30 dana je besplatno i ne tražimo karticu. Posle biraš paket ili jednostavno ne nastaviš.',
    toggleLabel: 'Period naplate',
    monthly: 'Mesečno',
    yearly: 'Godišnje',
    yearlyBadge: '2 meseca gratis',
    perMonth: 'RSD / mesec',
    perYear: 'RSD / godina',
    yearlySaving: 'Štediš {amount} RSD godišnje',
    popular: 'Najpopularnije',
    plans: {
      starter: {
        name: 'Starter',
        forWho: 'Za jedan lokal',
        features: [
          'Jedan lokal',
          'Meni bez ograničenja stavki',
          'Naručivanje i poziv konobara',
          'QR kodovi za sve stolove',
          'Srpski + engleski',
          'Osnovna statistika',
        ],
      },
      pro: {
        name: 'Pro',
        forWho: 'Za više lokala ili više jezika',
        inherits: 'Sve iz Startera, plus:',
        features: [
          'Do 3 lokala pod jednim nalogom',
          'Više jezika',
          'Brending: tvoj logo i boje',
          'Napredna statistika po stolu i satu',
          'Prioritetna podrška',
        ],
        extraVenue: {
          monthly: 'Svaki sledeći lokal +{price} RSD mesečno',
          yearly: 'Svaki sledeći lokal +{price} RSD godišnje',
        },
      },
    },
    trialNote: '30 dana besplatno, bez kartice.',
    setupLine:
      'Unos menija i QR kartice za stolove: od 6.000 RSD jednokratno, zavisi od broja stolova. Dodatni lokal sa istim menijem: 3.000 RSD.',
    more: 'Sve o cenama',
  },

  faq: {
    eyebrow: 'Pitanja',
    title: 'Pitanja koja nam svi postave.',
    sub: 'Nema tvog? Piši na',
    groups: [
      {
        id: 'guests',
        title: 'Gosti i meni',
        items: [
          {
            q: 'Da li gost mora da instalira aplikaciju?',
            a: 'Ne. Uperi kameru u kod i meni se otvori u pretraživaču. Bez preuzimanja i bez registracije.',
          },
          {
            q: 'Šta ako je slab internet u lokalu?',
            a: 'Gost koristi svoj mobilni internet, ne tvoj Wi-Fi. Meni je lagan i otvara se i na slabom signalu. Za svaki slučaj, drži par štampanih menija.',
          },
          {
            q: 'Radi li na starijim telefonima?',
            a: 'Da. Dovoljan je telefon sa kamerom i pretraživačem, što je sve od 2017. naovamo. Ispod koda stoji i kratak link za one bez čitača.',
          },
          {
            q: 'Moram li da uključim naručivanje?',
            a: 'Ne. Biraš sam: samo meni, meni sa pozivom konobara ili puno naručivanje. U gužvi ga pauziraš jednim prekidačem, a meni i dalje radi.',
          },
        ],
      },
      {
        id: 'setup',
        title: 'Uvođenje i rad u smeni',
        items: [
          {
            q: 'Koliko traje uvođenje?',
            a: 'Nalog otvoriš za minut, a meni prosečnog kafića uneseš za pola sata — ručno ili uvozom iz Excel tabele. Odštampaš QR kodove i gotovo. Ako nemaš vremena, dođemo mi i unesemo sve umesto tebe.',
          },
          {
            q: 'Treba li mi posebna oprema?',
            a: 'Ne. Dovoljan je telefon ili tablet koji konobari već imaju. Nova narudžbina se oglasi zvukom, pa niko ne mora da gleda u ekran. Nema štampača, nema tableta po stolovima i nema posebnog Wi‑Fi‑ja za goste.',
          },
          {
            q: 'Kako konobari dobijaju pristup?',
            a: 'Pošalješ im pozivnicu na e-mail ili im daš šestocifreni kod za pridruživanje. Konobari primaju narudžbine i isključuju jela kojih nema, a cene i podešavanja možeš da zaključaš svojim PIN-om.',
          },
          {
            q: 'Kako dobijam QR kodove za stolove?',
            a: 'Za svaki sto preuzmeš kod kao sliku ili ceo list za štampu u PDF-u i odštampaš gde hoćeš. Ili od nas naručiš gotove kartice i stalke, u okviru unosa menija.',
          },
          {
            q: 'Kako menjam cene i šta kad nešto nestane?',
            a: 'Otvoriš otvori.menu na telefonu, promeniš cenu i pritisneš Objavi. Kad nešto nestane, uključiš „Nema danas”. Jelo se samo vrati na meni u 06:00.',
          },
          {
            q: 'Da li je povezano sa kasom?',
            a: 'otvori ne zamenjuje fiskalnu kasu: narudžbina stiže konobaru, a račun kucaš kao i do sada. Ako želiš da narudžbine idu pravo na kasu, piši nam — povezivanje radimo po dogovoru i zavisi od kase koju koristiš.',
          },
        ],
      },
      {
        id: 'pricing',
        title: 'Cene i otkazivanje',
        items: [
          {
            q: 'Šta se dešava posle 30 dana?',
            a: 'Izabereš Starter ili Pro i nastaviš. Ako ne želiš, ne moraš ništa da otkazuješ: karticu nismo ni tražili, pa nema šta da se naplati.',
          },
          {
            q: 'Mogu li da imam više lokala?',
            a: 'Da. Pro uključuje do 3 lokala pod jednim nalogom, svaki sledeći je 990 RSD mesečno. Svaki lokal ima svoj meni, kodove i statistiku. Ako dodatni lokal ima isti meni, unos menija za njega je 3.000 RSD jednokratno.',
          },
          {
            q: 'Kako otkazujem?',
            a: 'Jednim klikom u podešavanjima. Bez poziva i bez otkaznog roka. Meni radi do kraja plaćenog perioda.',
          },
        ],
      },
    ],
  },

  finalCta: {
    title: 'Otvori meni na svakom stolu.',
    text: 'Nalog otvoriš za minut. Prvih 30 dana ne plaćaš ništa.',
  },

  footer: {
    description:
      'Digitalni meni i naručivanje sa stola za kafiće, kafane i restorane. Gost skenira, otvori i naruči.',
    columns: [
      {
        title: 'Proizvod',
        links: [
          { label: 'Kako radi', href: '/kako-radi/' },
          { label: 'Šta dobijaš', href: '/#sta-dobijas' },
          { label: 'Demo', href: '/#demo' },
          { label: 'Cene', href: '/cene/' },
          { label: 'Pitanja', href: '/#pitanja' },
          { label: 'Blog', href: '/blog/' },
        ],
      },
      {
        title: 'Nalog',
        links: [
          { label: 'Probaj besplatno', href: links.register },
          { label: 'Prijava', href: links.signIn },
          { label: 'Demo meni', href: links.demoMenu },
          { label: 'Kontakt', href: '/kontakt/' },
        ],
      },
    ],
    contactTitle: 'Kontakt',
    copyright: `© ${brand.foundingYear} ${brand.domain} · ${brand.city}`,
  },

  pages: {
    how: {
      eyebrow: 'Kako radi',
      title: 'Od koda na stolu do narudžbine kod konobara.',
      sub: 'Gost ne instalira ništa, konobar ne uči ništa novo, a ti sve menjaš sa telefona.',
      rolesTitle: 'Ko šta vidi',
      roles: [
        {
          key: 'guest',
          title: 'Gost',
          points: [
            'Skenira kod kamerom telefona i meni se otvori u pretraživaču.',
            'Bira jezik i vidi alergene i oznake uz svaku stavku.',
            'Naruči, pozove konobara ili zatraži račun jednim dodirom.',
            'Prati status: poslato, prihvaćeno, doneto.',
          ],
        },
        {
          key: 'waiter',
          title: 'Konobar',
          points: [
            'Nova narudžbina se oglasi zvukom na telefonu.',
            'Vidi sto, stavke i napomenu i prihvati jednim dodirom.',
            'Ako nešto ne može, odbije uz razlog koji gost odmah vidi.',
            'Jelo kog nema isključi jednim prekidačem.',
          ],
        },
        {
          key: 'owner',
          title: 'Vlasnik',
          points: [
            'Menja cene i stavke sa telefona i objavi ih jednim dodirom.',
            'Zaključa cene i podešavanja PIN-om, da ih niko ne menja u smeni.',
            'Vidi koji sto skenira, šta se naručuje i kad je gužva.',
            'U gužvi pauzira naručivanje, a meni i dalje radi.',
          ],
        },
      ],
      rolloutTitle: 'Uvođenje za jedno popodne',
      rolloutSub: 'Četiri koraka od registracije do prvog skeniranja.',
      rollout: [
        { title: 'Otvoriš nalog', text: 'E-mail, lozinka i naziv lokala. Bez kartice.', time: '1 minut' },
        {
          title: 'Uneseš meni',
          text: 'Ručno, uvozom iz Excel tabele — ili dođemo mi i unesemo sve.',
          time: 'oko pola sata',
        },
        {
          title: 'Odštampaš kodove',
          text: 'PDF sa kodom za svaki sto, ili gotove kartice i stalci od nas.',
          time: '10 minuta',
        },
        {
          title: 'Uključiš naručivanje',
          text: 'Odmah, sutra ili nikad — meni radi i bez njega.',
          time: 'kad hoćeš',
        },
      ],
    },
    pricing: {
      eyebrow: 'Cene',
      title: 'Jedna cena mesečno. Bez sitnih slova.',
      sub: '30 dana besplatno, bez kartice. Godišnje plaćanje ti poklanja dva meseca.',
      faqTitle: 'O cenama i otkazivanju',
    },
    contact: {
      eyebrow: 'Kontakt',
      title: 'Piši nam. Odgovara čovek.',
      sub: 'Za ponudu za unos menija i QR kartice dovoljni su naziv lokala i broj stolova.',
      form: {
        legend: 'Poruka za otvori',
        topicLabel: 'Šta te zanima?',
        topics: [
          { value: 'Unos menija i QR kartice', label: 'Unos menija i QR kartice' },
          { value: 'Pitanje o paketima', label: 'Pitanje o paketima' },
          { value: 'Nešto drugo', label: 'Nešto drugo' },
        ],
        name: 'Ime i prezime',
        venue: 'Naziv lokala',
        city: 'Grad',
        tables: 'Broj stolova',
        tablesHint: 'Otprilike, zbog ponude za kartice.',
        reach: 'Telefon ili e-mail',
        reachHint: 'Gde da ti odgovorimo.',
        message: 'Poruka',
        messagePlaceholder: 'Npr. imamo 18 stolova i baštu, meni je na dve strane…',
        optional: 'nije obavezno',
        submit: 'Pošalji poruku',
        required: 'Ovo polje je obavezno.',
        errorSummary: 'Popuni označena polja pa pošalji ponovo.',
        sentTitle: 'Poruka je spremna u tvojoj pošti.',
        sentText:
          'Otvorili smo tvoju aplikaciju za e-poštu sa popunjenom porukom — ostaje samo da pritisneš Pošalji. Ako se ništa nije otvorilo, kopiraj poruku i pošalji je na',
        copy: 'Kopiraj poruku',
        copied: 'Kopirano',
        mailSubject: 'Upit sa sajta',
      },
      directTitle: 'Ili direktno',
      directText: 'Najbrže odgovaramo na e-mail.',
      city: brand.city,
      promises: [
        'Ponuda za unos menija stiže sa tačnom cenom, bez „od–do”.',
        'Ne zovemo te ako nisi tražio poziv.',
        'Tvoje podatke koristimo samo da ti odgovorimo.',
      ],
    },
    notFound: {
      title: 'Ova strana nije na meniju.',
      text: 'Link je pogrešan ili je strana pomerena. Sve važno je na početnoj.',
      back: 'Nazad na početnu',
    },
  },

  demoMenu: {
    venue: 'Bašta kod Lipe',
    venueInitial: 'L',
    tagline: { primary: 'Kafa, doručak i roštilj', alt: 'Coffee, breakfast & grill' },
    tableNumber: 7,
    orderNumber: 142,
    categories: [
      {
        id: 'kafa',
        label: { primary: 'Kafa', alt: 'Coffee' },
        icon: 'coffee',
        items: [
          {
            id: 'flat-white',
            name: { primary: 'Flat white', alt: 'Flat white' },
            description: { primary: 'Dupli ristreto, baršunasto mleko.', alt: 'Double ristretto, silky milk.' },
            price: 290,
            allergens: ['M'],
          },
          {
            id: 'domaca-kafa',
            name: { primary: 'Domaća kafa', alt: 'Serbian coffee' },
            description: { primary: 'Kuvana u džezvi, uz ratluk.', alt: 'Brewed in a džezva, with Turkish delight.' },
            price: 200,
          },
          {
            id: 'kapucino',
            name: { primary: 'Kapućino', alt: 'Cappuccino' },
            description: { primary: 'Espreso, mleko, gusta pena.', alt: 'Espresso, milk, thick foam.' },
            price: 260,
            allergens: ['M'],
          },
          {
            id: 'espreso',
            name: { primary: 'Espreso', alt: 'Espresso' },
            description: { primary: 'Kratak i jak, sa kremom.', alt: 'Short and strong, with crema.' },
            price: 190,
          },
        ],
      },
      {
        id: 'dorucak',
        label: { primary: 'Doručak', alt: 'Breakfast' },
        icon: 'egg',
        items: [
          {
            id: 'tost-avokado',
            name: { primary: 'Tost sa avokadom', alt: 'Avocado toast' },
            description: { primary: 'Hleb sa kvascem, avokado, poširano jaje.', alt: 'Sourdough, avocado, poached egg.' },
            price: 620,
            allergens: ['G', 'E'],
            tag: 'new',
          },
          {
            id: 'omlet',
            name: { primary: 'Omlet sa sirom', alt: 'Cheese omelette' },
            description: { primary: 'Tri jaja, domaći sir, salata.', alt: 'Three eggs, farm cheese, side salad.' },
            price: 490,
            allergens: ['E', 'M'],
          },
          {
            id: 'ustipci',
            name: { primary: 'Uštipci sa kajmakom', alt: 'Fritters with kajmak' },
            description: { primary: 'Topli, iz tiganja, sa mladim kajmakom.', alt: 'Warm from the pan, with fresh kajmak.' },
            price: 450,
            allergens: ['G', 'M'],
            unavailable: true,
          },
        ],
      },
      {
        id: 'rostilj',
        label: { primary: 'Roštilj', alt: 'Grill' },
        icon: 'flame',
        items: [
          {
            id: 'cevapi',
            name: { primary: 'Ćevapi, 10 komada', alt: 'Ćevapi, 10 pieces' },
            description: { primary: 'U lepinji, sa lukom i kajmakom.', alt: 'In flatbread, with onion and kajmak.' },
            price: 890,
            allergens: ['G', 'M'],
          },
          {
            id: 'muckalica',
            name: { primary: 'Leskovačka mućkalica', alt: 'Leskovac mućkalica' },
            description: { primary: 'Meso sa roštilja, paprika, ljuta papričica.', alt: 'Grilled meat, peppers, hot chilli.' },
            price: 950,
            tag: 'spicy',
          },
          {
            id: 'povrce',
            name: { primary: 'Povrće sa roštilja', alt: 'Grilled vegetables' },
            description: { primary: 'Tikvica, paprika, patlidžan, maslinovo ulje.', alt: 'Courgette, pepper, aubergine, olive oil.' },
            price: 520,
            tag: 'vegan',
          },
        ],
      },
      {
        id: 'pica',
        label: { primary: 'Pića', alt: 'Drinks' },
        icon: 'glass',
        items: [
          {
            id: 'limunada',
            name: { primary: 'Domaća limunada', alt: 'Homemade lemonade' },
            description: { primary: 'Ceđeni limun i sveža nana.', alt: 'Fresh lemon juice and mint.' },
            price: 280,
            tag: 'vegan',
          },
          {
            id: 'toceno',
            name: { primary: 'Točeno pivo 0,5', alt: 'Draught beer 0.5 l' },
            description: { primary: 'Svetlo, hladno, sa penom.', alt: 'Pale, cold, with a proper head.' },
            price: 320,
            allergens: ['G'],
          },
          {
            id: 'kisela',
            name: { primary: 'Kisela voda 0,25', alt: 'Sparkling water 0.25 l' },
            description: { primary: 'Flašica, uz čašu sa ledom.', alt: 'Small bottle, glass with ice.' },
            price: 180,
          },
        ],
      },
    ],
    ui: {
      primary: {
        langName: 'SR',
        table: 'Sto',
        kitchenNote: 'Kuhinja do 23:00',
        add: 'Dodaj',
        remove: 'Ukloni',
        unavailable: 'Nema danas',
        itemForms: ['stavka', 'stavke', 'stavki'],
        send: 'Pošalji konobaru',
        total: 'Ukupno',
        cart: 'Korpa',
        emptyCart: 'Korpa je prazna',
        callWaiter: 'Pozovi konobara',
        bill: 'Račun',
        waiterNotified: 'Konobar je obavešten',
        sentTitle: 'Narudžbina poslata',
        sentText: 'Konobar je dobio narudžbinu na telefon.',
        acceptedTitle: 'Prihvaćeno',
        acceptedText: 'Konobar sprema tvoju narudžbinu.',
        orderAgain: 'Naruči još nešto',
        steps: ['Poslato', 'Prihvaćeno', 'Doneto'],
        allergens: {
          G: 'Gluten',
          M: 'Mleko',
          E: 'Jaja',
          N: 'Orašasti plodovi',
          S: 'Soja',
          F: 'Riba',
          C: 'Celer',
          Se: 'Susam',
        },
        tags: { vegan: 'Vegansko', spicy: 'Ljuto', new: 'Novo' },
      },
      alt: {
        langName: 'EN',
        table: 'Table',
        kitchenNote: 'Kitchen until 23:00',
        add: 'Add',
        remove: 'Remove',
        unavailable: 'Not available today',
        itemForms: ['item', 'items', 'items'],
        send: 'Send to waiter',
        total: 'Total',
        cart: 'Cart',
        emptyCart: 'Your cart is empty',
        callWaiter: 'Call waiter',
        bill: 'Bill',
        waiterNotified: 'The waiter has been notified',
        sentTitle: 'Order sent',
        sentText: 'The waiter got your order on their phone.',
        acceptedTitle: 'Accepted',
        acceptedText: 'The waiter is preparing your order.',
        orderAgain: 'Order something else',
        steps: ['Sent', 'Accepted', 'Delivered'],
        allergens: {
          G: 'Gluten',
          M: 'Milk',
          E: 'Eggs',
          N: 'Nuts',
          S: 'Soy',
          F: 'Fish',
          C: 'Celery',
          Se: 'Sesame',
        },
        tags: { vegan: 'Vegan', spicy: 'Spicy', new: 'New' },
      },
    },
  },
};
