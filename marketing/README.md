# otvori.menu — marketing sajt (Next.js)

Novi marketing sajt za **otvori**: QR digitalni meni sa naručivanjem sa stola. Statički sajt bez backenda.

Ovaj folder je **samostalan projekat** unutar `qr-menu` repoa: ima svoj `package.json` i svoj `package-lock.json` i
nije deo npm workspace-a (`apps/*`, `packages/*`). Zato ga CI, Docker slike i produkcijski deploy ne vide — postojeći
sajt (`apps/web`, Astro) i dalje služi `otvori.menu` dok ne odlučiš da pređeš.

- Istraživanje starog sajta i UX audit: [`NOTES.md`](./NOTES.md)
- Sav tekst: [`content/sr.ts`](./content/sr.ts) · cene i linkovi: [`lib/site.ts`](./lib/site.ts)

## Pokretanje

Potreban je Node 22+.

```bash
cd marketing
npm install
npm run dev          # http://localhost:4400
```

| Komanda | Šta radi |
| --- | --- |
| `npm run dev` | razvojni server na portu 4400 |
| `npm run build` | produkcijski build + statički export u `out/` |
| `npm run preview` | služi `out/` na http://localhost:4401 (isto što će služiti hosting) |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run assets` | ponovo crta `public/og.png`, ikonice i `favicon.ico` (treba Chrome; `CHROME_PATH` ako nije na podrazumevanom mestu) |

## Stack

- **Next.js 16** (App Router, `output: 'export'`, `trailingSlash`) + **React 19** + **TypeScript strict**
- **Tailwind CSS v4** — tokeni su u `app/globals.css` (`@theme`)
- **Framer Motion** preko `LazyMotion` + `m.*` (učitava se samo `domAnimation`)
- **lucide-react** za ikonice, **next/font** za fontove (Fraunces za naslove, Instrument Sans za tekst; oba sa
  `latin-ext`, pa š č ć ž đ dolaze iz pravog fonta)
- Bez rasterskih slika: ilustracije, QR i telefoni su SVG/CSS. Jedini PNG-ovi su OG slika (64 KB) i ikonice.

## Struktura

```
app/                 rute i globalni stilovi
  page.tsx           /            početna (sve sekcije)
  kako-radi/         /kako-radi/  koraci + ko šta vidi + demo
  cene/              /cene/       paketi + unos menija + pitanja o cenama
  kontakt/           /kontakt/    forma za ponudu (mailto) + kontakt
  not-found.tsx      404
  sitemap.ts, robots.ts, manifest.ts, icon.svg, apple-icon.png, favicon.ico
content/
  types.ts           oblik sadržaja (interfejs SiteContent)
  sr.ts              sav tekst na srpskom
  index.ts           getContent(locale)
lib/
  site.ts            linkovi, kontakt, cene, formatRsd()
  seo.ts             metadata po strani + JSON-LD (Organization, SoftwareApplication + Offer, FAQPage, BreadcrumbList)
components/
  sections/          po jedan fajl za svaku sekciju strane
  hero/              korice menija + priča u telefonu
  how/               animirane ilustracije tri koraka
  features/          mali radni demoi u karticama
  demo/              interaktivni demo (telefon gosta + telefon konobara)
  pricing/, faq/, contact/, layout/, ui/, brand/
scripts/assets.mjs   OG slika i ikonice
```

## Sadržaj i jezici

Sve što posetilac čita je u `content/sr.ts`; komponente nemaju ugrađen tekst. Cene, linkovi ka aplikaciji i
demo meniju i e-mail su u `lib/site.ts`.

**Engleski kasnije:** napiši `content/en.ts` po interfejsu iz `content/types.ts`, dodaj `'en'` u tip `Locale` i
registruj ga u `content/index.ts`. Strane trenutno zovu `getContent()` bez argumenta; za `/en/` rute dodaj
`app/en/...` koje zovu `getContent('en')` i `hreflang` u `lib/seo.ts`.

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

Interaktivni demo se učitava lenjo (`next/dynamic`, tek kad sekcija priđe ekranu) sa rezervisanim mestom iste veličine.

## Provere (build od 8. 12. 2026)

