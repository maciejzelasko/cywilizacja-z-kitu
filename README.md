# Cywilizacja z Dykty

Satyryczna gra strategiczna w czasie rzeczywistym, rysowana w rozdzielczości ekranu: dwa miasta na końcach przewijanej mapy, wojsko, farmy, kopalnie, mury i artyleria. Wygrywa ten, kto wprowadzi piechotę do miasta przeciwnika.

Tryby:

- **Kampania**: po jednej misji przeciw każdej z pozostałych frakcji. Po każdej wygranej wybierasz jedną z trzech premii (np. tańsza piechota, grubszy mur), a w ostatniej misji na pole wychodzi przywódca wroga i trzeba go pokonać przed zdobyciem miasta.
- **Bez końca**: kolejne miasta, coraz bogatszy wróg, co piąte miasto przywódca na polu. Jedna porażka kończy passę, rekord zostaje w przeglądarce.
- **Dwóch graczy**: pojedynek na jednej klawiaturze albo przez sieć, każdy na swoim urządzeniu („Utwórz pokój” i wysłanie adresu).

Trzecia misja kampanii to obrona (wytrzymaj 3 minuty), a piąta eskorta wozu; bez końca wracają co pięć miast. Między bitwami trafiają się wydarzenia z wyborem, którego skutek działa w najbliższej misji. Osiągnięcia widać na dole menu.

Frakcje: Kitowcy, Komitet Obrony Demokracji, Eurokołhoźnicy, Front Gaśnicowy, Pisiory, Feminazistki, Foliarze, Januszex — każda z własnymi jednostkami, miastem, murem i przywódcą z umiejętnością specjalną.

Co jakiś czas na środek mapy spada skrzynia z zaopatrzeniem (złoto, leczenie albo gotowa artyleria). Bierze ją strona, której jednostka dojdzie pierwsza.

Na starcie wybierasz poziom trudności (łatwy, normalny, trudny); na wyższych AI kontruje twoje jednostki i kupuje ulepszenia. Postęp kampanii zapisuje się w przeglądarce.

Mapy: równina, most (wojsko idzie po nim wolniej), zagłębie (trzy kopalnie), wzgórze (większy zasięg strzelców i machin) i żniwa (cztery farmy). Misje toczą się o różnej porze i w innej pogodzie (zachód słońca, południe, deszcz, noc, śnieżyca). Dźwięki są generowane w przeglądarce, bez plików audio.

## Kod

Czysty JavaScript + canvas, budowanie w Vite, adresy w routerze Navigo.

| Plik | Co robi |
|---|---|
| `src/data.js` | frakcje, mapy, premie, wydarzenia, osiągnięcia |
| `src/logic.js` | bitwa i AI, bez DOM |
| `src/online.js` | synchronizacja pojedynku przez sieć |
| `src/figures.js`, `src/scene.js` | rysowanie |
| `src/main.js` | menu, sterowanie, pętla gry, adresy, poczekalnia |
| `server/` | serwer pokoi (WebSocket), tylko przekazuje wiadomości |
| `public/` | ikony, manifest i `sw.js` (gra bez internetu) |

## Adresy

`/` to menu, a każdy tryb (`kampania`, `bitwa-dnia`, `bez-konca`, `pojedynek`) ma `/<tryb>/odprawa`, `/<tryb>/bitwa` i `/<tryb>/wynik`. „Wstecz” w trakcie bitwy pauzuje grę, drugie „wstecz” wychodzi. Bitwa zapisuje się co kilka sekund i po odświeżeniu wraca zapauzowana. Pokój gry sieciowej ma adres `/pojedynek/<kod>`; po zerwaniu połączenia albo odświeżeniu strony bitwa trwa dalej, o ile druga osoba ma ją nadal otwartą.

## Sterowanie

- `1`–`4` wysyłają jednostki (tylko piechota zdobywa miasto)
- `Q` artyleria, potem kliknij cel
- `E` umiejętność przywódcy
- `R` zbiórka: wojsko trzyma linię i obrywa o 30% mniej (artylerii to nie dotyczy); drugie naciśnięcie wysyła wszystkich naprzód
- `←` `→` lub przeciąganie przewijają mapę, klik w minimapę skacze
- `Shift`+`1`–`4` ulepsza typ jednostki (+20% życia i obrażeń, do 3 poziomów; też przycisk ⬆ na karcie)
- `P` lub spacja: pauza · `F`: prędkość ×2
- `M` wycisza i włącza dźwięk (też przycisk 🔊 w pasku u góry)
- `N` włącza i wyłącza muzykę (przycisk 🎵)
- na telefonie: przeciąganie palcem i stukanie w karty; pierwsza misja ma samouczek

### Dwóch graczy

| | Gracz 1 (lewa strona) | Gracz 2 (prawa strona) |
|---|---|---|
| Jednostki | `1`–`4` | `7`–`0` |
| Ulepszenia | `Shift`+`1`–`4` | `Shift`+`7`–`0` |
| Artyleria | `Q` | `U` |
| Umiejętność | `E` | `I` |
| Zbiórka | `R` | `O` |

Artyleria: pierwsze naciśnięcie puszcza celownik w ruch, drugie strzela. Kamera sama idzie za frontem.

## Uruchomienie lokalnie

```bash
npm install && npm --prefix server install
npm run dev      # gra
npm run rooms    # serwer pokoi, potrzebny tylko do gry przez sieć
npm test
```

## Uruchomienie w Dockerze

```bash
docker compose up -d --build
```

Gra będzie pod `http://localhost:8080`.

W Portainerze: **Stacks → Add stack → Repository**, adres tego repo i plik `docker-compose.yml`.

Automatyczne wdrażanie: w ustawieniach stacka włącz **GitOps updates** (Polling, np. co 5 minut).

### Aplikacja na telefonie

Grę można dodać do ekranu głównego. Działanie bez internetu wymaga HTTPS, czyli reverse proxy z certyfikatem przed portem 8080. Proxy musi przepuszczać WebSockety (w Nginx Proxy Manager: „Websockets Support”), bo używa ich gra przez sieć.
