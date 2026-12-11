# HANDOFF: Sinsay w Czarnogórze, panel analiz

Stan na 11.12.2026. Zasady projektu i struktura plików są w `CLAUDE.md`.

## Co jest zrobione
- `sinsay-czarnogora.html` (ok. 1,04 MB, jeden plik z czcionkami): strona główna z mapą i trzy rozdziały. Składa się przez `python _src/build.py` ze źródeł w `_src/`. Wyniku nie edytować ręcznie. Zmiany nie są commitowane (repozytorium git istnieje).
- 01 PESTEL, 02 Scenariusze (4 stany otoczenia, 20 trendów): bez zmian merytorycznych od 27.11.
- 03 Atrakcyjność, przebudowana 11.12 pod polecenie zaliczeniowe („analiza wg Portera oraz jedna mapa grup strategicznych wg przykładów, bez punktowej oceny ze s. 213”):
  - usunięta tablica Z.10, suwaki i wynik 86/150 ze wszystkich miejsc (sprawdzone wyszukiwaniem w wyniku: 0 trafień);
  - werdykt to profil pięciu sił: nowi konkurenci średnia, substytuty średnia, dostawcy 2,4/5, nabywcy 2,25/5, rywalizacja średnia; hero „Tak, w skromnej skali.”;
  - mapa grup strategicznych (rys. Z.3): osie cena produktów × szerokość asortymentu w skali 0–5, 18 punktów firm a–r, siedem kół, przypięty pas budujący mapę krokami 4–10 Załącznika 4, karta grupy z oceną z kroku 9;
  - Tablica Z.9 z przychodami czterech spółek 2024–2025 (Inditex Montenegro, BDS.ME, Fashion Company, Donator), udziały „bd.”;
  - korekty faktów: Inditex działa przez spółkę-córkę; New Yorker jest już w Bijelo Polje i Radanovićiach.
- Dane: `_src/dane/porter.md`, `_src/dane/mapa-grup.md` (źródła MAPA-S1..S18), `_src/dane/scenariusze.md`.
- Płynność: animacje i timery stoją poza ekranem i w ukrytych widokach (`P.watchVisible`, `P.isOnScreen` w `js/core.js`), scroll scalany do jednej klatki.

## Otwarte
- Mapa grup: koło 1A (Zara, Mango) nie obejmuje swoich punktów, bo jest małe (2 sklepy) i stoi między nimi. Do decyzji: większe koło, elipsa albo przesunięcie.
- Mapa grup: tor przewijania ok. 5 ekranów (`55vh` na krok); tablica firm na telefonie ok. 4300 px, do zwinięcia w `<details>`.
- Rozdziału 03 po przebudowie nie przeglądał krytyk. Do sprawdzenia znaczniki ocena własna / szacunek własny w kartach grup.
- Słabe dane: ceny i liczba działów to ocena własna (koszyka cen nie zmierzono), liczby sklepów z katalogu firm i list galerii, tożsamość BDS.ME i Donator nieznana, sklepy New Yorkera bez potwierdzenia na stronie marki.
- Scenariusze: metoda opisana za trzema opracowaniami, nie za podręcznikiem Gierszewskiej i Romanowskiej.
- PESTEL: PKB per capita PPP, Gini i DNB porównać z Bankiem Światowym; drobne osie wykresów na telefonie.
- `prefers-reduced-motion` niesprawdzone w przeglądarce po zmianach płynności.

## Decyzje właściciela
- Mapa-scena jako strona główna, rozdziałów będzie więcej (co tydzień nowy temat).
- 4 scenariusze stanów otoczenia. Porter bez oceny punktowej. Jedna mapa grup: cena × szerokość asortymentu, budowana krok po kroku.
- Wielkość kół: prawdziwe udziały, a gdy ich brak, liczba sklepów opisana jako szacunek własny.
- Jeden plik HTML, kod czytelny, bez minifikacji. Bez zamykania procesów na komputerze bez prośby.

## Co sprawdzić na telefonie
- Mapa grup: przypięta scena w Safari (chowający się pasek), przewijanie karty grupy, czytelność liter a–r.
- Krzyż pięciu sił i hero rozdziału 03 po przebudowie.
- Przełączanie rozdziałów, pinezki na mapie, płynność w Scenariuszach.
