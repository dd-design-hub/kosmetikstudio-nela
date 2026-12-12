# Kosmetikstudio Nela – Website

Statička web stranica (HTML, CSS, JavaScript) za Kosmetikstudio Nela, Gronauerstraße 24, 60385 Frankfurt am Main.
Dva jezika: nemački (podrazumevano) i hrvatski. Uključene su desktop i mobilna verzija.

## Struktura

```
index.html                 Početna stranica (desktop + mobilna verzija)
kontakt.html               Stranica Kontakt (desktop + mobilna verzija)
js/dc-lite.js              Skripta: izbor desktop/mobilne verzije, jezik DE/HR,
                           meni na mobilnom, cenovnik, recenzije, brojači
assets/images/             Fotografije (hero, laser, Daniela Lončar, poster videa)
assets/video/              Video stopala (Medizinische Fußpflege)
package.json               Skripta za lokalno pokretanje
vercel.json                Podešavanje za Vercel (adrese bez .html, npr. /kontakt)
```

Nema frameworka i nema build koraka. Fontovi Cormorant Garamond i Manrope učitavaju se sa Google Fonts.

## Kako se bira verzija

- Ekran uži od 768 px: mobilna verzija.
- Ekran od 768 px naviše: desktop verzija (1440 px). Na ekranima užim od 1440 px desktop se proporcionalno smanjuje, bez horizontalnog skrolovanja.
- Kad se prozor suzi ili proširi, stranica sama prelazi između verzija.
- Izabrani jezik se pamti u pregledaču i važi za obe stranice i obe verzije.

## Lokalno pokretanje

Potreban je Node.js (verzija 18 ili novija).

```
npm install
npm run dev
```

Zatim otvoriti http://localhost:3000. Mobilnu verziju možeš videti tako što suziš prozor pregledača
ili u alatima za programere (F12) uključiš prikaz telefona.

Bez Node.js: `python3 -m http.server 3000` u ovom folderu, pa otvoriti http://localhost:3000.
Stranice ne otvarati dvoklikom na fajl, jer se tada neki delovi ne učitavaju ispravno.

## Objavljivanje (GitHub + Vercel)

1. Napraviti novi repozitorijum na GitHub-u i postaviti sve fajlove iz ovog foldera.
2. Na vercel.com izabrati „Add New… → Project“ i uvesti taj repozitorijum.
3. Framework Preset: „Other“. Build Command: prazno. Output Directory: prazno (koren projekta).
4. Kliknuti „Deploy“.

## Izmena teksta

Tekstovi su u `index.html` i `kontakt.html`:
desktop u `<template id="dc-desktop">`, mobilni u `<template id="dc-mobile">`.
Nemački je u blokovima `<sc-if value="{{ isDe }}">`, hrvatski u `<sc-if value="{{ isHr }}">`.
Izmenu teksta treba uneti i u desktop i u mobilni deo.

## Još otvoreno

- Cene i trajanja u cenovniku su još „[XX]“.
- Radno vreme na stranici Kontakt je još „[Mo – Fr XX – XX]“.
- Stranice Impressum i Datenschutz još ne postoje (linkovi vode na „#“). U Nemačkoj su obavezne pre objavljivanja.
- Linkovi „Mehr über mich“, „Mehr erfahren“ i „Alle Bewertungen“ još nemaju pravo odredište.
