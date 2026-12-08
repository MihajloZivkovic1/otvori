# NOTES — istraživanje postojećeg sajta i UX audit

Izvor: živi sajt `https://otvori.menu/` (preuzet 8. 12. 2026, HTML + snimci ekrana na 390 px i 1440 px) i njegov
tadašnji izvorni kod u `apps/web` (Astro; u git istoriji do `main` od 8. 12. 2026, ovaj sajt ga je zamenio na istom
mestu). Odavde su uzete **samo činjenice i ponuda**; dizajn, raspored i tekstovi novog sajta
su novi.

## 1. Proizvod

**otvori** (servis: otvori.menu) je QR digitalni meni sa naručivanjem sa stola.

1. Gost uperi kameru telefona u QR kod na stolu.
2. Meni se otvori u pretraživaču — bez aplikacije, bez registracije, preko gostovog mobilnog interneta.
3. Gost bira, doda napomenu i pošalje. Narudžbina stiže konobaru na telefon, sa brojem stola.

Naručivanje nije obavezno: lokal bira „samo meni", „meni + poziv konobara" ili „puno naručivanje", i može da ga
pauzira u gužvi. Vlasnik menja cene sa telefona i isključuje jela koja su nestala („Nema danas", vraća se samo u 06:00).

Slogan: **Skeniraj. Otvori. Naruči.**

## 2. Ciljna grupa

- **Kupac:** vlasnici i menadžeri kafića, kafana i restorana u Srbiji (Beograd, Novi Sad, Niš). Malo vremena, čitaju
  sajt na telefonu između dve smene, ne vole „softver" i ugovore.
- **Korisnik u smeni:** konobari — narudžbine i pozive primaju na telefon.
- **Krajnji korisnik:** gost za stolom (bez instalacije, bez naloga).

## 3. Sekcije i copy postojećeg sajta

| # | Sekcija | Sadržaj |
| --- | --- | --- |
| 0 | Header | Logo, Kako radi · Šta dobijaš · Cene · Pitanja, SR/EN, Prijava, „Probaj besplatno" |
| 1 | Hero | H1 „Skeniraj kod. Otvori meni. Naruči." · „Gost skenira kod sa stola i za dve sekunde gleda tvoj meni. Cene menjaš sa telefona, a narudžbine stižu konobaru." · CTA „Probaj 30 dana besplatno" + „Pogledaj demo meni" · „Bez kartice. Otkazuješ kad hoćeš." · statičan mockup telefona |
| 2 | Poverenje | „Na stolovima u Beogradu, Novom Sadu i Nišu" + šest naziva lokala ispisanih tekstom |
| 3 | Kako radi | „Tri koraka za gosta. Bez aplikacije." — 01 Skeniraj, 02 Otvori, 03 Naruči (+ „Ili samo pogleda meni — naručivanje uključuješ kad hoćeš.") |
| 4 | Šta dobijaš | „Ono što ti treba u smeni. Ništa više." — narudžbine na telefon konobara; poziv konobara i račun; promena cene za 10 sekundi; „Nema danas" do 06:00; srpski i engleski sa jednog koda; alergeni i oznake (vegansko, ljuto, novo); logo i boje (Pro); statistika po stolu |
| 5 | Unos menija | „Nemaš vremena? Dođemo mi." — dolazak u lokal, unos celog menija sa fotografijama, prevod na engleski, QR kartica i stalak za svaki sto (odštampano i dostavljeno), obuka od 15 minuta · „Jednokratno, od 6.000 RSD. Zavisi od broja stolova." · CTA „Zatraži ponudu" |
| 6 | Cene | „Jedna cena mesečno. Bez sitnih slova." — prekidač Mesečno / Godišnje („2 meseca gratis") |
| 7 | Pitanja | 7 pitanja (aplikacija, da li je naručivanje obavezno, slab internet, više lokala, promena cena, stariji telefoni, otkazivanje) |
| 8 | Završni CTA | „Otvori meni na svakom stolu." + „Probaj besplatno" |
| 9 | Footer | opis, Cene, Pitanja, Prijava, Blog, kontakt e-mail, „© 2026 otvori.menu · Beograd" |

