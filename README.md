# Cywilizacja z Dykty

Satyryczna gra strategiczna w czasie rzeczywistym, rysowana w rozdzielczości ekranu: dwa miasta na końcach przewijanej mapy, wojsko, farmy, kopalnie, mury i artyleria. Wygrywa ten, kto wprowadzi piechotę do miasta przeciwnika.

Tryby:

- **Kampania**: po jednej misji przeciw każdej z pozostałych frakcji. Po każdej wygranej wybierasz jedną z trzech premii (np. tańsza piechota, grubszy mur), a w ostatniej misji na pole wychodzi przywódca wroga i trzeba go pokonać przed zdobyciem miasta.
- **Bez końca**: kolejne miasta, coraz bogatszy wróg, co piąte miasto przywódca na polu. Jedna porażka kończy passę, rekord zostaje w przeglądarce.
- **Dwóch graczy**: pojedynek na jednej klawiaturze.

Frakcje: Kitowcy, Komitet Obrony Demokracji, Eurokołhoźnicy, Front Gaśnicowy, Pisiory, Feminazistki, Foliarze, Januszex — każda z własnymi jednostkami, miastem, murem i przywódcą z umiejętnością specjalną.

Co jakiś czas na środek mapy spada skrzynia z zaopatrzeniem (złoto, leczenie albo gotowa artyleria). Bierze ją strona, której jednostka dojdzie pierwsza.

Na starcie wybierasz poziom trudności (łatwy, normalny, trudny); na wyższych AI kontruje twoje jednostki i kupuje ulepszenia. Postęp kampanii zapisuje się w przeglądarce.

Mapy: równina, most (wojsko idzie po nim wolniej), zagłębie (trzy kopalnie), wzgórze (większy zasięg strzelców i machin) i żniwa (cztery farmy). Misje toczą się o różnej porze i w innej pogodzie (zachód słońca, południe, deszcz, noc, śnieżyca). Dźwięki są generowane w przeglądarce, bez plików audio.

Kod: czysty JavaScript + canvas w `src/main.js`, style w `src/style.css`, budowanie w Vite, adresy ekranów w routerze Navigo.

## Adresy

`/` to menu, a każdy tryb (`kampania`, `bez-konca`, `pojedynek`) ma `/<tryb>/odprawa`, `/<tryb>/bitwa` i `/<tryb>/wynik`. „Wstecz” w trakcie bitwy pauzuje grę, drugie „wstecz” wychodzi. Sama bitwa nie jest zapisywana, więc po odświeżeniu wracasz do odprawy.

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
npm install
npm run dev
```

## Uruchomienie w Dockerze

```bash
docker compose up -d --build
```

Gra będzie pod `http://localhost:8080`.

W Portainerze: **Stacks → Add stack → Repository**, adres tego repo i plik `docker-compose.yml`.
