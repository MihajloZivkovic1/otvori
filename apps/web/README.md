# otvori.menu — marketing sajt (`apps/web`)

Marketing sajt za **otvori**: QR digitalni meni sa naručivanjem sa stola. Statički sajt bez backenda, deo monorepoa
kao workspace `@qr-menu/web`. Gradi se i objavljuje kao i do sada: `deploy/Dockerfile.caddy` pokrene
`npm run build -w @qr-menu/web` i `apps/web/dist` završi u Caddy slici na `otvori.menu`. Nema posebnog hostinga.

- Istraživanje starog sajta i UX audit: [`NOTES.md`](./NOTES.md)
- Sav tekst: [`content/sr.ts`](./content/sr.ts) (izvor) i [`content/en.ts`](./content/en.ts) (prevod)
- Cene i linkovi: [`lib/site.ts`](./lib/site.ts) · blog tekstovi: [`content/blog/`](./content/blog)

## Pokretanje

Iz korena repoa (Node 22+, `npm install` u korenu):

```bash
npm run dev -w @qr-menu/web          # http://localhost:4321
```

| Komanda (`-w @qr-menu/web`) | Šta radi |
| --- | --- |
| `npm run dev` | razvojni server na portu 4321 |
| `npm run build` | produkcijski build + statički export u `dist/` |
| `npm run preview` | služi `dist/` na http://localhost:4322 (isto što služi Caddy) |
| `npm run typecheck` | `next typegen && tsc --noEmit` (strict) |
| `npm run lint` | ESLint (isti skup pravila kao `apps/cms` i `apps/menu`) |
| `npm test` | vitest: cene, sadržaj sr ↔ en, SEO, blog, kartica za štampu |
| `npm run assets` | ponovo crta `public/og.png`, `og-en.png`, ikonice i `favicon.ico` (treba Chrome; `CHROME_PATH` ako nije na podrazumevanom mestu) |

Promenljive pri build-u (sve opciono, primer u `.env.example`): `SITE_URL` (kanonski domen), `PUBLIC_ANALYTICS_SRC` +
`PUBLIC_ANALYTICS_DOMAIN` (analitika bez kolačića), `PUBLIC_QUOTE_ENDPOINT` (URL na koji kontakt forma šalje
`POST { subject, body }`; prazno = `mailto:`).

## Stack

- **Next.js 16** (App Router, `output: 'export'`, `distDir: 'dist'`, `trailingSlash`) + **React 19** + **TypeScript strict**
- **Tailwind CSS v4** — tokeni su u `app/globals.css` (`@theme`)
- **Framer Motion** preko `LazyMotion` + `m.*` (učitava se samo `domAnimation`)
- **lucide-react** za ikonice, **next/font** za fontove (Fraunces za naslove, Instrument Sans za tekst; oba sa
  `latin-ext`, pa š č ć ž đ dolaze iz pravog fonta; preuzimaju se pri build-u i služe sa našeg domena)
- Bez rasterskih slika: ilustracije, QR i telefoni su SVG/CSS. Jedini PNG-ovi su dve OG slike (~60 KB) i ikonice.

## Strane

| URL | Šta je |
| --- | --- |
| `/` · `/en/` | početna: hero → kako radi → šta dobijaš → demo → unos menija → gde nas ima → cene → pitanja → završni CTA |
| `/kako-radi/` · `/en/how-it-works/` | koraci, ko šta vidi (gost, konobar, vlasnik), uvođenje, demo |
| `/cene/` · `/en/pricing/` | paketi, unos menija, pitanja o cenama |
| `/kontakt/` · `/en/contact/` | forma za ponudu (sastavlja e-mail) i kontakt |
| `/blog/`, `/blog/<slug>/`, `/blog/rss.xml` | blog (samo srpski) |
| `/print/qr-card/?venue=…&table=7&qr=https://…` | kartica 90 × 90 mm za štampu (noindex) |
| `404.html` | `app/global-not-found.tsx` |

## Struktura

```
app/
  (sr)/              srpske strane + blog (root layout sa <html lang="sr-Latn">)
  en/                engleske strane (root layout sa <html lang="en">)
  (print)/           strana za štampu, bez headera i footera
  global-not-found.tsx, sitemap.ts, sitemap-index.xml/, robots.ts, manifest.ts, ikonice, globals.css
content/
  types.ts           oblik sadržaja (SiteContent)
  sr.ts, en.ts       sav tekst; index.ts → getContent(locale)
  blog-copy.ts       tekst oko bloga · blog/*.md tekstovi
lib/
  site.ts            linkovi, kontakt, cene, formatRsd()
  seo.ts             metadata, hreflang, JSON-LD
  blog.ts            učitavanje i provera tekstova, markdown, RSS
  qr-card.ts         model kartice za štampu
components/
  pages/             cele strane (dele ih srpske i engleske rute)
  sections/          po jedan fajl za svaku sekciju
  hero/ how/ features/ demo/ pricing/ faq/ contact/ print/ layout/ ui/ brand/
scripts/assets.mjs   OG slike i ikonice
test/                vitest
```

## Sadržaj

Sve što posetilac čita je u `content/sr.ts` i `content/en.ts`; komponente nemaju ugrađen tekst, a test proverava da oba
jezika imaju istu strukturu. Cene, linkovi ka aplikaciji i demo meniju i e-mail su u `lib/site.ts`.

