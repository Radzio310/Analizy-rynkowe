# Sinsay w Czarnogórze: panel analiz (projekt na „Analizy rynkowe”)

Jedna strona HTML z przełączanymi rozdziałami o wejściu marki Sinsay (LPP) do Czarnogóry w 2027 r. Rozdziały: 01 PESTEL, 02 Scenariusze, 03 Analiza atrakcyjności (Porter). Co tydzień dochodzą kolejne tematy, więc nic nie może zakładać stałej liczby rozdziałów.

## Pliki
- `sinsay-czarnogora.html`: wynik do oddania. Jeden plik, wszystko w środku (CSS, JS, SVG, czcionki jako base64). **Nie edytować ręcznie**, powstaje z `_src/`.
- `_src/`: źródła.
  - `build.py`: składa wynik (`python _src/build.py`). Tylko biblioteka standardowa.
  - `shell.html`: szkielet ze znacznikami wstawień.
  - `css/`, `js/`: `core.*` wspólne, potem jeden plik na rozdział.
  - `views/`: jeden plik HTML na widok (`home.html`, `pestel.html`, `scenariusze.html`, `atrakcyjnosc.html`).
  - `dane/`: notatki z danymi i źródłami do rozdziałów (wejście dla budujących, nie trafia do wyniku).
- `sinsay-pestel.html`: wersja sprzed panelu. Zostaje nietknięta jako kopia.
- `fonts/`: Fontastique-PL / Fontastique (nagłówki, liczby), Geist 300/400/500/700 (tekst).
- `1_Analiza PESTEL/`, `2_Analiza atrakcyjności/`: materiały prowadzącego, tylko do odczytu.

## Wygląd (decyzje właściciela)
- Biel i czerń plus jeden akcent `--accent:#ff2e7e`. Żadnych nowych kolorów poza istniejącymi zmiennymi.
- Minimalistycznie i nieszablonowo. Bez kafelków i kart typowych dla AI, bez nadtytułów i podtytułów, bez emoji.
- Tytuły w jednej linii, bez brzydko łamanych linii. Tytuły sekcji w jednym rozmiarze.
- Płynne animacje przy scrollu i przy przełączaniu, animowane transformacjami i przezroczystością. Grafiki wektorowe (SVG rysowane w JS) zamiast samych liczb.
- Telefon jest równie ważny jak komputer: sprawdzać szerokość 390 px. Tabele zamieniają się w rozpisane wiersze.
- Nowe rzeczy budować z istniejących komponentów (tytuł sekcji, wstęp, wniosek-cytat, wiersze z danymi, wykresy, karta przypisu) i w stylu hero oraz czarnego pasa.
- Szanować `prefers-reduced-motion`.

## Treść
- Język polski, zwięźle, liczby z jednostką i rokiem.
- Każda dana ma źródło w przypisie. Lista źródeł na końcu rozdziału, identyfikatory z przedrostkiem rozdziału.
- Gdy danych nie ma, wpisać „bd.” (wymóg prowadzącego). Niczego nie zmyślać.
- Oceny własne (punkty, wagi, prawdopodobieństwa, + / ± / −) oznaczać na stronie jako ocenę własną.
- Prowadzący chce trendów: dane z kilku lat, nie pojedynczy punkt.

## Kod ma być przyjemny do czytania (decyzja właściciela)
Właściciel otwiera pliki w edytorze i chce je czytać. Dotyczy źródeł w `_src/` i wyniku `sinsay-czarnogora.html`.
- Bez minifikacji i bez upychania reguł w jednej linii. `build.py` niczego nie ściska.
- CSS: jedna deklaracja na linię, wcięcie 2 spacje, pusta linia między regułami, zmienne w `:root` każda w swojej linii i pogrupowane (kolory, czcionki, wymiary, ruch).
- HTML: wcięcia według zagnieżdżenia, jeden element blokowy na linię, długie akapity łamane, atrybuty długich znaczników w osobnych liniach.
- JS: pełne, znaczące nazwy zamiast jednoliterowych, jedna instrukcja na linię, funkcje zamiast długich wyrażeń łańcuchowych.
- Każdy większy blok zaczyna się czytelnym nagłówkiem-komentarzem po polsku (np. `/* ===== Pasek nawigacji ===== */`, `<!-- ===== Rozdział 01: PESTEL ===== -->`). Komentarz przy rzeczach nieoczywistych mówi, po co to jest.
- Ciężkie bloki (czcionki base64, ścieżki konturu mapy, dane wykresów) są wydzielone, opisane komentarzem i nie przeplatają się z kodem pisanym ręcznie. W wyniku trafiają tam, gdzie nie zasłaniają czytania, jeśli da się to zrobić bez mignięcia czcionek.

## Technika
- Strona musi działać po otwarciu z dysku (`file://`) i bez internetu: bez `fetch`, bez modułów ES, bez zewnętrznych bibliotek i CDN.
- Rozdziały są w rejestrze (tablica w JS): numer, nazwa, jedno zdanie, wynik, warstwa mapy na stronie głównej. Nowy rozdział to wpis w rejestrze plus pliki widoku.
- Przełączanie widoków bez przeładowania, adres w hashu (`#/pestel`), z działającym przyciskiem wstecz. Kotwice wewnątrz rozdziału nie mogą psuć routingu.
- Po każdej zmianie: `python _src/build.py`, potem jeden lub dwa zrzuty ekranu w Chrome headless (1440 px i 390 px) i sprawdzenie konsoli.