### Ponuda (prenosi se 1 : 1)

| | Starter | Pro |
| --- | --- | --- |
| Mesečno | **1.490 RSD** | **2.990 RSD** |
| Godišnje (10 × mesečno = 2 meseca gratis) | 14.900 RSD | 29.900 RSD |
| Za koga | Jedan lokal | Više lokala ili više jezika |
| Uključeno | Jedan lokal · meni bez ograničenja stavki · naručivanje i poziv konobara · QR kodovi za sve stolove · srpski + engleski · osnovna statistika | Sve iz Startera + do 3 lokala pod jednim nalogom (svaki sledeći +990 RSD/mes, 9.900 RSD/god) · više jezika · brending (logo i boje) · napredna statistika po stolu i satu · prioritetna podrška |

- Probni period: **30 dana besplatno, bez kartice.** Otkazivanje jednim klikom, bez otkaznog roka.
- Unos menija i QR kartice: **od 6.000 RSD jednokratno** (zavisi od broja stolova); dodatni lokal sa istim menijem 3.000 RSD.

### CTA-ovi i linkovi (zadržani)

| CTA | Odredište |
| --- | --- |
| Probaj 30 dana besplatno | `https://app.otvori.menu/register` |
| Prijava | `https://app.otvori.menu/login` |
| Pogledaj demo meni | `https://kafeterija.otvori.menu/t/1` |
| Zatraži ponudu | `mailto:zdravo@otvori.menu?subject=Ponuda za unos menija` |
| Kontakt | `zdravo@otvori.menu`, Beograd |

Svi su u `lib/site.ts`, na jednom mestu.

## 4. UX audit postojećeg sajta

Pošteno rečeno: postojeći sajt je tehnički uredan (statičan Astro, ~110 KB HTML-a, dve male skripte, Lighthouse
mobile ≈ 100). Slabosti su u **poruci, poverenju i konverziji**, ne u brzini.