- `npm run typecheck`, `npm run lint`, `npm run build` — bez grešaka.
- **Lighthouse mobile** (statički export, `npm run preview`):

  | Strana | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
  | --- | --- | --- | --- | --- | --- | --- |
  | `/` | 100 | 100 | 100 | 100 | 0,9 s | 0 |
  | `/kako-radi/` | 100 | 100 | 100 | 100 | 0,9 s | 0 |
  | `/cene/` | 100 | 100 | 100 | 100 | 0,9 s | 0 |
  | `/kontakt/` | 100 | 100 | 100 | 100 | 0,9 s | 0 |

  Početna prenosi oko 390 KB ukupno (JS ~210 KB, fontovi ~120 KB, bez slika).
- **Širine 360 / 390 / 768 / 1280 / 1920** na sve četiri strane (pravi Chrome): nema horizontalnog skrola, nema
  grešaka u konzoli, jedan `h1` po strani, sve interaktivno ≥ 44 × 44 px.
- **Tok u demou** (klikom): dodaj 3 stavke → „3 stavke · 1.200 RSD" → pošalji → kartica „Sto 7 #142 Nova" kod
  konobara → Prihvati → gost vidi „Prihvaćeno".
- **Tastatura / čitač ekrana**: „Preskoči na sadržaj", vidljiv fokus svuda, mobilni meni (Escape zatvara, ostatak
  strane je `inert`), prekidač cena je `radiogroup` sa strelicama, FAQ dugmad imaju `aria-expanded`/`aria-controls`,
  forma označava obavezna polja (`aria-invalid`, fokus na prvo pogrešno).
- **Sticky mobilni CTA**: sakriven na vrhu, pojavi se kad hero dugme izađe iz ekrana, sklanja se iznad kartica sa
  cenama, završnog CTA-a i footera.

## Deploy na Vercel

1. Vercel → **Add New… → Project** → izaberi repo.
2. **Root Directory: `marketing`** (ovo je jedino obavezno podešavanje). Framework se sam prepozna kao Next.js;
   zbog `output: 'export'` Vercel služi statički `out/`.
3. Environment variables (opciono):
   - `NEXT_PUBLIC_SITE_URL` — kanonski domen ako nije `https://otvori.menu` (koristi se za canonical, sitemap, OG, JSON-LD).
   - `NEXT_PUBLIC_QUOTE_ENDPOINT` — URL na koji kontakt forma šalje `POST { subject, body }`; prazno = `mailto:`.
4. Da se sajt ne gradi na svaki commit u ostatku repoa: Settings → Git → **Ignored Build Step** →
   `git diff --quiet HEAD^ HEAD -- .`
5. Deploy. Proveri preview adresu, pa tek onda dodaj domen.

Iz terminala: `cd marketing && npx vercel` (preview), `npx vercel --prod` (produkcija).

Bilo koji statički hosting radi isto: `npm run build` i objavi `out/`. I postojeći Caddy može da služi `out/`
umesto `apps/web/dist` — to je promena u `deploy/`, koja ovde namerno nije dirana.

### Pre nego što preusmeriš `otvori.menu` na novi sajt

Stari sajt ima stvari kojih ovde (još) nema — odluči šta sa njima pre promene DNS-a:

- [ ] **`/blog/`** (tekstovi + RSS) — preneti ili ostaviti na starom sajtu / preusmeriti.
- [ ] **`/en/`** — engleska verzija; ovde je spremna struktura (`content/`), ali ne i prevod.
- [ ] **`/print/qr-card/`** — strana za štampu QR kartice.
- [ ] **Social proof** — nazivi lokala i citati su placeholder (`placeholder: true` u `content/sr.ts`, na strani piše „Primer").
- [ ] **Nova FAQ pitanja** — potvrdi šest novih odgovora (lista u `NOTES.md`, odeljak 5).
- [ ] **Uslovi korišćenja i Privatnost** — ne postoje ni na starom sajtu; footer nema linkove dok ne budu napisani.
- [ ] `apex` trenutno služi Caddy sa dropleta; `app.`, `api.` i `*.otvori.menu` moraju da ostanu gde jesu.
