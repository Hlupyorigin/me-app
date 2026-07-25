# Me

A personal visualization system with a cinematic onboarding flow. Built as a local-first web app with optional live mode - shared auth database when you need network or phone access.

## What It Does Today

- **Landing screen** - dark, minimal home with an "Initialize" entry point
- **Authentication** - sign in or register with email, password, and an access name
- **Loading sequence** - typing animation and progress bar after successful auth
- **Session restore** - refresh the page and stay signed in
- **Workspace dashboard** - life areas picker and tab navigation

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Express API (optional) with JSON file database
- Browser localStorage (default local mode)

## Project Structure

```text
src/
  components/     UI sections
  constants/      Branding copy and life areas
  hooks/          Loading sequence and translations
  i18n/           SK/EN locale system
  lib/            auth, workspace, config
  types/          Shared app types
server/
  index.ts        Express API + optional static hosting
  auth.ts         Register, sign-in, session
  store.ts        JSON file persistence (data/users.json)
```

## Getting Started

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Local mode - auth in browser only |
| `npm run dev:live` | Live mode - frontend + API server for phone/network access |
| `npm run server` | API server only, on port 3001 |
| `npm run build` | Type-check and production build |
| `npm run start:live` | Build for live mode, then serve app and API on port 3001 |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Režimy: lokálny vs. live

Aplikácia má dva režimy autentifikácie. Ktorý sa použije, určuje premenná `VITE_USE_API` v `.env` súboroch.

### Prečo to vôbec riešiť?

V **lokálnom režime** sa účty ukladajú do `localStorage` v prehliadači. Funguje to len na danom zariadení a v danom prehliadači. Keď otvoríš appku z telefónu cez sieť, napríklad `http://192.168.x.x:5173`, registrácia a prihlásenie nemusia fungovať spoľahlivo: telefón nemá účty uložené z počítača a niektoré prehliadače obmedzujú `crypto.subtle` mimo HTTPS.

V **live režime** beží Express API server s databázou v súbore `data/users.json`. Všetky zariadenia v rovnakej sieti sa pripájajú na ten istý server a zdieľajú účty.

## Lokálny Režim

Pre vývoj na PC, keď nepotrebuješ telefón ani zdieľané účty.

```bash
npm run dev
```

Default nastavenie:

```env
VITE_USE_API=false
```

Ako to funguje:

- účty v `localStorage` pod `me.auth.users`
- session v `localStorage` pod `me.auth.session`
- bez backend servera

Návrat z live režimu:

1. Zastav bežiace procesy pomocou `Ctrl+C`.
2. Spusti znova `npm run dev`, nie `npm run dev:live`.
3. Skontroluj, že nemáš `.env.local` s `VITE_USE_API=true`.

## Live Režim

Pre prístup z telefónu v rovnakej Wi-Fi alebo pre zdieľané účty medzi zariadeniami.

```bash
npm run dev:live
```

Tento príkaz spustí naraz:

- API server na porte `3001`
- Vite dev server na porte `5173` s proxy na `/api`

Nastavenie v `.env.live`, načítava sa automaticky:

```env
VITE_USE_API=true
VITE_API_URL=/api
```

Prístup z telefónu:

1. PC a telefón musia byť na rovnakej Wi-Fi.
2. V termináli nájdi riadok `Network: http://192.168.x.x:5173/`.
3. Túto adresu otvor v prehliadači na telefóne.
4. Pri prvom spustení povoľ prístup cez Windows Firewall.

Produkčný live server, jeden proces pre statickú appku aj API:

```bash
npm run start:live
```

Appka aj API budú dostupné na `http://0.0.0.0:3001` alebo cez IP adresu tvojho PC v sieti.

## Rýchly Prehľad

| Chcem | Príkaz | `VITE_USE_API` |
| --- | --- | --- |
| Vývoj na PC, solo | `npm run dev` | `false` |
| Telefón / sieť / zdieľané účty | `npm run dev:live` | `true` |
| Produkčný live server | `npm run start:live` | `true` v `.env.live` |

## Súbory A Premenné

| Súbor | Účel |
| --- | --- |
| `.env.example` | Vzor konfigurácie |
| `.env.live` | Live režim (`VITE_USE_API=true`) |
| `.env.local` | Osobné prepisy, gitignored |
| `data/users.json` | Databáza účtov v live režime, gitignored |

Po zmene `.env` reštartuj dev server. Pri prepnutí medzi režimami sa účty neprenášajú: lokálne účty sú v prehliadači, live účty sú v `data/users.json`.

## Auth Notes

**Local mode:**

- User records in `localStorage` under `me.auth.users`
- Session ID under `me.auth.session`
- Passwords hashed with SHA-256 + salt

**Live mode:**

- User records in `data/users.json` on the server
- Session token in `localStorage` under `me.auth.token`
- Passwords hashed with scrypt on the server

## Roadmap

- [ ] Workspace / visualization features per life area
- [ ] Stronger production deployment (HTTPS, PostgreSQL)
- [ ] Client-side form validation
- [ ] Routing for deep links and refreshable views
