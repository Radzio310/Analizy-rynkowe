# HANDOFF: Sinsay w Czarnogórze, panel analiz

Stan na 27.11.2026, ok. 13:20. Zasady projektu i struktura plików są w `CLAUDE.md`.

## Co jest zrobione
- `sinsay-czarnogora.html` (ok. 990 KB, jeden plik z czcionkami): panel z czterema widokami, składany przez `python _src/build.py` ze źródeł w `_src/`. Wyniku nie edytować ręcznie.
- Strona główna: tytuł i lista rozdziałów po lewej, mapa Czarnogóry po prawej; wybrany rozdział zmienia warstwę mapy. Rejestr rozdziałów w `_src/js/registry.js`, układ mieści 3–8 pozycji.
- 01 PESTEL: przeniesiony w całości ze starej strony. Tabela „Scenariusze pierwszego sezonu” zastąpiona przejściem do rozdziału 02.
- 02 Scenariusze: metoda stanów otoczenia, 4 scenariusze, 20 trendów w 6 sferach, przełącznik przerysowujący cały widok, sekcja „Metoda” z uzasadnieniem rodzaju, modelu i liczby. Dane: `_src/dane/scenariusze.md`.
- 03 Atrakcyjność: krzyż pięciu sił, tablica 15 kryteriów z suwakami (ocena własna 86/150), tablica firm, mapa grup strategicznych. Dane: `_src/dane/porter.md`.
- Kod przeformatowany na czytelny. `sinsay-pestel.html` to nietknięta kopia sprzed panelu.

## Poprawki po przeglądzie krytycznym (zrobione, zgłoszone przez agenta)
- Jeden rozmiar tytułów sekcji we wszystkich rozdziałach: zmienna `--sec-title-size` w `css/core.css` (ok. 74 px na komputerze, ok. 32 px w 390 px). Skrócone tytuły: „Otoczenie społeczne” (było „społeczno-kulturowe”) i „Ocena atrakcyjności” (było „Schemat oceny atrakcyjności sektora”).
- Strona główna: podpisy warstw mapy z marginesem, na telefonie pod mapą; etykiety miast odsunięte od okręgów i brzegu.
- Atrakcyjność na 390 px: krzyż mieści „Nabywcy”, czytelne osie wykresu udziałów, dok na całą szerokość.
- Pasek górny ma pełne białe tło. Opis rozdziału 02 poprawiony (cztery scenariusze, lata 2027–2029). „Ocena własna” wszędzie poza suwakami. Literówki, marginesy, długie linie w kodzie.
- Sprawdzone automatycznie: build, czysta konsola w 4 widokach, zrzuty map i Atrakcyjności. Nie obejrzane na zrzucie: „Pozostałe rozdziały” po ostatniej zmianie (zmiana `.row::before` dotyczy też listy w hero PESTEL).

## Otwarte
- Mapa w hero rozdziału PESTEL: podpis „Radanovići” dotyka brzegu. Wykresy 720 px w PESTEL i Scenariuszach mają na telefonie drobne osie (poprawiony tylko wykres udziałów w Atrakcyjności).
- Wydajność na słabszych telefonach (wdrożono tylko puls stolicy w PESTEL): zatrzymywać animacje i timery poza ekranem i w ukrytych widokach, scalać zdarzenia scroll i ruch suwaków do jednej klatki, odciążyć wejście tarczy 1000 kropek.
- Porter: udziały rynkowe i liczby sklepów konkurentów to „bd.”; listy najemców galerii ze słabych źródeł.
- Scenariusze: metoda opisana za trzema opracowaniami, nie za samym podręcznikiem Gierszewskiej i Romanowskiej. Porównać kroki z książką.
- PESTEL: PKB per capita PPP, Gini i DNB porównać z Bankiem Światowym.

## Decyzje właściciela
- Mapa-scena jako strona główna, rozdziałów będzie więcej (co tydzień nowy temat).
- 4 scenariusze stanów otoczenia; krzyż Portera na żywo z suwakami; jeden plik HTML.
- Kod czytelny, bez minifikacji. Bez zamykania procesów na komputerze bez prośby.

## Co sprawdzić na telefonie
- Przełączanie rozdziałów (arkusz od dołu), pinezki na mapie, płynność animacji.
- Scenariusze: przełącznik 2×2, drganie strun, czytelność mapy.
- Atrakcyjność: suwaki pod palcem, przyklejony dok, czytelność krzyża.
