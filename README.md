# lribeiro.js.org

Personal portfolio built with Angular 21 and TypeScript 5.9.

## Local development

Use Node.js 22.20.0 and npm 10.9.3 to reproduce the tested setup.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). The development server reads the same public Firestore collections as the published site. Unit tests mock the Firebase SDK and make no Firestore requests.

## Verification

```sh
npm test -- --watch=false
npm run build -- --configuration development
```

The Angular test builder runs Vitest with jsdom. The development build writes to `dist/lribeiro/`. Use `npm run watch` to rebuild it when source files change.

Check keyboard navigation and the mobile menu at 320 px wide and in landscape. Verify that links to sections work while data is loading. If the Calendly widget is unavailable, the booking link should open the scheduling page directly.

## Production build

```sh
npm run build
```

The default build regenerates the tracked GitHub Pages files in `docs/`, including `CNAME`. Edit the source in `src/` and review the generated changes before publishing. The build downloads the Google Fonts stylesheet.

Both builds load the modular Firestore Lite SDK through `src/app/services/firebase/portfolio-data.ts`. The browser reads the `project`, `experience` and `education` collections in ascending `position` order. Each document needs a `position` field. Firestore security rules control access.

These are one-time reads that require a network connection. If a request fails, visitors can retry that section independently.