**Novi tekst na blogu:** dodaj `content/blog/<naziv>.md` sa zaglavljem kao u postojećim (`title`, `description`, `slug`,
`date`, `keyword`, `category`: `smena` | `poslovanje` | `uporedbe`, `faq`). Greška u zaglavlju obara build i kaže u kom
fajlu. Tekst sa datumom u budućnosti se ne objavljuje dok taj dan ne dođe (i sajt se ponovo ne izgradi).

## Dizajn

Paleta je namerno „ugostiteljska", ne SaaS: krem papir, terakota, tamnozelena, zlatni akcenat.

| Token | Vrednost | Gde |
| --- | --- | --- |
| `--color-cream` / `cream-deep` / `paper` | `#f6efe3` / `#ede2cf` / `#fffcf6` | pozadine i kartice |
| `--color-terra` (`terra-ink` za tekst) | `#a94a24` (`#8f3d1c`) | **samo** primarni CTA i akcenti |
| `--color-green` / `green-deep` | `#1f3a2e` / `#172c23` | tamne sekcije, footer, korice menija |
| `--color-gold` | `#e0b04c` | sitni akcenti na zelenom |
| `--color-ink` / `ink-soft` / `muted` | `#1f1a15` / `#4a4238` / `#6b6155` | tekst (svi ≥ 4,5 : 1 na krem) |

Pravilo hijerarhije: **terakota dugme = besplatna proba, jedno po ekranu.** Sve ostalo (demo, ponuda) je obrubljeno
dugme ili podvučen link. Header dugme je obrubljeno dok je hero dugme na ekranu, a puno tek kad ono ode.

Znak i logotip „otvori" su brend (logotip je Libre Baskerville pretvoren u SVG putanju, pa ne treba treći font).
Brend šljiva `#7A3E48` se ovde ne koristi; ako treba, menja se `--color-terra` u `app/globals.css`.

## Animacije

| Šta | Kako |
| --- | --- |
| **Otvaranje menija (hero)** — desktop | čist CSS, kreće sa prvim iscrtavanjem: korice se okreću oko leve ivice (`rotateY`, perspektiva), traje ~1,6 s |
| **Otvaranje menija** — telefon/tablet | bez 3D: dve polovine korica se razmiču gore/dole kad telefon uđe u ekran; samo `transform` |
| **Priča u telefonu** | skeniraj → meni se otvori → dve stavke u korpu → „Narudžbina poslata, sto 7" + obaveštenje konobaru; igra jednom (~6 s), tačke ispod telefona skaču na korak ili puštaju ponovo |
| **Tri koraka** | svaka ilustracija se odigra jednom kad kartica uđe u ekran |
| **Sekcije** | `Reveal` (fade + pomeraj) pri skrolu |
| **Cene** | brojevi odbrojavaju pri promeni mesečno/godišnje |
| **Dugmad** | „ivica" ispod dugmeta: podigne se na hover, spusti na pritisak; strelica se pomeri |

`prefers-reduced-motion`: korica nema, priča ne ide (statičan kadar sa menijem i korpom), CSS animacije su ugašene.
Bez JavaScripta: sav sadržaj je vidljiv (`<noscript>` pravilo), desktop korice se i dalje otvaraju jer su CSS.

Interaktivni demo se učitava lenjo (tek kad sekcija priđe ekranu) sa rezervisanim mestom iste veličine.

## Provere (build od 8. 12. 2026)

- `lint`, `typecheck`, `test` (32 testa) i `build` — bez grešaka.
- **Lighthouse mobile** na statičkom exportu: `/` 99/100/100/100; `/en/`, `/kako-radi/`, `/cene/`, `/kontakt/`,
  `/blog/` i tekst na blogu 100/100/100/100 (Performance / Accessibility / Best Practices / SEO). LCP 0,9 s, CLS 0,
  oko 400 KB po strani (bez slika).
- **Širine 360 / 390 / 768 / 1280 / 1920** na srpskim, engleskim i blog stranama (pravi Chrome): nema horizontalnog
  skrola, nema grešaka u konzoli, jedan `h1` po strani, sve interaktivno ≥ 44 × 44 px.
- **Klikom provereno**: tok u demou (dodaj → pošalji → konobar prihvati), prekidač jezika u oba smera, prekidač cena,
  FAQ, validacija forme, mobilni meni (Escape, `inert`), sticky CTA, navigacija tastaturom, `prefers-reduced-motion`,
  rad bez JavaScripta, 404.

## Pre nego što ode na `main`

`main` je produkcija: merge ove grane menja `otvori.menu`.

- [ ] **Social proof** — nazivi lokala i citati su placeholder (`placeholder: true` u `content/sr.ts` / `en.ts`, na strani piše „Primer").
- [ ] **Nova FAQ pitanja** — potvrdi šest novih odgovora (lista u `NOTES.md`, odeljak 5).
- [ ] **Paleta** — terakota i zelena umesto brend šljive; potvrdi ili vrati šljivu (jedan token).
- [ ] **Online plaćanje** — novi sajt ga nigde ne pominje (funkcija nije puštena). Kad bude, treba napisati tekst;
      `FEATURE_PAYMENTS` build argument trenutno ne menja ništa na sajtu.
- [ ] **Uslovi korišćenja i Privatnost** — ne postoje (nisu postojali ni na starom sajtu); footer nema te linkove.
- [ ] Stare adrese slika za deljenje (`/og-sr.png`, `/og-blog.png`) i `/icons/*` više ne postoje; nove su `/og.png`,
      `/og-en.png`, `/icon-192.png`, `/icon-512.png`. Mreže koje su keširale stare linkove povući će nove pri sledećem deljenju.
