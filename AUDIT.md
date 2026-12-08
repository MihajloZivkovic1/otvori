# AUDIT — otvori (qr-menu)

Datum: 2026-11-28 · Grana: `main` @ `51de8b8` (čisto radno stablo) · Kod nije menjan.

**Kako je rađeno.** Pročitani su konfiguracija, CI, Dockerfile-ovi, deploy skripte i ceo `apps/api/src` (ručno: bootstrap, middleware, auth, ordering, payments, POS; ostali moduli, frontendi i higijena preko tri paralelna pregleda čije sam najteže nalaze potom proverio na citiranim linijama). Pokrenuti su `npm audit`, `npm outdated`, pretraga git istorije za tajnama i read-only upiti ka GitHub API-ju (`gh`). Ništa nije testirano protiv žive produkcije niti pokrenutog stack-a; dva nalaza (XLSX i PIN trka) su izmerena izolovanim skriptama van aplikacije. Gde je zaključak izveden iz čitanja, a ne iz izvršavanja, to piše uz nalaz.

---

## 1. Kratak pregled projekta

otvori je multi-tenant SaaS za QR menije u restoranima: gost skenira kod na stolu, otvara meni na `{slug}.otvori.menu`, može da naruči i pozove konobara, a osoblje radi u CMS-u na `app.otvori.menu`. To je fullstack npm-workspaces monorepo (Turborepo): `apps/api` (Node 22, Express 5, Sequelize 6 + sequelize-typescript, Postgres 16, Zod 4), `apps/cms` i `apps/menu` (React 19 + Vite 8 + Tailwind 4), `apps/web` (Astro 7, statički sajt) i `packages/shared` (Zod šeme, DTO tipovi). Produkcija je jedan DigitalOcean droplet od 1 GB sa Docker Compose-om (Postgres, API, Caddy); slike gradi GitHub Actions i **svaki push na `main` koji prođe CI ide pravo u produkciju**. Online plaćanje (IPS preko banke) i POS integracija (Octopos) postoje u kodu: plaćanje je iza `FEATURE_PAYMENTS=false`, POS je iza `FEATURE_POS=true` i modula koji superadmin pali po lokalu; novija verzija Octopos integracije živi na grani `feature/payments`, koja je 29 commit-a iza `main`-a.

Opšti utisak: kod je znatno uređeniji od proseka za projekat ove veličine (validacija svuda, tenant izolacija dosledna, tokeni heširani, tajne šifrovane). Ozbiljni problemi su na ivicama: CI/CD lanac, nekoliko trka (race conditions) i nedovršen novčani tok.

---

## 2. Top 5 stvari koje treba odmah uraditi

1. **Zatvori rupu u Deploy workflow-u (Critical, C1).** Repo je javan, a `deploy.yml` se pali na `workflow_run` bez provere da je CI pokrenut push-em iz ovog repoa. PR iz fork-a sa granom nazvanom `main` može da završi kao slika u produkciji sa svim tajnama. Popravka je tri reda YAML-a; uz to uključi zaštitu grane `main` i razmisli da repo bude privatan.
2. **Zakrpi import tabela (High, H1).** Bilo ko ko se registruje može jednim XLSX fajlom od par stotina bajtova da zaglavi ili sruši jedinu API instancu za sve lokale (`utils/xlsx.ts`: neograničen inflate, regex sastavljen od sadržaja fajla).
3. **Popravi trku u zaključavanju PIN-a (High, H2).** Brojač pogrešnih pokušaja se uvećava tek posle `await bcrypt`, pa paralelni zahtevi zaobilaze limit od 5 pokušaja i ceo prostor od 10.000 PIN-ova može da se isproba u jednom naletu.
4. **Isključi POS na `main`-u dok se ne spoji nova integracija (High, H3), i pokreni `npm audit fix` (H4).** Octopos provider na `main`-u šalje `TaxLabel: 'Ђ'` i polja za kreiranje uz svaki artikal, što na kasi preimenuje postojeće proizvode i menja im poresku oznaku, a `FEATURE_POS` je podrazumevano uključen. `multer` i `body-parser` imaju poznate DoS ranjivosti sa dostupnom zakrpom.
5. **Pre nego što `FEATURE_PAYMENTS` postane `true`: zatvori trke u novčanom toku (M9–M11).** Narudžbina može da se odbije ili označi kao keš dok je plaćanje u toku, dva paralelna zahteva prave dva živa QR-a, a POS posao koji ostane u statusu `running` posle restarta nikad se ne nastavlja (nema fiskalnog računa). Detalji i redosled su u Fazi 3.

---

## 3. Faza 1 — Project hygiene