| Oblast | Šta je slabo | Šta novi sajt radi |
| --- | --- | --- |
| **Hijerarhija / poruka** | H1 je slogan („Skeniraj kod. Otvori meni. Naruči.") — ne kaže šta je proizvod ni za koga; to se saznaje tek iz podnaslova. Na oba prikaza se lomi usred fraze („Skeniraj / kod. Otvori / meni. Naruči."). | Iznad H1 stoji za koga je („Za kafiće, kafane i restorane"), H1 kaže šta proizvod radi, slogan ostaje kao potpis i u animaciji. Prelomi naslova su kontrolisani (`text-wrap: balance`). |
| **CTA** | Na prvom ekranu su dva primarna dugmeta sa različitim tekstom („Probaj besplatno" u headeru, „Probaj 30 dana besplatno" u hero-u). Na telefonu su primarni i sekundarni CTA iste veličine i težine. Na dugoj mobilnoj stranici CTA nestaje do samog dna. | Jedan primarni CTA po ekranu, uvek isti tekst. Sekundarni je vizuelno slabiji (tekstualni link sa strelicom). Sticky mobilni CTA bar posle hero-a. |
| **Demonstracija** | Mockup telefona je statična slika; pravi demo je spoljašnji link koji odvodi sa sajta. Ne vidi se ono najvažnije — da narudžbina stiže konobaru. | Hero animacija priča ceo tok (QR → meni → korpa → „Narudžbina poslata, sto 7"); niže je klikabilan demo meni u kom posetilac sam naruči i vidi kako narudžbina stiže na telefon konobara. |
| **Mobilni prikaz** | Header je natrpan (logo + SR/EN + CTA + meni u 390 px). Mockup je odsečen na dnu okvira. | Header na telefonu: logo + jedno dugme + meni. Telefon u hero-u je ceo, sa rezervisanom visinom (bez pomeranja sadržaja). Provereno na 360 / 390 / 768 / 1280 / 1920. |
| **Poverenje** | Šest naziva lokala izgleda kao lista klijenata, ali nema nijedne izjave, lica ni broja. (Nisam mogao da potvrdim da su to stvarni klijenti; ako nisu, to je rizik za poverenje.) Linkovi Uslovi / Privatnost ne postoje. Nema telefona ni forme. | Sekcija sa gradovima, logotipima i citatima — **trenutno placeholder, jasno označeno** (`placeholder: true` u sadržaju + vidljiva oznaka), da se zameni pravim pre objave. Kontakt strana sa formom. |
| **Ponuda** | „Zatraži ponudu" je goli `mailto:` — na telefonu bez podešene pošte ne radi ništa i posetilac ne zna šta da napiše. | `/kontakt` sa kratkom formom (lokal, grad, broj stolova) koja sastavi poruku; e-mail adresa ostaje vidljiva kao rezerva. |
| **FAQ** | Nema odgovora na pitanja koja vlasnik sigurno ima: šta posle 30 dana, koliko traje uvođenje, treba li oprema, kako konobari dobijaju pristup, kako dobijam QR kodove, šta je sa kasom. | Dodato šest pitanja (lista ispod, sa napomenom šta treba da potvrdiš). |
| **Brzina** | Nema šta da se zameri. | Rizik je na našoj strani: React + animacije. Zato: statički export, hero se otvara čistim CSS-om, Framer Motion preko `LazyMotion`, interaktivni demo se učitava tek kad se približi ekranu, bez rasterskih slika. Cilj Lighthouse mobile ≥ 90. |
| **Pristupačnost** | Solidna. | Zadržano i provereno: kontrast AA, vidljiv fokus, ciljevi dodira ≥ 44 px, `aria` za accordion / prekidač / meni, `prefers-reduced-motion` = statičan sajt. |

## 5. Šta je novo u sadržaju (i šta vlasnik treba da potvrdi)

Novi tekstovi drže iste činjenice. Tamo gde stari sajt nije imao odgovor, odgovor je izveden iz onoga što proizvod
stvarno radi (kod u ovom repou). **Ove stavke proveri pre objave:**

1. **„Šta posle 30 dana?"** — napisano je: biraš paket ili ne nastavljaš, i ništa se ne naplaćuje jer kartica nije
   ni tražena. Ne tvrdim šta se dešava sa menijem posle isteka; dopiši ako postoji pravilo.
2. **„Koliko traje uvođenje?"** — „meni uneseš za pola sata" (tvrdnja sa postojećeg bloga) + uvoz iz Excel/CSV tabele
   (postoji u aplikaciji).
3. **„Kako konobari dobijaju pristup?"** — kod za pridruživanje ili pozivnica na e-mail; PIN vlasnika štiti cene
   (postoji u aplikaciji).
4. **„Kako dobijam QR kodove?"** — PDF za štampu iz aplikacije ili naša usluga štampe (oba postoje).
5. **„Treba li mi posebna oprema?"** — ne; telefon konobara, zvučni signal za novu narudžbinu (postoji).
6. **„Da li je povezano sa kasom?"** — napisano oprezno: otvori ne zamenjuje fiskalnu kasu; povezivanje po dogovoru.
   Online plaćanje se **ne pominje** (nije pušteno u produkciju).
7. **Social proof** — gradovi su sa starog sajta; logotipi i citati su izmišljeni primeri i označeni kao placeholder.
8. **Paleta** — po brief-u (krem / terakota / tamnozelena) umesto brend šljive `#7A3E48`. Znak i logotip „otvori" su
   zadržani (jednobojno). Ako želiš šljivu nazad, menja se jedna promenljiva (`--color-terra` u `app/globals.css`).
9. **Demo lokal** u animaciji i interaktivnom demou je izmišljen („Bašta kod Lipe"), da se ne koristi ime stvarnog lokala.
