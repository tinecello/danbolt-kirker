# CLAUDE.md

## Publisering til Netlify koster kreditter
Hver publisering fra produksjonsgrenen (`main`) koster 15 Netlify-kreditter, og månedskvoten er begrenset. Derfor:
- **Samle endringene.** Ikke push mellomsteg eller småjusteringer én og én til `main`. Gjør hele oppgaven ferdig og send den ut i én push.
- **Større arbeid på egen gren.** Jobb på en arbeidsgren og test på forhåndsvisningen (gratis). Slå sammen til `main` én gang når alt er godkjent.
- **`[skip netlify]` når nettsiden ikke endres.** Endringer kun i README, CLAUDE.md, dokumentasjon, tester o.l. skal ha `[skip netlify]` i commit-meldingen.
- Ikke start ny publisering manuelt i Netlify uten at Tine ber om det.
- **Kjent problem:** Admin-panelet lager én commit per lagring (hvert bilde og hver tekst), og hver commit blir en egen publisering. Bør endres til at endringer samles og publiseres med én knapp.
- Det fantes et kopiprosjekt i Netlify (`kirker-danbolt-no-cd-0f0ce21331`) som publiserte samme repo dobbelt. Byggene der er stoppet 1. desember 2026; bare `danbolt-kirker` (kirker.danbolt.no) skal bygge.