| Stavka | Status | Obrazloženje |
| --- | --- | --- |
| README | ⚠️ | `README.md` ima jedan red (`# qr-menu`). Prava dokumentacija postoji, ali je u `CLAUDE.md` (95 KB), `deploy/README.md` (361 red, deploy checklist) i `docs/*.md`. Novom čoveku fali ulazna tačka: setup, pokretanje, env, arhitektura. `deploy/README.md:37` kaže „sedam migracija" (ima ih 14). |
| .gitignore | ✅ | Pokriva `node_modules`, `dist`, `.env*`, uploads, coverage, `.DS_Store`, `deploy/.env.prod`. Nema `.vscode/`, `.idea/`, `*.log` (sitnica). Nijedan `.env` ni `dist/` nije praćen. |
| .env.example | ⚠️ | Postoje za sva četiri app-a i deploy. Fale `ALLOW_LOG_MAIL` i `S3_PUBLIC_URL` u `apps/api/.env.example`; `ALLOW_SEED`, `OWNER_PASSWORD`, `SEED_VENUES_PASSWORD` (čitaju se van `env.ts`) nisu ni u jednom primeru. Compose ne prosleđuje `DATABASE_SSL`, `JWT_ACCESS_TTL_SECONDS`, `JWT_REFRESH_TTL_DAYS` pa se u produkciji ne mogu podesiti. |
| Validacija env na startu | ✅ | `apps/api/src/config/env.ts`: Zod šema, proces se gasi na grešku; produkcija odbija `MAIL_PROVIDER=log`, kratak/placeholder JWT secret i nedostajući `PAYMENTS_ENCRYPTION_KEY`; mock banka i mock kasa se nasilno gase. Frontendi nemaju validaciju (imaju samo 2–3 javne varijable). |
| tsconfig | ⚠️ | `strict: true` svuda (uključuje `noImplicitAny`). `noUncheckedIndexedAccess` nije uključen nigde. Nema zajedničkog baznog tsconfig-a, pa se opcije razlikuju po workspace-u (`noUnusedLocals` ima cms/menu/web, nema api/shared). `paths`: N/A, koriste se workspace paketi. |
| ESLint + Prettier | ⚠️ | ESLint u api/cms/menu/shared, u `scripts`, u CI. Ali samo `recommended` (bez type-checked pravila): nema `no-floating-promises` / `no-misused-promises`, što je bitno za Express 5 async kod. Prettier postoji samo u `apps/web`; formatiranje ostala četiri paketa se ne proverava. Nema `.editorconfig`, `.nvmrc`. |
| Testovi | ⚠️ | Vitest svuda: API 136 slučajeva (protiv pravog Postgres-a), CMS 79, menu 69, web 25. Novčani tok je pokriven (potpis webhook-a, idempotentnost, manji iznos, reconcile, retry kase). Rupe: nijedan test za rate limit (svi limiteri imaju `skip: () => env.isTest`), CORS, konkurentnost (nijedan `Promise.all`), produkcijska odbijanja u `env.ts`; `packages/shared` nema testove; nema coverage praga ni E2E testova. |
| CI/CD | ⚠️ | CI na svaki PR: typecheck, lint, provera feature flag-ova, testovi, build tri app-a i obe Docker slike. Fali: `npm audit`, secret scanner, CodeQL, skeniranje slika. Akcije su vezane za tag, ne za SHA. Grana `main` nije zaštićena (GitHub API: „Branch not protected"), Dependabot security updates isključeni. Deploy nema automatski rollback. Vidi C1. |
| Pre-commit hooks | ❌ | Nema husky/lint-staged/lefthook; `.git/hooks` sadrži samo `.sample` fajlove. |
| Scripts | ✅ | Root: `dev`, `build`, `typecheck`, `lint`, `test`, `migrate`, `seed`. API ima i `start`. Shared nema `test`. |
| Lockfile / package manager | ✅ | Jedan `package-lock.json` (v3), praćen; `packageManager: npm@10.9.8`; nema yarn/pnpm lock-a. |
| Zavisnosti i ranjivosti | ⚠️ | `npm audit`: 16 (2 high, 13 moderate, 1 low). U produkcijskim zavisnostima 7: **`multer` 2.4.0** (high, DoS kroz `fileFilter`, GHSA-q7qp-rjg7-q26m), **`body-parser`** (high, DoS, GHSA-27r3-jxmh-p828), `uuid` preko `sequelize` (moderate), `astro` (moderate, XSS/čitanje fajlova; sajt je statički pa je izloženost mala), `fast-xml-parser` (low). `sequelize-typescript` nije objavljen od 2023-11; `bcryptjs` 2.4.3 (aktuelna 3.x). |
| Error handling | ✅ | Globalni handler (`middleware/error.ts`) sa jednim formatom `{ error: { code, message, details? } }`, Zod → 400, stack se ne vraća u produkciji; `unhandledRejection` se loguje. Nedostaje `uncaughtException` handler (proces pada, Docker ga diže — prihvatljivo) i lint pravilo za zaboravljene promise-e. |
| Logging | ✅ | pino + pino-http sa sopstvenim serializerima: bez zaglavlja, `?token=` i magic-link token se redaktuju. Izuzetak: token pozivnice u `GET /api/auth/invite/:token` ulazi u log (M8). `console.*` samo u `env.ts` pre nego što logger postoji. |
| Health check | ✅ | `GET /api/health` → `{ ok, db, version, features }`, 503 kad Postgres ping od 2 s ne prođe; Compose healthcheck ga koristi. |
| Graceful shutdown | ⚠️ | SIGTERM/SIGINT: gase se job-ovi i SSE, `server.close()`, pool, prinudni izlaz posle 10 s. Ali `settleBackgroundWork()` se ne čeka (`index.ts:60`, `void`), a POS poslovi u toku se ne čekaju niti vraćaju u red (vidi M10). |
| Docker | ⚠️ | Multi-stage ✅, API radi kao `node` ✅, `.dockerignore` ✅, Postgres port nije objavljen ✅, memorijski limiti ✅. Caddy slika radi kao root; nema `read_only`, `cap_drop`, `no-new-privileges`; bazne slike su plutajući tagovi (`node:22-alpine`, `caddy:2`, `xcaddy` modul bez verzije). |
| LICENSE / CONTRIBUTING / CHANGELOG | ❌ | Nijedan ne postoji, a repo je javan (bez licence niko formalno ne sme da koristi kod, ali ga svi vide). 21 od 62 commit-a nosi poruku „new", pa ni git istorija ne služi kao changelog. |
| Dokumentacija API-ja | ❌ | Nema OpenAPI/Swagger/Postman. Postoji `docs/PERMISSIONS.md` (matrica ruta po ulozi). Zod šeme u `packages/shared` su dobra osnova za generisanje OpenAPI-ja. |
| Migracije | ⚠️ | 14 verzionisanih umzug migracija, sve imaju `down`, `sequelize.sync()` se ne koristi. Migracije ne idu u transakciji (pad na pola ostavlja delimičan DDL) i nema advisory lock-a (`db/migrate.ts:44-46`). Na `feature/payments` postoji migracija `20261029000000-pos-modes` sa starijim datumom od četiri migracije koje su već na `main`-u. |
| Backup i nadzor (dodatno) | ⚠️ | Noćni `pg_dump` u S3, 14 dana, restore jednom isproban. Dump nije šifrovan na klijentu, a isti IAM ključ koristi i API kontejner (M16). Nema uptime monitora („to do" u `deploy/README.md:63`), alarma za neuspeli backup, ni error tracking-a. |

---

## 4. Faza 2 — Security nalazi

Format: **ID · težina · naslov**, pa fajl:linija, opis i ispravka. Putanje su relativne u odnosu na root repoa.

### Critical

#### C1 · Critical · Deploy workflow može da isporuči kod iz fork PR-a u produkciju

- `.github/workflows/deploy.yml:7-10` (`workflow_run` na `CI`, `branches: [main]`), `:29` (`if:` proverava samo `conclusion == 'success'`), `:40` (`ref: ${{ github.event.workflow_run.head_sha || github.sha }}`), `:104-118` (SSH na droplet i `deploy.sh`).
- `.github/workflows/ci.yml:6` (`pull_request:` za sve grane). Repo je javan (`gh repo view` → `PUBLIC`), fork-ovanje je dozvoljeno.

Filter `branches` kod `workflow_run` gleda **ime head grane** pokretačkog run-a. Za PR iz fork-a to je ime grane u fork-u, pa PR poslat iz fork-ove grane `main` zadovoljava filter. Deploy se tada izvršava u kontekstu ovog repoa, sa tajnama, checkout-uje commit iz fork-a (`head_sha`), gradi sliku iz napadačevog Dockerfile-a i koda, gura je na GHCR kao `latest` i pokreće je na droplet-u — gde kontejner dobija `DATABASE_URL`, JWT secret, S3 ključeve i `PAYMENTS_ENCRYPTION_KEY`. CI „uspeh" napadač kontroliše sam, jer se za `pull_request` koristi `ci.yml` iz PR-a.

Jedina prepreka danas je GitHub podešavanje „approval for first-time contributors" (potvrđeno: `first_time_contributors`): prvi PR nepoznatog autora čeka da klikneš „Approve and run". Taj klik izgleda bezazleno („samo pusti testove"), a zapravo odobrava deploy. I dobronameran PR iz fork-ove `main` grane bi bio isporučen pre merge-a. Nisam izveo napad; zaključak je iz čitanja YAML-a i dokumentovanog ponašanja `workflow_run`. Trenutno repo ima 0 fork-ova.

Ispravka:

```yaml
# .github/workflows/deploy.yml
jobs:
  build:
    if: >-
      github.event_name == 'workflow_dispatch' ||
      (github.event.workflow_run.conclusion == 'success' &&
       github.event.workflow_run.event == 'push' &&
       github.event.workflow_run.head_branch == 'main' &&
       github.event.workflow_run.head_repository.full_name == github.repository)
```

Uz to: (a) stavi `DROPLET_*` tajne u GitHub Environment `production` sa obaveznim odobrenjem; (b) uključi branch protection na `main` (obavezan PR + CI); (c) veži akcije za SHA, posebno `appleboy/ssh-action` koji dobija SSH ključ; (d) dodaj `permissions: contents: read` u `ci.yml`; (e) ozbiljno razmotri privatni repo — javno su vidljivi IP droplet-a, korisnici, raspored bucket-a i cela bezbednosna dokumentacija (`deploy/README.md:53-66`).

### High

#### H1 · High · Import tabela može da obori API za sve lokale

- `apps/api/src/utils/xlsx.ts:64` — `inflateRawSync(data)` bez `maxOutputLength`; `:46` čita do 65.535 unosa i svi se raspakuju.
- `apps/api/src/utils/xlsx.ts:170-173` — `r:id` iz fajla se ubacuje neescape-ovan u `new RegExp(...)`.
- `apps/api/src/utils/xlsx.ts:149, 183, 189, 193` — lenji regexi `[\s\S]*?</x>` nad ulazom koji kontroliše napadač.
- Ruta: `apps/api/src/modules/menu-import/router.ts:28` (`requireOwner`); registracija je otvorena i svako postaje vlasnik svog lokala.

Tri nezavisna načina: (a) zip bomba — 256 MiB nula se pakuje u ~261 KB, limit upload-a je 2 MB, kontejner ima 256 MB → OOM; (b) `r:id="(a+)+b"` daje eksponencijalni backtracking (28 znakova ≈ 1 s, 60 znakova = trajno blokiran event loop) fajlom od nekoliko stotina bajtova; (c) `<row>` bez zatvaranja: 400 KB ≈ 6 s blokade. Pošto je API jedna instanca, pada sve: meniji, narudžbine, SSE, a restart briše i PIN lockout (M7). Merenja su iz izolovane skripte, ne protiv API-ja.

```ts
// readZip: raspakuj samo ono što se čita, sa limitima
const WANTED = /^(xl\/workbook\.xml|xl\/_rels\/workbook\.xml\.rels|xl\/sharedStrings\.xml|xl\/worksheets\/[^/]+\.xml)$/;
if (entries > 200) throw new Error('Too many zip entries');
if (!WANTED.test(name)) continue;
const out = method === 8 ? inflateRawSync(data, { maxOutputLength: 8 * 1024 * 1024 }) : Buffer.from(data);
if ((total += out.length) > 16 * 1024 * 1024) throw new Error('Workbook too large');

// readXlsx: bez dinamičkog RegExp-a
const rel = [...rels.matchAll(/<Relationship\b([^>]*)\/?>/g)]
  .map((m) => m[1]!)
  .find((attrs) => /\bId="([^"]*)"/.exec(attrs)?.[1] === firstSheetRid);
```

Lenje regexe zameni petljom sa `indexOf('</row>', from)` koja baca grešku kad nema zatvarajućeg taga; idealno parsiranje ide u `worker_threads` sa timeout-om. Dodaj i rate limit na `/menu/import/preview`.

#### H2 · High · Zaključavanje PIN-a vlasnika ima trku: limit od 5 pokušaja se zaobilazi paralelnim zahtevima

- `apps/api/src/modules/security/service.ts:98-99` (provera `lockedUntil`), `:107` (`await verifyPin`), `:111` (`registerFailure` tek posle await-a).
- `/api/admin/*` nema rate limiter (`authLimiter` je samo na `/api/auth`).

Svi zahtevi koji stignu pre nego što se prvih pet bcrypt poređenja završi prolaze proveru zaključavanja. Simulacija sa istom strukturom i istim `bcryptjs`: 200 paralelnih pogađanja → 199 pogrešnih, 1 token, nijedan „locked". Preduslov je bearer token sesije sa ulogom vlasnika, što je upravo scenario zbog kog PIN postoji (zajednički tablet za šankom, prijavljen kao vlasnik). Rezultat je elevation token: cene, tim, konfiguracija plaćanja i kase, brisanje lokala.

```ts
const locked = lockedUntil(restaurantId, user.sessionId);
if (locked) throw pinLocked(locked);
const reserved = registerFailure(restaurantId, user.sessionId); // broji PRE await-a
const ok = await verify(/* pin ili lozinka */);
if (ok && !reserved.lockedUntil) {
  registerSuccess(restaurantId, user.sessionId); // vraća brojač
  return issue(user, restaurantId, input.window);
}
// audit + PIN_INVALID / PIN_LOCKED
```

Dodaj i limiter na `/security/*` po korisniku i lokalu (npr. 10/min).

#### H3 · High · Na `main`-u je stari Octopos provider koji menja proizvode na kasi, a `FEATURE_POS` je uključen

- `apps/api/src/modules/pos/providers/octopos.ts:132-143` — za **svaku** stavku šalje `ProductName`, `GroupName: 'otvori'`, `UnitMeasure`, `TaxLabel: 'Ђ'`.
- `apps/api/src/config/env.ts:65` (`FEATURE_POS` podrazumevano uključen), `deploy/docker-compose.yml` (`FEATURE_POS: ${FEATURE_POS:-true}`).

Prema `docs/octopos.md` na grani `feature/payments` i beleškama iz sandbox testiranja, slanje tih polja uz **postojeću** šifru preimenuje proizvod na kasi, premešta ga u grupu „otvori" i postavlja mu poresku oznaku; ista dokumentacija navodi da podrazumevani `closeMode: 'reuse-external-id'` kasa odbija kao duplikat. Dakle, ako superadmin danas u produkciji uključi POS modul nekom lokalu sa pravim Octopos-om, prva prihvaćena narudžbina može da pokvari artikle i PDV stope na fiskalnoj kasi. Ovo nisam reprodukovao; izvor su dokumenti sa druge grane i kod na `main`-u.

Ispravka: odmah `FEATURE_POS=false` u `deploy/.env.prod` na droplet-u (bez izmene koda), dok se Phase 12 integracija ne spoji. Ako želiš da i podrazumevana vrednost bude isključena, imaj u vidu da `scripts/check-feature-defaults.mjs:18, 27` trenutno **zahteva** da `FEATURE_POS` bude podrazumevano uključen, pa se i ta provera mora obrnuti. Proveri u `/admin/system` da nijedan produkcijski lokal nema `modules.pos`.

#### H4 · High · Poznate ranjivosti u produkcijskim zavisnostima

- `multer` 2.4.0 — DoS kroz asinhroni `fileFilter` posle prekida zahteva (GHSA-q7qp-rjg7-q26m). Koristi se u `middleware/upload.ts:8-18` sa `fileFilter`-om.
- `body-parser` 2.0.0–2.3.0 — DoS kroz bajtove iza kompresovanog tela (GHSA-27r3-jxmh-p828). Koristi ga `express.json()` u `app.ts:77`, pre bilo kakve autentikacije.

Ispravka: `npm audit fix` (obe imaju zakrpu bez major skoka), pa `npm test`. Dodaj `npm audit --omit=dev --audit-level=high` u CI i uključi Dependabot security updates.

### Medium

#### M1 · Medium · CORS sa kredencijalima važi za svaki `*.otvori.menu`

- `apps/api/src/app.ts:21-31` i `:70-75`: jedan globalni `cors({ credentials: true })`, a `isAllowedOrigin` prihvata svaki host koji se završava na `.otvori.menu`, bez provere šeme.

Refresh cookie je `SameSite=Lax`, a svi poddomeni su isti „site", pa stranica sa `kafeterija.otvori.menu` može da pozove `https://app.otvori.menu/api/auth/refresh` sa cookie-jem i pročita `accessToken`. Danas za to treba XSS u meni aplikaciji (nisam ga našao), ali svaki budući XSS na bilo kom meniju postaje preuzimanje CMS naloga. Već je na listi u `docs/PRE-DEPLOY-AUDIT.md` (stavka 8).

```ts
const credentialed = cors({ origin: (o, cb) => cb(null, !o || env.corsOrigins.includes(o)), credentials: true });
const publicCors = cors({ origin: (o, cb) => cb(null, !o || isAllowedOrigin(o)), credentials: false });
app.use('/api/public', publicCors);
app.use(['/api/auth', '/api/admin', '/api/superadmin'], credentialed);
```

U `isAllowedOrigin` zahtevaj `https:` u produkciji.

#### M2 · Medium · Registracija ne proverava e-mail, a pozivnice i superadmin „dodaj člana" kače članstvo na postojeći nalog

- `apps/api/src/modules/auth/service.ts:147-157` — nalog i sesija bez potvrde adrese.
- `apps/api/src/modules/team/service.ts:201-212` — `User.findOne({ where: { email } })`, pa `Membership.create` na tom nalogu.
- `apps/api/src/modules/superadmin/members.ts:57-80` — isto, uloga podrazumevano `owner`; lozinka koju je admin ukucao se tiho ignoriše.

Napad: napadač unapred registruje `buduci-vlasnik@lokal.rs` sa svojom lozinkom. Kad operater kroz wizard doda tu adresu kao vlasnika (ili vlasnik pošalje pozivnicu), članstvo dobija nalog čiju lozinku zna napadač.

Ispravka: dodaj `users.email_verified_at` (postavljaju ga magic link, reset i prihvatanje pozivnice). U `addMember` za postojeći nepotvrđen nalog vrati 409 ili resetuj lozinku, opozovi sesije i postavi `mustChangePassword`. U `acceptInvite` za postojeći nalog pre kačenja članstva pozovi `revokeRefreshTokens(user.id)` i zahtevaj novu lozinku.

#### M3 · Medium · Kod za pridruživanje osoblja: 6 cifara, višekratan 24 h, traži se globalno

- `apps/api/src/modules/team/service.ts:123` (generisanje), `:242-243` (`findOne({ where: { code, kind: 'code', ... } })` bez `restaurantId`).
- `apps/api/src/db/migrations/20261027000000-owner-pin-team-audit.ts:46` — indeks na `code` nije unique.
- Zaštita je samo `authLimiter`: 30 zahteva / 15 min po IP-ju (`middleware/rate-limit.ts:20-27`).

2.880 pogađanja dnevno po IP-ju. Pošto se kod traži preko svih lokala, sa 20 aktivnih kodova šansa je oko 5,6 % dnevno sa jednog IP-ja; pogodak pravi nalog osoblja u tuđem lokalu (žive narudžbine sa imenima gostiju, prihvatanje/odbijanje, blokiranje stolova). Dva lokala mogu dobiti isti kod, pa konobar može da završi kod pogrešnog zakupca. Kod se ne troši i nema limita naloga po kodu.

Ispravka: traži i slug lokala uz kod (`where: { code, restaurantId }`) ili pređi na 8+ znakova iz azbuke od 32 simbola; parcijalni unique indeks na `code` za aktivne kodove; globalni brojač neuspelih pokušaja i limit upotreba po kodu.

#### M4 · Medium · `PUT`/`DELETE …/security/pin` proveravaju lozinku bez limita, zaključavanja i audit zapisa

- `apps/api/src/modules/security/service.ts:33-38, 67, 76`; ruter `security/router.ts:13-14`.

Iz sesije sa ulogom vlasnika (isti akter kao u H2) lozinka vlasnika može da se pogađa neograničeno; pogodak uklanja PIN i otkriva lozinku koja važi za sve njegove lokale. Svaki zahtev je i ~0,3 s bcrypt-a. Ispravka: provuci `assertPassword` kroz `lockedUntil`/`registerFailure`, beleži `auth.pin_failed` sa `{ method: 'password' }`, i isti limiter kao u H2.

#### M5 · Medium · SSRF kroz `baseUrl` kase

- `packages/shared/src/pos.ts:61` — `baseUrl: z.url()` (bilo koja šema i host).
- `apps/api/src/modules/pos/providers/octopos.ts:94-106` — `fetch(baseUrl + path)` sa praćenjem redirekcija; `:115, :121-122, :126` — status i delovi odgovora se vraćaju vlasniku kroz „Test connection" i upisuju u log.

Vlasnik lokala sa uključenim POS modulom može da usmeri server na `http://169.254.169.254/…` (metadata servis droplet-a), `http://postgres:5432`, `http://api:3000`. Odgovor se ne vraća ceo, ali poruke o grešci daju skener portova i delimičan sadržaj. Ublažava to što modul pali samo superadmin.

```ts
const u = new URL(credentials.baseUrl);
if (u.protocol !== 'https:') throw unavailable('The register URL must be https');
const { address } = await dns.promises.lookup(u.hostname);
if (isPrivateOrLinkLocal(address)) throw unavailable('The register URL is not allowed');
await fetch(url, { redirect: 'error', /* … */ });
```

Jednostavnije: allowlist hostova (`*.octopos.rs`) u šemi.

#### M6 · Medium · Interne beleške superadmina vidljive vlasniku kroz audit log

- `apps/api/src/modules/superadmin/service.ts:283-286` — `AUDITED_KEYS` sadrži `billingNote`, `paidUntil`, `adminNotes`; `:314-319` upisuje red sa `restaurantId` lokala.
- `apps/api/src/modules/audit/service.ts:113` — lista filtrira samo po `restaurantId`.

Model kaže da `adminNotes` „never leaves /api/superadmin", a vlasnik ih čita (staru i novu vrednost), zajedno sa e-mailom i IP-jem superadmina na `admin.*` redovima. Ispravka: te ključeve piši u red sa `restaurantId: null`, ili u `listAuditLog` ukloni `before`/`after` za akcije `admin.*`.

#### M7 · Medium · Stanje zaključavanja PIN-a je samo u memoriji procesa

- `apps/api/src/modules/security/lockout.ts:13` — `const counters = new Map()`.

Svaki deploy (svaki push na `main`) i svaki pad daju pet novih pokušaja; H1 omogućava da se pad izazove namerno. Ispravka: izvedi zaključavanje iz baze (kolone `pin_failed_count` / `pin_locked_until` sa atomskim update-om, ili broj `auth.pin_failed` redova u poslednjih 15 min).

#### M8 · Medium · Pozivnica je link za prijavu bez lozinke koji važi 7 dana, a token ulazi u log

- `apps/api/src/modules/auth/service.ts:262-264` — za postojeći nalog `acceptInvite` otvara punu sesiju.
- `apps/api/src/modules/auth/router.ts:24` — `GET /invite/:token`; `apps/api/src/app.ts:34-38` redaktuje samo `?token=` i `/magic-link/`.

Običan magic link traje 15 minuta; ovaj 7 dana, i svaki vlasnik bilo kog lokala može da ga pošalje na adresu bilo kog naloga. Ispravka: za postojeće naloge samo zakači članstvo i pošalji na `/login`; dodaj `.replace(/(\/api\/auth\/invite\/)[^/?#]+/, '$1[redacted]')` u `stripTokenParam`.

#### M9 · Medium · Trke pri kreiranju plaćanja (blokira uključivanje `FEATURE_PAYMENTS`)

- `apps/api/src/modules/payments/service.ts:122-185`: narudžbina se čita bez zaključavanja (`:125`), provider se zove van transakcije (`:153-161`), pa tek onda upis (`:163-183`).

Dva paralelna zahteva sa različitom napojnicom prave dva živa plaćanja kod banke; gost može da plati oba, a drugo se samo upiše kao plaćen pokušaj bez puta za povraćaj. Ako upis u bazu padne posle uspešnog poziva banke, kod banke ostaje plaćanje za koje ne znamo. Ispravka: prvo u transakciji sa `SELECT … FOR UPDATE` na narudžbini upiši `payments` red u statusu `creating` (naš UUID je idempotency ključ), pa zovi banku sa tim ključem, pa ažuriraj red.

#### M10 · Medium · Narudžbina može da se odbije ili označi kao keš dok je online plaćanje u toku

- `apps/api/src/modules/ordering/service.ts:491-494` — odbijanje se blokira samo za `paymentStatus === 'paid'`, ne i za `pending`.
- `apps/api/src/modules/payments/service.ts:333-345` — `markOrderCash` ne gasi aktivne pokušaje; `:244-250` — kasniji „paid" webhook pregazi `cash` u `paid`.

Posledice: plaćena a odbijena narudžbina; ili keš i online plaćanje za isti račun, pri čemu trag o kešu nestaje. Ispravka: jedna tabela dozvoljenih prelaza za `paymentStatus` (vidi Fazu 3, A1); `setOrderStatus('rejected')` odbij i za `pending`; `markOrderCash` neka prvo označi aktivne pokušaje kao `expired`, a „paid" preko `cash` neka postavi oznaku „dvostruko plaćeno, potreban povraćaj" umesto tihog prepisivanja.

#### M11 · Medium · POS posao koji ostane `running` nikad se ne oporavlja; nema unique indeksa za poslove

- `apps/api/src/modules/pos/service.ts:367` — posao se označi `running` pre poziva kase; nigde nema koda koji vraća zaglavljene poslove (`superadmin/system.ts:68` ih samo broji).
- `apps/api/src/modules/pos/service.ts:257-266` — `findOrCreate({ orderId, type })`, a migracija (`20261025000000-pos.ts:41`) ima samo običan indeks.

Deploy usred posla (poziv kase traje do 20 s, a proces dobija 10 s) ostavlja `close_order` zauvek u `running`: narudžbina je plaćena, `fiscalStatus` ostaje `pending`, a ni „Retry" ni „izdato na kasi" ne diraju `running` poslove. Bez unique indeksa dva paralelna `enqueue` mogu da naprave dva posla i dva fiskalna računa. Isto važi i na `feature/payments`.

```ts
// na početku runDuePosJobs: vrati poslove zaglavljene duže od 2 min
await PosJob.update(
  { status: 'queued', nextRunAt: now },
  { where: { status: 'running', updatedAt: { [Op.lt]: new Date(now.getTime() - 120_000) } } },
);
```

Plus migracija: `CREATE UNIQUE INDEX pos_jobs_order_type_key ON pos_jobs (order_id, type)`. Pre ponovnog slanja `close_order` prvo pitaj kasu da li račun sa tim `ExternalId` već postoji.

#### M12 · Medium · Valuta lokala je slobodan tekst koji vlasnik može da promeni, a iznosi nisu vezani za nju

- `packages/shared/src/schemas/restaurant.ts:24` i `schemas/superadmin.ts:71` — `currency: z.string().trim().min(1).max(8)`.
- `apps/api/src/modules/payments/providers/otp.ts:99` — `currency: 'RSD'` bez obzira na prosleđenu valutu.

Promena „RSD" u „EUR" preimenuje sve istorijske narudžbine i analitiku, a gost bi video „12,00 EUR" dok banka dobija nalog na 12,00 RSD. Ispravka u Fazi 3, A3.

#### M13 · Medium · CMS polje za cenu i import tabele isti tekst čitaju 1000× različito

- `apps/cms/src/lib/format.ts:21-25` naspram `apps/api/src/modules/menu-import/service.ts:76-96`.

| Unos | CMS polje | Import |
| --- | --- | --- |
| `1,290` | 129 para (1,29 RSD) | 129.000 para (1.290 RSD) |
| `19,999` | 2.000 | 1.999.900 |
| `1,290.50` | odbijeno | 129.050 |

Vlasnik koji u editoru ukuca zarez kao separator hiljada sačuva cenu hiljadu puta nižu, bez greške. Ispravka: jedan `parseMoney()` u `packages/shared` koji koriste oba mesta, radi nad stringom (ceo deo × 100 + do dve decimale, bez `Number()`), a jedan separator praćen sa tačno tri cifre tretira kao dvosmislen i odbija ga.

#### M14 · Medium · Bilo koji tenant host prikazuje bilo koji drugi lokal preko `/r/:slug`

- `apps/menu/src/App.tsx:16-18` (rute `/r/:slug/…`, komentar kaže „Dev / fallback form", ali idu u produkciju), `apps/menu/src/lib/tenant.ts:36` (slug iz putanje ima prednost nad hostom).

`https://fabrika.otvori.menu/r/<napadacev-slug>/t/5` prikazuje napadačev meni, promocije sa spoljnim linkovima i tok naručivanja pod Fabrikinim domenom; registracija lokala je besplatna, pa je ovo pogodno za prevaru nalepnicom sa QR kodom. Ispravka: `/r/:slug` rute uključi samo kad je `import.meta.env.DEV` ili kad host ne daje tenant; u suprotnom preusmeri na `https://{slug}.otvori.menu/…`.

#### M15 · Medium · `/print/qr-card/` na glavnom domenu prikazuje proizvoljan sadržaj pod brendom

- `apps/web/src/scripts/qr-card.ts:5-7` (jedina provera je `https?://`), `:39-71` (`venue`, `table`, `qr`, `qrImage`, `logo`, `url` iz query stringa).

Link na `otvori.menu` pravi zvaničnu karticu sa napadačevim tekstom, slikom sa bilo kog hosta i QR-om koji vodi bilo gde, dok ispisani „kratki link" može da prikazuje pravi lokal. Nema DOM XSS-a (samo `textContent`). Stranicu ne koristi nijedan deo proizvoda (CMS koristi PDF sa API-ja). Ispravka: obriši stranicu, ili prihvataj samo `qr` oblika `https://<slug>.otvori.menu/t/<broj>` i ispisani link izvodi iz njega.

#### M16 · Medium · Backup-i nisu šifrovani, a API kontejner ima ključ koji ih čita i briše

- `deploy/backup.sh:37-38` — `pg_dump | gzip` pa `aws s3 cp`, bez gpg/age.
- `deploy/README.md:125-126` — jedan IAM korisnik `otvori-api` ima Put/Get/Delete nad celim bucket-om; isti ključ je u okruženju API kontejnera.

Kompromitovan API (npr. kroz C1) čita sve dump-ove baze (uključujući heševe lozinki i PIN-ova — PIN heš je bcrypt nad 10.000 mogućnosti, dakle praktično otvoren tekst) i može da ih obriše; versioning je isključen. Ispravka: poseban IAM korisnik za backup sa pravom samo na `backups/*`, API ključ ograničen na `restaurants/*`; šifruj dump (`age -r <javni ključ>`) pre slanja; uključi versioning ili Object Lock na `backups/`.

### Low

| ID | Fajl:linija | Opis | Ispravka |
| --- | --- | --- | --- |
| L1 | `apps/api/src/modules/auth/service.ts:200-218` | Rotacija refresh tokena je „proveri pa upiši": dva istovremena zahteva sa istim tokenom oba uspevaju, a dva taba mogu lažno da okinu detekciju ponovne upotrebe. Isto za jednokratne tokene (`:234-243`). | `UPDATE auth_tokens SET used_at = now() WHERE id = :id AND used_at IS NULL RETURNING id`; nula redova = već iskorišćen. |
| L2 | `apps/api/src/middleware/rate-limit.ts:20-27` | Login ima samo limit po IP-ju (30/15 min), bez brojača po nalogu; `POST /refresh`, `GET /magic-link/:token` i webhook nemaju limit. | Dodaj limiter po e-mailu (npr. 10/15 min) i blage limite na ostale rute. |
| L3 | `apps/api/src/modules/security/service.ts:70, 79`; `utils/jwt.ts:109` | Elevation token preživljava promenu ili uklanjanje PIN-a; `session` prozor se produžava unedogled. | Ubaci verziju PIN-a (`pv`) u token i poredi je u `requireOwner` i `extend`. |
| L4 | `apps/api/src/modules/pos/service.ts:474-488` | `emailReceipt` ne proverava `receiptEmailEnabled` iako ga dokumentacija navodi kao uslov. | Dodaj proveru i `requireModule`. |
| L5 | `apps/api/src/modules/ordering/sse.ts:25-27` | SSE guard ne proverava `deactivatedAt`; deaktiviran nalog zadržava tok do 5 minuta, a otvoren tok dok se ne prekine. | Učitaj `deactivatedAt` i odbij; periodično proveravaj članstvo na otvorenim tokovima. |
| L6 | `apps/api/src/modules/restaurants/router.ts:9`; `restaurants/service.ts:50-51` | Osoblje čita `paymentConfig` i `posConfig` (merchant ID, URL kase, mapiranje stolova), suprotno `docs/PERMISSIONS.md`. Nema tajni. | Za `role !== 'owner'` vrati `null`. |
| L7 | `apps/api/src/modules/team/service.ts:102`; `utils/mailer.ts:112-115` | Pozivnice nemaju limit po lokalu; ime lokala i pozivaoca (do 100 znakova, dozvoljen novi red) ulaze u naslov i telo mejla sa `zdravo@otvori.menu` — relej za spam/phishing. | Limit (npr. 20 dnevno po lokalu) i zabrana kontrolnih znakova u imenima. |
| L8 | `apps/api/src/modules/team/service.ts:143-169`; `superadmin/members.ts:101-102` | Provera „poslednji vlasnik" nije atomska; dve istovremene izmene ostavljaju lokal bez vlasnika. | Transakcija sa `FOR UPDATE` nad vlasničkim članstvima. |
| L9 | `packages/shared/src/schemas/common.ts:30-33`; `apps/api/src/utils/password.ts:7` | Lozinka 8–128 znakova bez provere čestih lozinki; bcrypt tiho odbacuje sve posle 72 bajta. | Odbij preko 72 UTF-8 bajta ili pre-hešuj; dodaj listu čestih lozinki. |
| L10 | `apps/api/src/modules/superadmin/onboarding.ts:12, 36, 42`; `utils/mailer.ts:138` | Welcome mejl šalje lozinku otvorenim tekstom i tvrdi da će se tražiti promena, a `mustChangePassword` je podrazumevano `false`; svaki poziv izdaje novi 7-dnevni reset token bez opoziva starih. | Uvek šalji link; kad se šalje lozinka, forsiraj `mustChangePassword`; gasi stare tokene. |
| L11 | `apps/cms/src/components/admin/onboarding/OwnerStep.tsx:80`; `modals.tsx:30-36` | Generisana lozinka vlasnika ostaje u `sessionStorage` superadmina; `clear()` se nigde ne poziva, ni pri odjavi. | Pozovi `onboardingDraft.clear()` posle slanja mejla i u `signOut`. |
| L12 | `apps/menu/src/components/FiscalReceipt.tsx:45-48`; `PaymentSheet.tsx:156`; `apps/api/src/modules/pos/providers/octopos.ts:48`; `payments/providers/otp.ts:89, 109` | URL-ovi od kase i banke (`fiscalVerificationUrl`, `deepLink`) idu u `href` bez provere šeme. React 19 blokira `javascript:`, ali ne i `data:` ili proizvoljne šeme. | U API-ju prihvataj `VerificationUrl` samo kao `https://`; allowlist šema za `deepLink`. |
| L13 | `apps/api/src/modules/payments/providers/otp.ts:89, 115-121, 127` | OTP provider (skelet) odgovore banke kastuje sa `as T` bez Zod-a, suprotno pravilu projekta; webhook uvek baca „not configured". Nije dostupno dok je flag isključen. | Zod šeme za svaki odgovor i callback pre puštanja. |
| L14 | `apps/api/src/modules/pos/providers/octopos.ts:35, 70`; `pos/service.ts:166, 204` | Cene sa kase se prinudno pretvaraju (`null` → 0) i upisuju u meni bez `priceCentsSchema`. | `z.number().finite().nonnegative()`; validiraj pre upisa. |
| L15 | `apps/api/src/utils/images.ts:5`; `items/service.ts:258`; `tables/qr.ts:104` | Slika od 40 MP se dekodira dvaput paralelno; PDF sa QR kodovima renderuje sve stolove odjednom — pritisak na kontejner od 256 MB. Nije mereno. | Limit 16–24 MP, jedno dekodiranje + `clone()`, limit stolova, sekvencijalni render. |
| L16 | `apps/cms/src/sw.js:40-42, 57-59`; `deploy/Caddyfile` (`try_files {path} /index.html` važi i za `/assets/*`) | Service worker kešira odgovore bez provere statusa i tipa; posle deploy-a stari tab može da keširâ `index.html` kao JS chunk. Interakcija sa Caddy-jem nije testirana. | Keširaj samo `response.ok` i ne-HTML; Caddy neka vraća 404 za nepostojeće `/assets/*`. |
| L17 | `deploy/Caddyfile` (`Content-Security-Policy`) | CSP je minimalan (`frame-ancestors`, `object-src`, `base-uri`), bez `script-src`. Poznata stavka (PRE-DEPLOY-AUDIT #2). | Uvedi pun CSP u report-only režimu, pa ga zaključaj. |
| L18 | `deploy/Dockerfile.caddy:34`; `deploy/docker-compose.yml` | Caddy radi kao root; nijedan kontejner nema `cap_drop`, `no-new-privileges`, `read_only`; plutajući tagovi baznih slika. | `security_opt: [no-new-privileges:true]`, `cap_drop: [ALL]` (+ `NET_BIND_SERVICE` za Caddy), veži slike za digest. |
| L19 | `deploy/README.md:173` naspram `:54, :286` | Uputstvo daje korisniku `deploy` `NOPASSWD` sudo, a tabela tvrdi „no sudo". GitHub Actions SSH ključ je za tog korisnika. | Proveri na droplet-u (`sudo -l -U deploy`) i ukloni sudoers fajl; isključi SSH za root. |
| L20 | `apps/api/src/db/sequelize.ts:13` | `rejectUnauthorized: false` kad je `DATABASE_SSL` uključen. Danas se ne koristi (baza je u istoj mreži). | Učitaj CA i ostavi verifikaciju uključenu. |
| L21 | `apps/api/src/modules/menu-import/service.ts:188`; `middleware/error.ts:62-66` | Interne poruke grešaka (zlib/RegExp) i imena kolona kod unique konflikta vraćaju se klijentu. | Fiksne poruke; detalj u log. |
| L22 | `apps/api/src/modules/restaurants/service.ts:165-170`; `categories/service.ts:89, 100` | Posle brisanja lokala ili kategorije thumbnail-i i slike promocija ostaju javno dostupni u bucket-u. | Briši i `thumbnailUrl`; kod brisanja lokala briši po prefiksu. |
| L23 | `apps/api/src/modules/superadmin/users.ts:126, 138, 142-148` | Reset i magic link se uvek vraćaju u HTTP odgovoru; `setPassword` radi i nad drugim superadminima bez dodatne potvrde. Ukraden 15-minutni superadmin token = trajno preuzimanje svih naloga. | Traži ponovnu potvrdu lozinke za ove akcije; razmotri 2FA za superadmin naloge. |
| L24 | `apps/api/src/modules/restaurants/router.ts:11` | Brisanje lokala ne traži lozinku; bez PIN-a jedan ukraden token nepovratno briše lokal i njegov audit log. | Zahtevaj `currentPassword` u telu. |
| L25 | `apps/cms/src/lib/format.ts:23-25`; `apps/api/src/modules/menu-import/service.ts:93-95` | Oba parsera cena prihvataju više od dve decimale, eksponent i heks (`1e3` → 100.000; `0x10` → 1.600), pa zaokružuju kroz float (`1,005` → 100). | Regex `^\d+([.,]\d{1,2})?$` i računanje iz stringa (deo M13). |
| L26 | `apps/web/src/config.ts:32` naspram `packages/shared/src/constants.ts:96` | Sajt obećava probni period od 30 dana, API dodeljuje 14. | Uskladi (jedan izvor istine u `shared`). |
| L27 | `apps/web/src/layouts/Base.astro:89` | `set:html={JSON.stringify(schema)}` ne escape-uje `</script>`; ulaz je samo sadržaj repoa (blog frontmatter), pa je iskoristivo samo za autore. | `.replace(/</g, '\\u003c')`. |
| L28 | `apps/menu/src/lib/tenant.ts:25` | `decodeURIComponent` nad `/r/%E0%A4%A/` baca grešku pre mount-a; ostaje večiti skeleton. | `try/catch`. |

### N/A i provereno bez nalaza

- **NoSQL injection:** N/A, nema Mongo-a.
- **SQL injection:** nema nalaza. Sav sirovi SQL koristi named replacements (`analytics/service.ts`, `shared/sort-order.ts` sa tipiziranim imenom tabele, `touch-restaurant.ts`); `sort`/`dir` su Zod enumi; `escapeLike` je ispravan.
- **XSS:** nema `dangerouslySetInnerHTML`/`innerHTML` u CMS-u i meniju; mejlovi su čist tekst; simulator plaćanja escape-uje izlaz; boje promocija su strogo `#RRGGBB`; `linkUrl` promocije je ograničen na `http(s)`.
- **CSRF:** uglavnom N/A — admin API koristi bearer token iz memorije. Cookie se koristi samo za `/api/auth/refresh` i `/logout`, uz `SameSite=Lax` i `httpOnly`; preostali rizik je isti-site poddomen, pokriven u M1.
- **Hardkodovane tajne / `.env` u gitu:** nema. Pretraga cele istorije (sve grane) našla je samo primere i test vrednosti. GitHub secret scanning i push protection su uključeni.
- **Heširanje i tokeni:** bcrypt cost 12; refresh, magic, reset i invite tokeni su 32–48 nasumičnih bajtova, čuva se samo SHA-256; JWT HS256 sa fiksnim algoritmom i issuer-om, 15 min; poređenje potpisa webhook-a je `timingSafeEqual`.
- **IDOR / tenant izolacija:** svaki upit nad decom (stavke, kategorije, stolovi, promocije, tim, audit, narudžbine, POS poslovi) filtrira po `restaurantId` iz članstva; ID lokala se nigde ne čita iz tela zahteva. Gostova narudžbina se čita samo uz odgovarajući `X-Session-Id` (UUID iz CSPRNG-a).
- **Mass assignment:** nema; sve ide kroz Zod objekte, a šema modula za vlasnika je `.strict()`.
- **Upload:** allowlist tipova bez SVG-a, pravi dekod kroz sharp i ponovno enkodiranje, 8 MB; ključevi skladišta se grade samo od serverskih ID-jeva (nema path traversal-a).
- **Path traversal, command injection, `eval`, deserijalizacija, prototype pollution:** nema nalaza. `child_process` se koristi samo u build skripti `apps/web/scripts/og.mjs`.
- **Open redirect:** nema; CMS preusmerava samo na putanje iz stanja rutera.
- **`Math.random` za tokene:** ne koristi se u `src` (kodovi kroz `crypto.randomInt`, tokeni kroz `randomBytes`).
- **Tajne u frontend bundle-u:** nema; `VITE_API_URL`, `VITE_DEFAULT_SLUG` i `PUBLIC_*` su javne vrednosti. Tokeni nisu u `localStorage` (access u memoriji; elevation i impersonation u `sessionStorage`).
- **Osetljivi podaci u odgovorima:** DTO-i ne vraćaju heševe ni šifrovane tajne (`hasSecret`, `hasApiKey`, `pinSet`).
- **PCI / podaci o karticama:** kod ne dodiruje brojeve kartica (IPS model).

---

## 5. Predlog redosleda implementacije

**Odmah (isti dan, mali diff):**
1. C1 — uslov u `deploy.yml`, branch protection, Environment za tajne.
2. H3 — `FEATURE_POS=false` u produkciji.
3. H4 — `npm audit fix` + `npm audit` u CI + Dependabot.
4. H1 — limiti u `readZip`, bez dinamičkog `RegExp`-a.
5. H2 + M4 + M7 — brojanje pre `await`, limiter na `/security/*`, zaključavanje u bazi.

**Ove nedelje:**
6. M1 (odvojen CORS), M14 (`/r/:slug` samo u dev-u), M15 (obriši print stranicu).
7. M2, M3, M8 — potvrda e-maila, kod za pridruživanje vezan za lokal, pozivnice bez automatske sesije.
8. M6 (beleške van audit loga lokala), M16 (odvojeni IAM ključevi, šifrovan backup), L19 (sudo na droplet-u).
9. M13 + L25 — jedan parser novca u `shared`.

**Pre uključivanja plaćanja (vidi Fazu 3):** M9, M10, M11, M12, L12, L13, L14.

**Može kasnije:** `noUncheckedIndexedAccess` i type-checked ESLint, Prettier za sve pakete, pre-commit hook, pravi README, OpenAPI iz Zod šema, coverage prag, E2E dimni test, pun CSP, hardening kontejnera, monitoring i error tracking, advisory lock i transakcije u migracijama, ostale Low stavke.

---

## 6. Faza 3 — Spremnost za online plaćanja i integraciju sa kasama

**Kontekst koji menja odgovore.** Zemlja je Srbija (RSD, IPS, `sr` lokal, fiskalni računi sa URL-om za proveru na `suf.purs.gov.rs`). Model u kodu: lokal ima svoj ugovor sa bankom i svoju fiskalnu kasu (Octopos); otvori ne prima novac i **nije ESIR** — on preko Octopos API-ja nalaže kasi lokala da izda račun, a kasa priča sa PFR-om. To je dobra odluka i treba je zadržati: da otvori sam izdaje fiskalne račune morao bi da bude odobren ESIR. Zato se stavke o L-PFR/V-PFR i offline radu ovde odnose na kasu, a ne na otvori. Pravne tvrdnje ispod (tipovi računa, napojnica, obaveze kod povraćaja) potvrdi sa knjigovođom pre implementacije; nisam ih proveravao u propisima.

Druga bitna stvar: **dve grane su se razišle.** `feature/payments` ima proverenu Octopos integraciju (tipiziran klijent, poreska oznaka po lokalu, strategije zatvaranja, PDF računa, migracija `pos-modes`), ali nema promocije, superadmin oblast ni import. `main` ima sve to, ali stari POS skelet. Prvi korak svakog rada na plaćanjima je spajanje `main` → `feature/payments` (konflikti u `pos/*`, `superadmin/*`, migracijama) i preimenovanje migracije `20261029000000-pos-modes` na datum posle `20261103`.

### A) Preduslovi u postojećem kodu

| Stavka | Stanje | Šta tačno uraditi |
| --- | --- | --- |
| Model narudžbine sa statusima i state machine | **Delimično** | Status narudžbine ima pravu tabelu prelaza (`packages/shared/src/ordering.ts:7-18`) i uslovne update-e (`ordering/service.ts:504`). `paymentStatus` (`unpaid/pending/paid/failed/cash`) i `fiscalStatus` nemaju: menjaju se na četiri mesta (`payments/service.ts:180, 246, 256, 339`; `pos/service.ts:284, 299, 343, 383, 465`). Nema `refunded` / `partially_refunded`. **Dodati:** `PAYMENT_TRANSITIONS` i `FISCAL_TRANSITIONS` u `packages/shared/src/payments.ts`, jednu funkciju `transitionPayment(orderId, to, tx)` koja radi pod `FOR UPDATE`, i zatvoriti rupe iz M10. |
| Novac kao integer | **Postoji** | Sve kolone su `INTEGER` u parama, svi `*Cents` DTO-i su `z.number().int()`, ukupan iznos se računa na serveru. Float se pojavljuje samo na ivicama: `apps/cms/src/lib/format.ts:21-25` i `menu-import/service.ts:76-96` (unos cene — M13/L25, rizično), `pos/providers/octopos.ts:69-75` (dinari ↔ pare, bezbedno za 2 decimale), `packages/shared/src/payments.ts:47` (napojnica, provereno bez odstupanja), formatiranje za prikaz (`apps/menu/src/lib/format.ts:24`, `payments/simulator.ts:19-23`, bezbedno). `priceCentsSchema` dozvoljava do 100.000.000 para, pa dve pune stavke prelaze 32-bitni `total_cents` — dodaj gornju granicu ukupnog iznosa u `ordering/service.ts:342`. |
| Valuta na nivou zapisa | **Delimično** | Postoji samo `restaurants.currency` (`db/migrations/20261020000000-initial-schema.ts:39`), slobodan tekst koji vlasnik menja (M12). **Dodati:** migraciju sa `currency` na `orders` i `payments` (snapshot pri kreiranju), ISO-4217 allowlist u `schemas/restaurant.ts:24`, zabranu promene kad postoje narudžbine, i u `otp.ts:99` grešku za lokal koji nije RSD. |
| Idempotency | **Delimično** | Postoji: unique `(provider, provider_ref)` na `payments`; `applyPaymentResult` pod zaključavanjem reda, „paid uvek pobeđuje", hook se pali jednom (`payments/service.ts:225-267`); `ExternalId = otvori-<orderId>` ka kasi; uslovni update statusa narudžbine. **Fali:** idempotency ključ ka banci pri kreiranju (M9); tabela primljenih webhook događaja (danas se čuva samo poslednji `raw`); unique `(order_id, type)` na `pos_jobs` i provera na kasi pre ponovnog slanja (M11); idempotentnost kreiranja narudžbine (dupli tap = dve narudžbine; dodaj klijentski `Idempotency-Key` u `POST /orders`). |
| Audit log za novac | **Delimično** | `audit_log` beleži `order.cash`, `order.accept/reject`, `payment_config.update`, `pos_config.update`, `pos.sync` sa promenama cena, `order.fiscal_retry/manual`. **Fali:** zapis kad webhook označi plaćanje (nema aktera, pa nema reda), istorija pokušaja plaćanja (samo poslednji `raw`), a `pruneAuditLog()` briše sve starije od 90 dana — neprihvatljivo za finansijski trag. **Dodati:** append-only tabelu `payment_events` (payment_id, tip, iznos, sirovi payload, izvor: webhook/reconcile/staff, vreme) koja se ne briše, i izuzeti novčane akcije iz retencije. |
| Transakcioni integritet | **Delimično** | Narudžbina + stavke + dnevni broj u jednoj transakciji sa zaključavanjem lokala (`ordering/service.ts:344-374`) ✅. Plaćanje + status narudžbine u jednoj transakciji (`payments/service.ts:163-183, 226-260`) ✅. **Fali:** poziv banke je van transakcije (M9); posle commit-a „plaćeno" hook-ovi se izvršavaju u memoriji (`payments/hooks.ts`, `payments/service.ts:261-265`) — pad između commit-a i `runPaidOrderHooks` znači plaćenu narudžbinu bez posla za fiskalni račun. **Dodati:** transactional outbox — `pos_jobs` red upisati u **istoj** transakciji u kojoj narudžbina postaje `paid`. Zalihe ne postoje u modelu (samo prekidač dostupnosti), pa je taj deo N/A. |
| Zajednički sloj za „prodaju" | **Delimično** | Logika jeste u servisima, ne u kontrolerima (`ordering/service.ts`, `payments/service.ts`, `pos/service.ts`), i provider interfejsi postoje. Ali ne postoji entitet „račun/prodaja": `orders` je jedna tura jednog gosta, a račun stola živi samo na kasi; integracija je jednosmerna (aplikacija → kasa). **Dodati:** tabelu `bills` (sto, otvoren/zatvoren, stavke iz više narudžbina, plaćanja, fiskalni račun) kao jedini izvor istine, na koju se vezuju `orders`, `payments` i fiskalni podaci. |

### B) Online plaćanja (payment provider)

| Stavka | Stanje | Šta tačno uraditi |
| --- | --- | --- |
| Apstrakcija `PaymentProvider` | **Postoji (bez refund-a)** | `payments/providers/types.ts:50-62`: `createPayment`, `parseWebhook`, `getStatus`, `testConnection`; registar u `providers/index.ts`; kredencijali po lokalu. `capture` je N/A za IPS (nema autorizacije pa naplate). **Dodati:** `refund(providerRef, amountCents, idempotencyKey)` i opcioni `cancel(providerRef)` za gašenje starog QR-a. |
| Webhook | **Delimično** | `POST /api/webhooks/payments/:provider` (`payments/router.ts:8`): sirovo telo se čuva za potpis (`app.ts:77-84`), mock provider proverava HMAC u konstantnom vremenu (`providers/mock.ts:60-68`), odgovor 200 pre obrade (`payments/controller.ts:25-29`), obrada idempotentna po stanju reda. **Fali:** verifikacija potpisa za OTP (`otp.ts:118` je TODO); čuvanje ID-ja događaja; trajni red — obrada je `setImmediate` u memoriji, pa pad posle 200 gubi događaj (reconcile ga hvata tek za 2+ min); zaštita od ponavljanja starog događaja (timestamp u potpisu); rate limit; parser za ne-JSON callback ako ga banka šalje. **Dodati:** upis u `payment_events` pre odgovora 200, pa obradu iz te tabele. |
| Iznos se računa na serveru | **Postoji** | Klijent šalje samo `tipPercent` (0–50, `schemas/payments.ts:5-7`); osnovica je `order.totalCents`, koji je izračunat iz cena u bazi (`ordering/service.ts:265-321, 342`); webhook iznos se poredi sa traženim (`payments/service.ts:237-241`). Dopuna: preplatu ne prihvataj tiho — upiši stvarni iznos u `payment_events` i označi za pregled. |
| Reconciliation | **Delimično** | `reconcilePendingPayments` svakih 60 s pita provider za pokušaje starije od 2 min i gasi istekle (`payments/service.ts:299-327`). **Fali:** dnevno poređenje sa izvodom/settlement izveštajem banke (naša suma „paid" naspram bančine), detekcija plaćanja koja banka ima a mi nemamo, `ORDER BY` uz `limit: 200` (danas može da izgladni stare redove), izveštaj za vlasnika. **Dodati:** `payments/settlement.ts` sa dnevnim poslom i ekranom razlika u CMS-u. |
| Refund, delimični refund, chargeback | **Ne postoji** | Kod eksplicitno kaže da se povraćaj radi na kasi (`ordering/service.ts:491-494`, `otp.ts:22`). **Dodati:** tabelu `refunds` (payment_id, iznos, razlog, ko, status, provider_ref), `POST …/orders/:id/refunds` (samo vlasnik + PIN), statuse `refunded` / `partially_refunded`, i vezu sa fiskalnim računom refundacije (C). Chargeback je N/A za IPS (instant transfer je neopoziv); postaje relevantan tek ako se dodaju kartice (Monri/WSPay). |
| PCI DSS | **N/A za IPS** | Kod ne vidi PAN/CVV; gost plaća u aplikaciji svoje banke. Ako dođu kartice: isključivo hosted stranica ili polja provider-a (SAQ A), nikad sopstvena forma. |
| 3DS2 / SCA | **N/A za IPS** | Autentikaciju radi bankarska aplikacija. Za kartice je sprovodi hosted stranica provider-a; od nas treba samo ispravan povratni URL i čekanje webhook-a. |
| Timeout i stanje „nepoznato" | **Postoji (uglavnom)** | QR ističe za 10 min, gost polluje na 3 s (`PaymentSheet.tsx`), reconcile hvata propušten webhook, kasni „paid" se poštuje i za istekao pokušaj, pokušaj koji je istekao vraća narudžbinu u `unpaid`. Rupe: M9 i M10; nema jasnog ekrana „plaćanje se proverava" kad gost zatvori tab i vrati se; ako `getStatus` stalno pada, pokušaj se posle isteka označi `expired` iako je možda plaćen (ispravlja ga tek kasni webhook). |
| Sandbox odvojen od produkcije | **Delimično** | `PAYMENTS_MOCK` i simulator `/dev/pay` su nasilno isključeni u produkciji (`env.ts:123-128`, `app.ts:88`); `FEATURE_PAYMENTS` je globalni prekidač koji CI čuva. **Fali:** test režim po lokalu (jedan globalni `OTP_ECOM_BASE_URL`, pa svi lokali idu ili na sandbox ili na produkciju banke), odvojeni test i live kredencijali u `payment_config`, vidljiva oznaka „TEST" na računu. |
| Notifikacije korisniku | **Delimično** | Osoblje dobija događaj uživo (SSE `order.updated`), gost vidi status na ekranu, fiskalni račun može na mejl na zahtev (`pos/service.ts:474-488`). **Fali:** potvrda uspešnog i neuspešnog plaćanja gostu (mejl ili SMS; danas nemamo kontakt gosta dok ga sam ne unese), obaveštenje vlasniku o neuspeloj fiskalizaciji (postoji samo oznaka na kartici), dnevni rezime naplate (digest infrastruktura već postoji u `modules/audit/digest.ts`). |

### C) Integracija sa kasama (POS / fiskalizacija)

| Stavka | Stanje | Šta tačno uraditi |
| --- | --- | --- |
| Zakonska fiskalizacija | **Delimično** | Šalje se: otvaranje narudžbine na stolu pri prihvatanju i zatvaranje sa plaćanjem pri online uplati (`pos/service.ts:321-349`), tip plaćanja `1` gotovina / `6` instant (`octopos.ts:22`), iznos **bez napojnice**. Čuva se: `fiscal_invoice_number`, `fiscal_verification_url`, `fiscal_receipt_text`, `pos_ref`; gost vidi broj, QR i link. **Fali na `main`-u:** poreska oznaka po artiklu (hardkodovana `'Ђ'`, `octopos.ts:139` — hrana i piće često nisu ista stopa), vreme izdavanja (`fiscal_issued_at` postoji na `feature/payments`), čuvanje celog odgovora kase, PDF računa, račun refundacije. Offline: ako kasa ili PFR ne rade, posao se ponavlja oko 2 h 45 min (`POS_LIMITS.retryDelaysSeconds`) pa postaje `failed`; tada je novac naplaćen bez računa i ostaje ručno „izdato na kasi". Odluči politiku: ili blokiraj online plaćanje kad kasa ne odgovara (danas se namerno ne blokira, `pos/service.ts:416-419`), ili produži retry i alarmiraj vlasnika. Napojnica van fiskalnog računa: potvrdi sa knjigovođom. |
| Jedinstveni izvor istine za prodaje | **Ne postoji** | Aplikacija zna samo svoje narudžbine; ono što konobar ukuca na kasi ne postoji u bazi. Postoji samo zaštita: `registerMismatch()` (`pos/service.ts:409-455`) pre plaćanja čita narudžbinu sa kase i blokira online plaćanje ako se razlikuje. **Dodati:** entitet `bills` (vidi A) i povlačenje stanja stola sa kase (ili webhook ako ga Octopos ponudi), tako da gost plaća ceo račun stola. |
| Sinhronizacija zaliha | **Ne postoji / N/A danas** | Nema količina ni u aplikaciji ni u integraciji; postoje samo prekidač dostupnosti i ručna sinhronizacija cena i artikala sa kase (`previewPosSync` / `applyPosSync`). Ako zalihe budu potrebne: izvor istine neka bude kasa, aplikacija neka periodično povlači dostupnost, a rezervaciju pri narudžbini radi kasa (inače trka pri istovremenoj prodaji). |
| Mapiranje načina plaćanja | **Delimično** | `paymentKind: 'instant' | 'cash'` → fiskalni tip 6 / 1 (`octopos.ts:22`, `pos-job.model.ts:10`). Stanje naplate je pomešano sa načinom: `paymentStatus: 'cash'` je i status i metod. **Dodati:** enum `PAYMENT_METHODS = ['cash', 'card_pos', 'card_online', 'instant', 'transfer', 'voucher', 'other']` u `packages/shared/src/payments.ts`, kolonu `orders.payment_method`, mapu ka fiskalnim tipovima po provider-u, a `paymentStatus` svesti na stanja. |
| Storno / refund za oba toka | **Ne postoji** | Nema nijednog poziva za refundaciju ka kasi niti ka banci. **Dodati:** `PosProvider.refundOrder({ originalInvoiceNumber, lines, amountCents, paymentKind })` koji izdaje račun refundacije sa referencom na originalni, povezan sa `refunds` redom iz B; redosled: prvo fiskalna refundacija, pa bankarski povraćaj, oba kroz isti red poslova sa idempotency ključem. |
| Dnevni izveštaji / zatvaranje smene | **Delimično** | `analytics/service.ts:120-145` daje broj narudžbina, prihod, „paid online" (bez napojnica) i napojnice za period. **Fali:** presek po danu i smeni, po načinu plaćanja, po konobaru (ko je prihvatio/naplatio), poređenje sa dnevnim izveštajem kase, izvoz (CSV/PDF), zaključavanje dana. Dodaj `modules/reports/` nad `bills` + `payments` + `refunds`. |
| Autentikacija kasa-uređaja | **Ne postoji (danas N/A)** | Smer je samo aplikacija → kasa: mi držimo API ključ kase, šifrovan (`pos_config.apiKeyEncrypted`). Kasa nas ne zove, pa nema uređaja za autentikaciju. Čim se uvede obrnuti smer (kasa javlja promene stola): tabela `pos_devices` (lokal, heš tokena, poslednji kontakt, opozvan), rotacija i opoziv iz CMS-a, HMAC potpis zahteva. Uz to: ograniči `baseUrl` (M5). |
| Rad bez interneta i red za naknadno slanje | **Delimično** | Naša strana ima trajni red `pos_jobs` sa `SKIP LOCKED` i backoff-om (`pos/service.ts:357-395`). **Fali:** oporavak `running` poslova i unique indeks (M11), outbox (A), alarm kad posao propadne, duži retry prozor za fiskalizaciju. Offline rad same kase je stvar Octopos-a i njenog L-PFR-a, ne ovog koda. |

### D) Security specifično za novac

| Stavka | Stanje | Šta tačno uraditi |
| --- | --- | --- |
| RBAC | **Delimično** | Dve uloge + PIN + superadmin; matrica u `docs/PERMISSIONS.md`. Cene, konfiguracija plaćanja i kase: samo vlasnik + PIN ✅. „Keš", fiskalni retry i „izdato na kasi": obe uloge. Analitika (prihod, napojnice): obe uloge — osoblje vidi finansije. Refund ne postoji. **Dodati:** refund samo vlasnik + PIN + razlog + audit; odluči da li osoblje sme da vidi prihod (verovatno ne) i da li „Keš" preko iznosa X traži vlasnika; popravi H2, M4 i L6 jer su upravo oni kapija ka novčanim akcijama. |
| Rate limiting i fraud signali | **Delimično** | Kreiranje plaćanja: 8 po sesiji i 60 po IP-ju na 10 min; najviše 3 otvorene narudžbine po sesiji; blokada stola. Sesija je UUID koji bira klijent, pa je limit po sesiji lako zaobići (ostaje limit po IP-ju). **Fali:** signali — više neuspelih plaćanja po stolu ili IP-ju, plaćanje sa drugog IP-ja od narudžbine, neuobičajeno velik iznos ili napojnica, mnogo isteklih QR-ova; limit na webhook; brojači u memoriji se brišu pri svakom deploy-u. |
| Tajne provider-a | **Delimično** | Merchant secret i API ključ kase su AES-256-GCM po lokalu (`utils/crypto.ts`), nikad u DTO-u, upis samo za vlasnika, promene u audit logu ✅. **Fali:** rotacija glavnog ključa — format je `v1.<iv>.<tag>.<data>` bez ID-ja ključa i postoji jedan `PAYMENTS_ENCRYPTION_KEY`, pa promena ključa čini sve tajne nečitljivim; `decryptSecret` baca neuhvaćenu grešku. **Dodati:** `v2.<keyId>.…`, podršku za stari i novi ključ istovremeno, skriptu za re-enkripciju; razdvojiti webhook secret od API kredencijala; odvojiti ovaj ključ od backup-a baze (M16), inače dump + env daju sve tajne. |
| Logovanje bez PAN/CVV/tokena | **Postoji (uz dopune)** | Kartični podaci ne postoje; zaglavlja se ne loguju; tajne se ne pišu u audit (`secretChanged: true`). Dopune: `otp.ts:86` i `octopos.ts:126` loguju do 200–300 znakova odgovora provider-a (mogu sadržati reference i lične podatke) — loguj samo status i ID; `payments.raw` čuva ceo payload banke — definiši šta sme da uđe; e-mail gosta za račun se ne čuva (dobro), ali se pojavljuje u logu `log` mail provider-a. |

### Predlog arhitekture

1. **`bills`** postaje centralni entitet: jedan otvoren račun po stolu, sa stavkama iz svih `orders` tog stola i sa `currency` snapshot-om; `orders` ostaju „ture" koje se vezuju na račun.
2. **Checkout:** gost traži plaćanje računa → `payments/service` u transakciji zaključava `bill`, proverava stanje sa kasom, upisuje `payments` red (`creating`, naš UUID = idempotency ključ) → poziva `PaymentProvider.createPayment` sa tim ključem → red postaje `pending` sa QR-om.
3. **Webhook:** `POST /api/webhooks/payments/:provider` proverava potpis, upisuje sirovi događaj u `payment_events` (unique po ID-ju događaja) i odgovara 200; radnik čita neobrađene događaje iz baze (ne iz memorije).
4. **Prelaz stanja:** `transitionPayment()` pod zaključavanjem reda menja `payments` i `bills.payment_status` po tabeli prelaza i **u istoj transakciji** upisuje outbox red u `pos_jobs` (`close_bill`).
5. **Fiskalizacija:** radnik reda uzima posao (`SKIP LOCKED`), prvo pita kasu da li račun sa tim `ExternalId` već postoji, pa tek onda šalje; uspeh upisuje broj računa, URL, tekst, vreme i ceo odgovor; zaglavljeni `running` poslovi se vraćaju u red.
6. **Refund:** `refunds` red (vlasnik + PIN) → posao `refund_fiscal` (račun refundacije sa referencom na originalni) → posao `refund_payment` (`PaymentProvider.refund`); oba idempotentna, stanje `refunded` / `partially_refunded`.
7. **Reconciliation:** minutni posao za `pending` (postoji) + dnevni posao koji poredi naše `paid` sa izveštajem banke i dnevnim izveštajem kase i upisuje razlike.
8. **Izveštaji:** `modules/reports` čita samo `bills`, `payments`, `refunds` — isti izvor za online i keš, po danu, smeni, načinu plaćanja i konobaru.
9. **Moduli:** `packages/shared/src/{payments,pos,billing}.ts` (enumi, prelazi, šeme); `apps/api/src/modules/billing/` (računi), `payments/` (provider-i, webhook, events, settlement, refunds), `pos/` (provider-i, red poslova), `reports/`.
10. **Bezbednost na ivicama:** kredencijali po lokalu šifrovani ključem sa ID-jem; URL-ovi kase kroz allowlist; svi odgovori banke i kase kroz Zod; novčane akcije u `payment_events`, koji se ne briše.
11. **Tok podataka:** meni (gost) → API `billing` → `payments` → banka → webhook → `payment_events` → `transitionPayment` + outbox → `pos` radnik → Octopos → PFR → fiskalni račun → `bills` → SSE ka CMS-u i ekranu gosta.

### Gruba procena redosleda

1. **Higijena pre svega (1–2 dana):** C1, H1–H4, pa spajanje `main` → `feature/payments` i ispravka datuma migracije.
2. **Čvrsti temelji (oko 1 nedelje):** tabela prelaza za `paymentStatus`, zatvaranje M9/M10, `payment_events`, unique indeks i reaper za `pos_jobs`, outbox, `currency` snapshot, jedan parser novca, testovi konkurentnosti.
3. **Pravi OTP provider (zavisi od banke):** Zod šeme, potpis callback-a, sandbox kredencijali po lokalu, test režim; pilot sa jednim lokalom iza flag-a.
4. **Fiskalna ispravnost (oko 1 nedelje):** poreska oznaka po artiklu, vreme i ceo odgovor računa, politika kad kasa ne radi, alarm za neuspelu fiskalizaciju.
5. **`bills` i račun stola (1–2 nedelje):** novi entitet, povlačenje stanja sa kase, plaćanje celog stola; ovo uklanja potrebu za `registerMismatch` blokadom.
6. **Refund oba toka (oko 1 nedelje):** `refunds`, `PaymentProvider.refund`, `PosProvider.refundOrder`, RBAC i UI.
7. **Reconciliation i izveštaji (oko 1 nedelje):** dnevno poređenje, presek smene, izvoz.
8. **Kasnije:** kartice preko hosted stranice, fraud signali, rotacija ključa, obrnuti smer sa kase i autentikacija uređaja.

Procene trajanja su grube i pretpostavljaju jednog programera koji poznaje kod; korak 3 zavisi od dokumentacije i odziva banke više nego od koda.
