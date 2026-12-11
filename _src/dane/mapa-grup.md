# Mapa grup strategicznych: handel detaliczny odzieżą w Czarnogórze

Notatka z treścią do widoku (Załącznik 4, rys. Z.3). Stan na 11.12.2026. Uzupełnia `porter.md` (nie powtarza listy graczy i źródeł PORT-S1..S29).
Znaczniki: **[Z]** dana ze źródła, **[S]** szacunek własny z danych [Z], **[O]** ocena własna, **bd.** brak danych. Przedrostek źródeł: MAPA-S.
Rachunki: skrypt `mapa.py` (scratchpad sesji, wyniki wklejone poniżej; do skopiowania do `_src/dane/` jeśli ma zostać).

## Skrót wyniku

- Po raz pierwszy są **prawdziwe przychody** czterech operatorów (2024 i 2025), z rejestru sprawozdań finansowych w zestawieniu Top 100 firm CG [Z, MAPA-S1]. Udziałów w rynku nadal brak (brak mianownika 2024-25).
- Koła grup: przychody znamy tylko dla 4 podmiotów i nie da się ich jednoznacznie przypisać do grup, więc koła = **liczba sklepów** (szacunek własny), a przychody służą jako kontrola. Różnica między miarami jest duża (sekcja 4), trzeba ją pokazać na stronie.
- Sinsay (1,0; 3,5) stoi na lewo od obszaru korzyści, w luce: tanio i szeroko. Zara jest jedyną marką w obszarze.

## 1. Dlaczego para „cena produktów × szerokość asortymentu” [O]

Wzór prowadzącej każe wziąć kryteria najsilniej różnicujące strategie (tablica 3.4 / załącznik 8) i przytacza przykład „cena produktów × szerokość asortymentu”. Uzasadnienie dla CG:
- Cena: sektor rozciąga się od platform azjatyckich i odzieży używanej po Hugo Boss i Bogner; cena jest też głównym polem walki o klienta z mniejszych miast, gdzie siła nabywcza jest niższa (B2 w `porter.md`), oraz o turystów (B3).
- Szerokość asortymentu: rynek ma ok. 623 tys. mieszkańców i bardzo wysoką sezonowość turystyczną (95,8% noclegów cudzoziemców [Z, PORT-S6]). Sklep, który obsłuży całą rodzinę (damska, męska, dziecięca, dom), dociera do wielu segmentów jednocześnie, bo skala małego rynku nie pozwala utrzymać wielu wąskich sklepów. To odpowiada przykładowi z podręcznika (korzystna cena + wiele segmentów).
- Obie osie da się zmierzyć z zewnątrz (ceny w sklepach online, liczba działów), bez danych wewnętrznych firm, których w CG nie ma.
- Odrzucone: „zasięg geograficzny” (prawie wszyscy w Podgoricy, mała zmienność), „jakość” (brak mierzalnej miary), „model własności” (franczyza/własna sieć: wynik jest raczej bariera niż strategia).

## 2. Definicja skal 0-5 (progi mierzalne)

Wartość 0 w początku układu oznacza najniższą wartość występującą w sektorze, jak w przykładzie.

**Oś pozioma: cena produktów.** Wskaźnik K = mediana cen jednostkowych koszyka 4 pozycji (podstawowy T-shirt bawełniany, jeansy damskie, sukienka letnia, kurtka lub bluza) w EUR z regionalnego sklepu online marki (ME, a gdy go nie ma: HR lub RS w EUR; dla Zary istnieje zara.com/me). Cena z dnia pomiaru, bez promocji.

| Ocena | K (EUR) |
|---|---|
| 0 | do 10 |
| 1 | 10-18 |
| 2 | 18-27 |
| 3 | 27-38 |
| 4 | 38-60 |
| 5 | powyżej 60 |

Połówki oznaczają położenie w środku progu lub na styku. Kotwice progów (źródło wtórne, średnie ceny pozycji w Europie): H&M ok. 26,2 EUR, Zara ok. 35,9 EUR, Mango ok. 39,8 EUR [Z, MAPA-S2]. Wynika z nich: H&M 2, Zara 3, Mango 4 (na granicy 3/4).
**Ceny w koszyku nie zostały zmierzone** (sklepy online zwracają 403 dla automatu; Sinsay, Zara nie udostępniły cen). Punkty cenowe poniżej to **ocena własna [O]** oparta na kotwicach i pozycjonowaniu marek. Do zrobienia przy uzupełnianiu: 4 ceny x 18 marek (ok. godzina ręcznej pracy), wpisać K w tabelę.

**Oś pionowa: szerokość asortymentu.** Liczba działów obsługiwanych przez markę z listy 10: (1) odzież damska, (2) męska, (3) dziecięca 4-14, (4) niemowlęca, (5) obuwie, (6) bielizna i odzież domowa, (7) odzież i sprzęt sportowy, (8) akcesoria (torby, biżuteria, paski), (9) dom i tekstylia, (10) kosmetyki i perfumy. Dział liczy się, gdy ma osobną kategorię w menu sklepu online marki. Ocena = liczba działów / 2 (0 działów = 0, 10 działów = 5). Sprawdzone skryptem: wszystkie punkty zgodne z liczbą działów.
Liczby działów są **oceną własną [O]** z wiedzy o formatach marek i listingów; nie weryfikowane na stronach (poza Sinsay, gdzie potwierdzone są działy 1, 2, 3, 8, 9 [Z, PORT-S4]).

## 3. Tabela firm (18 + Sinsay)

x = cena, y = asortyment, oba [O] według skal z sekcji 2. „Sklepy w CG" z katalogów (planplus, lokalizatory marek) lub komunikatów galerii; liczba sklepów poza Podgoricą często **bd.** Operator: tylko tam, gdzie znaleziony.

| Lp. | Firma / marka | x cena | y asort. (działy) | Sklepy w CG | Operator | Źródło |
|---|---|---|---|---|---|---|
| 1 | Zara (Inditex) | 3,0 | 4,0 (8) | 1 (BIG Fashion, 2 400+ m2, 2 piętra, odnowiony 4.09.2025) | Inditex Montenegro (spółka-córka Inditex; wcześniej franczyza Delta Sport, dane SeeNews nieaktualne) | PORT-S11; MAPA-S3, S4 |
| 2 | Mango | 4,0 | 3,0 (6) | 1 (BIG Fashion) | bd. | MAPA-S5, PORT-S15 |
| 3 | Bershka (Inditex) | 2,5 | 3,0 (6) | 1 (Cetinjski put) | Inditex Montenegro | MAPA-S6 |
| 4 | Pull&Bear (Inditex) | 2,5 | 2,5 (5) | 1 (Cetinjski put) | Inditex Montenegro | MAPA-S7 |
| 5 | Stradivarius (Inditex) | 2,5 | 2,0 (4) | 1 (katalog) | Inditex Montenegro | MAPA-S7 |
| 6 | New Yorker | 1,5 | 2,0 (4) | 3 (Podgorica Cetinjski put, Radanovići, Bijelo Polje) | bd. | MAPA-S8, S9 |
| 7 | Piazza Italia | 2,0 | 3,0 (6) | 1 (Cetinjski put) | bd. | MAPA-S10 |
| 8 | Fashion&Friends (multimarki) | 3,5 | 2,0 (4) | co najmniej 4 (2 w Podgoricy, Budva, Kotor) | Fashion Company | MAPA-S11 |
| 9 | Monsoon | 3,0 | 1,5 (3) | 1 | bd. | MAPA-S10 |
| 10 | Sport Vision | 3,0 | 2,5 (5) | ok. 8 (wpisy katalogu: Podgorica x2, Budva, Nikšić, Herceg Novi, Tivat, Kotor, Ulcinj/Igalo; niezweryfikowane lokalizatorem) | bd. (hipoteza: BDS.ME, patrz sekcja 4) | MAPA-S12 |
| 11 | Intersport | 3,0 | 2,5 (5) | 3 (Podgorica, Nikšić, Ulcinj) | bd. | MAPA-S12 |
| 12 | Beosport | 3,0 | 2,5 (5) | co najmniej 1 (BIG Fashion) | bd. | MAPA-S13 |
| 13 | Nike (sklepy partnerskie) | 4,0 | 2,5 (5) | 2 (Delta City, Outlet Extra Retail Park) | partner (bd. nazwa) | MAPA-S14 |
| 14 | City Moda Kids (dzieci) | 3,0 | 2,0 (4) | 1 (Cetinjski put) | bd. | MAPA-S13, S15 |
| 15 | Hugo Boss (reprezentant premium) | 5,0 | 2,5 (5) | 1 | bd. | MAPA-S15, PORT-S19 |
| 16 | Lokalne butiki multimarkowe (klaster) | 3,0 | 2,0 (4) | co najmniej 25 (tylko 1. strona katalogu damskiego Podgorica; łącznie bd.) | właściciele lokalni | MAPA-S15 |
| 17 | Platformy: Temu, AliExpress (Shein bez potwierdzenia) | 0,5 | 5,0 (10) | 0 (online) | zagraniczni | PORT-S8, S28 |
| 18 | Odzież używana | 0,5 | 2,5 (5) | bd. | bd. | porter.md, sekcja A (brak danych o skali) |
| | **Sinsay (LPP), planowany 2027** | 1,0 | 3,5 (7; potwierdzone 5) | 0, plan: 5 (Bijelo Polje, Podgorica, Ulcinj, Tuzi, Radanovići), docelowo ok. 10; online ok. rok po starcie | LPP, własna sieć | PORT-S4 |

Uwaga ważna dla Sinsay: New Yorker ma już sklepy w **Radanovićiach i Bijelo Polje** (dwie z pięciu lokalizacji Sinsay) [Z, MAPA-S8]. Wniosek z pierwszych dwóch lokalizacji: sieci międzynarodowe nie są w Czarnogórze wyłącznie w Podgoricy, co koryguje tezę z `porter.md` o północy bez sieci. Status: ze strony katalogu, nie zweryfikowany lokalizatorem marki.

## 4. Udziały i przychody: co udało się znaleźć

Mianownik rynku: Monstat 2023, odzież ok. 86,6 mln EUR i obuwie ok. 101,0 mln EUR, razem ok. 187,7 mln EUR [S, z PORT-S1]. Dla 2024 i 2025: **bd.**

Przychody podmiotów 2024 i 2025 (sprawozdania roczne złożone do Uprava prihoda i carina; zestawienie Top 100 firm CG wg przychodów, aktualizacja 6.12.2026) [Z, MAPA-S1]:

| Podmiot (działalność wg rejestru) | 2024, mln EUR | 2025, mln EUR | Zmiana | Udział w sumie czterech, 2025 |
|---|---|---|---|---|
| Inditex Montenegro (detal odzieży) | 37,5 | 39,9 | +6,4% | 28,4% |
| BDS.ME (detal obuwia i wyrobów skórzanych), 333 zatr. | 35,5 | 40,2 | +13,2% | 28,6% |
| Fashion Company (hurt odzieży i obuwia; operator Fashion&Friends i, od 2024, przejmowanej Sportiny), 150 zatr. | 25,7 | 30,7 | +19,5% | 21,9% |
| Donator (detal odzieży), 339 zatr. | 27,8 | 29,7 | +6,8% | 21,1% |
| **Suma czterech** | **126,5** | **140,5** | **+11,1%** | 100% |

Po czym nie wolno wnioskować (słabości):
- **Udział w rynku nie jest policzony.** Monstat 2023 vs przychody 2024 to inne lata; nie wiadomo, czy obrót Monstatu jest z VAT, a przychód spółki bez VAT. Wskaźnik poglądowy: Inditex 2024 / odzież Monstat 2023 = 43% [S, tylko orientacja]; suma czterech 2024 / (odzież+obuwie 2023) = 67% [S, orientacja]. Nie podawać jako „udział", tylko jako rząd wielkości: Inditex ma największy lub współnajwiększy przychód.
- **Tożsamość Donator i BDS.ME: bd.** Nie znaleziono marek ani sklepów. Hipoteza [O]: BDS.ME to operator sportowo-obuwniczy (profil BDS.rs w Serbii jest powiązany z Sport Vision [MAPA-S16]); do sprawdzenia w CRPS lub na stronie spółki. Donator: żadnego tropu.
- Fashion Company to hurt (przychód może obejmować sprzedaż do własnych sklepów i partnerów), nie sam detal.
- W Top 100 brak (nie znaczy: brak przychodów) Sportiny, Beosport, Intersport, Pepco, Delta: mniejsze niż próg listy (próg bd.). Sportina CG miała w 2023 stratę 42 tys. EUR [Z, MAPA-S17]; Sportina w całym regionie ok. 60 mln EUR przychodu 2023, strata ok. 8 mln EUR, nie jest to dana CG.
- Dla wartości 2023 przychodów i serii dłuższej niż 2024-25: **bd.** (prowadzący chce trendów; mamy dwa punkty). Szukać w IRMS (irms.tax.gov.me) po nazwie spółki.

**Przybliżenie: liczba sklepów** (szacunek własny, tylko sieci z udokumentowanym sklepem w CG; klaster butików i sklepy w kilku sieciach premium liczone osobno):

| Grupa | Sklepy | Udział w 36 | Promień względny (sqrt) |
|---|---|---|---|
| 1A Zara, Mango | 2 | 5,6% | 0,24 |
| 1B Bershka, Pull&Bear, Stradivarius, New Yorker, Piazza Italia | 7 | 19,4% | 0,44 |
| 2 Sport (Sport Vision, Intersport, Beosport, Nike) | 14 | 38,9% | 0,62 |
| 3 Multimarki i dzieci (F&F, Monsoon, City Moda Kids) | 6 | 16,7% | 0,41 |
| 4 Premium (Boss, Bogner, Gant, Diesel, Napapijri, Max Mara, Zegna) | 7 | 19,4% | 0,44 |
| 5 Platformy online | 0 sklepów | bd. | rysować kołem przerywanym, bez skali |
| 6 Odzież używana | bd. | bd. | j.w. |

Koła rysować z powierzchnią proporcjonalną do udziału (promień ~ pierwiastek). **Rozjazd z przychodami:** 4 marki Inditex to 4 z 36 sklepów (11%), a Inditex Montenegro to ok. 30% przychodów czterech znanych podmiotów w 2024 (29,6%). Liczba sklepów zaniża duże formaty (Zara 2 400+ m2) i zawyża małe. Na stronie pokazać to jednym zdaniem pod mapą i dodać w karcie grupy 1A/1B przychód Inditex Montenegro jako dane z rejestru. Lokalne butiki (≥25 sklepów) są poza skalą kół (rozproszone, brak danych o przychodach), narysować jako chmurę kropek.

Alternatywa, jeśli właściciel woli koła na przychodach: tylko grupa Inditex (1A+1B bez Mango, New Yorker, Piazza) ma przychód 37,5 mln EUR (2024); pozostałe koła byłyby bd. Nie rekomenduję.

## 5. Grupy strategiczne

Środki grup (średnia punktów), skrypt:

| Grupa | Skład | Środek (cena; asort.) |
|---|---|---|
| 1A Szeroka moda, średnia-wyższa cena | Zara, Mango | 3,5; 3,5 |
| 1B Młodzieżowe fast fashion, węższe | Bershka, Pull&Bear, Stradivarius, New Yorker, Piazza Italia | 2,2; 2,5 |
| 2 Sport | Sport Vision, Intersport, Beosport, Nike | 3,25; 2,5 |
| 3 Multimarki i dzieci | Fashion&Friends, Monsoon, City Moda Kids, butiki lokalne | 3,1; 1,9 |
| 4 Premium | Hugo Boss (+6 marek premium bez punktów) | 5,0; 2,5 |
| 5 Platformy | Temu, AliExpress | 0,5; 5,0 |
| 6 Odzież używana | | 0,5; 2,5 |

Inditex występuje w dwóch grupach (Zara w 1A, trzy młodzieżowe marki w 1B): jedna spółka, dwie strategie. Grupy 2 i 3 częściowo się nakładają (odległość środków 0,65): koła zachodzą na siebie, to prawdziwy obraz, nie błąd.

## 6. Obszar korzyści strategicznych i bariera mobilności [O]

**Obszar korzyści:** cena 1,5-3,5 i asortyment 3,5-5,0 (prostokąt w górnej części osi, od środka w lewo, jak kreskowany prostokąt na wzorze, tu przesunięty w stronę niższej ceny).
Uzasadnienie: (a) mały rynek (623 tys. mieszkańców) i dwa najważniejsze segmenty, mieszkańcy Podgoricy i turyści, kupują w sklepie, który obsłuży wszystkich naraz; (b) ceny powyżej ok. 38 EUR za pozycję (ocena 4+) ograniczają się do niszy (Boss, Mango, Nike), bo siła nabywcza mniejszych miast jest niższa (B2); (c) ceny poniżej ok. 18 EUR (ocena 1,5) w praktyce są terenem platform i odzieży używanej, gdzie sieć stacjonarna ma wąskie marże. Potwierdzenie pośrednie: jedyny pewny lider przychodowy w odzieży (Inditex Montenegro, 37,5 mln EUR) stoi w tym obszarze flagowym formatem Zary.
**Granica dolna jest sporna:** Sinsay (cena 1,0) wypada o 0,5 na lewo od obszaru. Błąd pomiaru oceny ceny to co najmniej +/-0,5, więc Sinsay leży na krawędzi. Nie przesuwałem granicy, żeby to ukryć; wniosek: Sinsay wchodzi na skraj obszaru.

**Bariera mobilności wewnątrzsektorowej:** prosta y = 4,0 - 0,75 x (od punktu 0; 4,0 do 5,3; 0), odcina dolny lewy róg (tanio i wąsko).
Uzasadnienie: dotarcie do szerokiego asortymentu przy średniej-niskiej cenie wymaga (1) skali zakupów i własnego łańcucha dostaw (Inditex, LPP) albo franczyzy; (2) dużej powierzchni (Zara 2 400+ m2; nowoczesna powierzchnia Podgoricy to ok. 88 000 m2 [Z, PORT-S10], najlepsze lokale w galeriach obsadzone); (3) kapitału na zapasy i kanału online (e-commerce 6,4% rynku, prognoza 9,6% w 2028 [Z, PORT-S8]). Kto jest tani i wąski (New Yorker, Stradivarius, odzież używana, Monsoon), nie przejdzie jej organicznie.
Wynik skryptu: poniżej linii są New Yorker, Stradivarius, Monsoon, odzież używana; powyżej: pozostałe, w tym Sinsay (granica y=3,25, Sinsay 3,5).
Platformy online stoją powyżej linii i obchodzą barierę przez brak sklepów, ale nie mają zaufania (płatność przy odbiorze, spór o zwroty [Z, PORT-S28]).

## 7. Ocena pozycji każdej grupy (pytania z kroku 9)

Skala zagrożenia: małe/średnie/duże [O].

**1A Zara, Mango (3,5; 3,5; 5,6% sklepów, Inditex Montenegro 37,5 mln EUR 2024).** W obszarze: Zara tak, Mango na skraju. Udział: największy przychód wśród znanych (ok. 30% sumy czterech). Bariery wejścia: marka, kapitał, powierzchnia flagowa 2 400+ m2, własna spółka. Zagrożenie od innych grup: średnie (od 1B przy niższej cenie, od Sinsay przy dzieciach i domu). Bariery symetryczne? Nie: od 1B do 1A trzeba podnieść asortyment i zbudować flagowy sklep (drogo), od 1A do 1B wystarczy otworzyć marki niższej ceny (tanio; Inditex już to ma). Ruch: stabilnie, rozbudowa online i odnowień (Zara 2025).

**1B Bershka, Pull&Bear, Stradivarius, New Yorker, Piazza Italia (2,2; 2,5; 19,4% sklepów).** Poza obszarem, bliżej bariery (New Yorker i Stradivarius poniżej). Udział średni, rozproszony między cztery spółki. Bariery wejścia: średnie (lokal w galerii, sieć dostaw). Zagrożenie: **duże** ze strony Sinsay (najbliższa grupa, odległość 1,56) i platform. Bariery asymetryczne: Inditex może wejść do dowolnej pozycji bez trudu; New Yorker i Piazza nie. Ruch: do 2030 zwężanie pod presją Sinsay i platform, albo ucieczka w górę asortymentu (dom, dzieci).

**2 Sport: Sport Vision, Intersport, Beosport, Nike (3,25; 2,5; 38,9% sklepów).** Poza obszarem, powyżej bariery. Udział duży według sklepów (ok. 14 punktów), a według przychodów BDS.ME (jeśli to Sport Vision) ok. 28% sumy czterech [hipoteza]. Bariery wejścia: kontrakty z markami (Nike, Adidas; często partnerstwo), niska powtarzalność oferty (sprzęt, buty). Chroniona bardziej niż moda. Zagrożenie od innych grup: małe do średniego (Zara/Sinsay nie sprzedają sprzętu i marek sportowych; wchodzą w basic sportowe). Bariery symetryczne: nie; moda nie wejdzie w sport bez marek, a sport może dołożyć modę (Nike 2,5 -> 3,5 niewielkim kosztem). Ruch: wzrost, sport lifestyle.

**3 Multimarki i dzieci: Fashion&Friends, Monsoon, City Moda Kids, butiki (3,1; 1,9; 16,7% sklepów).** Poza obszarem, ale powyżej bariery (poza Monsoon). Udział umiarkowany (Fashion Company 30,7 mln EUR 2025, +19,5%, jedyna grupa z rosnącym przychodem o dwucyfrowej dynamice; to hurt, więc ostrożnie). Bariery wejścia: dostęp do marek i lokale w ścisłym centrum; niskie dla butików. Zagrożenie: średnie (od 1A i Sinsay w dzieciach: Sinsay ma dział dziecięcy [Z, PORT-S4]). Bariery asymetryczne: butiki bardzo łatwo wchodzą i wychodzą, sieci multimarkowe wymagają kapitału. Ruch: konsolidacja (przejęcie Sportiny przez Fashion Company 2024 [Z, MAPA-S17]), butiki wygasają.

**4 Premium (5,0; 2,5; 19,4% sklepów).** Poza obszarem (cena powyżej 3,5). Udział niski w przychodach [O; bd.]. Bariery: marka, kontrakty, klienci o wysokich dochodach, turyści (Porto Montenegro). Zagrożenie od innych grup: małe (inny klient). Symetria: wysoka dla premium, brak jej dla innych (nie wejdą w luksus bez marki). Ruch: stabilnie, zależnie od turystyki.

**5 Platformy online (0,5; 5,0; online ok. 6,4% rynku).** Poza obszarem (cena poniżej 1,5), powyżej bariery. Udział: ok. 6,4% całego handlu online, odzież osobno bd. [Z, PORT-S8]. Bariery wejścia: prawie żadnych, ale VAT na przesyłki do 75 EUR od 1.01.2025 [Z, PORT-S28] osłabia przewagę. Zagrożenie dla Sinsay: **duże**, bo najbliższy klient cenowy. Symetria: nie (platformy zmieniają pozycję jednym kliknięciem; sieci stacjonarne nie). Ruch: rośnie e-commerce do 9,6% w 2028 [Z, PORT-S8]; ceny rosną po VAT.

**6 Odzież używana (0,5; 2,5).** Poza obszarem, poniżej bariery. Udział: bd. Bariery: niskie. Zagrożenie dla Sinsay: średnie (ta sama cena, inny wybór). Symetria: nie dotyczy (brak skali). Ruch: bd.

**Sinsay (1,0; 3,5), planowany.** Poza obszarem o 0,5 (granica), ale nad barierą. Nie ma udziału (0%). Bariery wejścia chroniące go po wejściu: własny łańcuch LPP i szeroka oferta (5 działów potwierdzonych), czego nie ma żadna tania marka stacjonarna poza New Yorker i Piazza Italia w węższym zakresie. Szanse: luka cenowa 1,0-1,5 przy asortymencie 3,5 (dziś jest tam tylko odzież używana i platformy); lokalizacje poza Podgoricą. Zagrożenia: odpowiedź grupy 1B (obniżki Bershka, Pull&Bear, New Yorker w tych samych miastach), presja platform, brak zmierzonych cen własnych (punkt jest oceną).

## 8. Krok 10: czy Sinsay ma zawsze tych samych sąsiadów?

Najbliżsi (odległość euklidesowa na mapie, skrypt): Piazza Italia 1,12, odzież używana 1,12, Bershka 1,58, New Yorker 1,58, platformy 1,58, Pull&Bear 1,80, Zara 2,06. Przy każdej rozsądnej zmianie progów cenowych o +/-0,5 sąsiedzi 1B (Bershka, Piazza Italia, New Yorker) i platformy zostają w czołówce. Wniosek: **główni konkurenci Sinsay to grupa 1B i platformy/odzież używana**, nie Zara i sport. Zara staje się sąsiadem tylko przy rozszerzeniu asortymentu Sinsay do 4,0+.

## 9. Mapa „za kilka lat” (ok. 2030) i ruch grup [O]

| Grupa / firma | 2026 | ok. 2030 | Powód |
|---|---|---|---|
| Sinsay | brak | (1,5; 4,0), 10 sklepów, online od ok. 2028 | rozszerzenie oferty, wzrost kosztów i cen; wchodzi do obszaru korzyści [PORT-S4] |
| 1B | (2,2; 2,5) | (2,2; 2,3) | presja Sinsay; New Yorker i Stradivarius coraz bliżej bariery |
| 1A | (3,5; 3,5) | (3,5; 3,8) | rozbudowa BIG Fashion o 17 000+ m2 [Z, PORT-S23], Nikšić (grunt 2025) [Z, PORT-S26] |
| 2 Sport | (3,25; 2,5) | (3,25; 2,8) | poszerzenie o lifestyle |
| 3 | (3,1; 1,9) | rozpad, część butików wypada | konsolidacja, Sportina przejęta |
| 5 Platformy | (0,5; 5,0) | (1,0; 5,0) | VAT i wzrost kosztów wysyłki (cena w górę) |
| Bariera mobilności | y = 4,0 - 0,75x | przesuwa się w dół-w prawo (łatwiej) | e-commerce obniża bariery lokalu |

Możliwi nowi wchodzący: Pepco, LC Waikiki, H&M, Koton, DeFacto (**brak potwierdzenia sklepu w CG** w tej sesji, wyszukiwanie LC Waikiki i Pepco dla CG nie dało wyniku; Pepco otworzyło pierwsze sklepy w Macedonii Płn. w czerwcu 2026 [Z, MAPA-S18]). Ich wejście obsadziłoby ten sam region co Sinsay (tania moda szeroka).
Czynniki z PESTEL: wzrost realny obrotu detalicznego +4,1% (Q2 2026) [Z, PORT-S9]; udział odzieży w koszyku spadł z 4,3% (2017) do 3,0% (2023) [Z, PORT-S1]. Brak danych o prognozie odzieży: bd.
Wszystkie położenia 2030 to prognozy własne, bez modeli.

## 10. Zaktualizowana tablica Z.9

Zmiana względem `porter.md`: Inditex to spółka w CG z przychodem; Fashion Company, BDS.ME, Donator dodane z rejestru. Udziały w %: **bd.** (brak mianownika 2024-25); w kolumnach mln EUR przychodu.

| Lp. | Podmiot | 2023 | 2024, mln EUR | 2025, mln EUR | 2026 | Podstawa |
|---|---|---|---|---|---|---|
| 1 | BDS.ME (detal obuwia i wyrobów skórzanych, 333 zatr.); marki bd., hipoteza: sport | bd. | 35,5 | 40,2 | bd. | [Z, MAPA-S1] |
| 2 | Inditex Montenegro (Zara, Bershka, Pull&Bear, Stradivarius i in.) | bd. | 37,5 | 39,9 | bd. | [Z, MAPA-S1, S4] |
| 3 | Fashion Company (hurt; Fashion&Friends, Sportina) | bd. (grupa regionalna ok. 100 mln EUR [Z, MAPA-S17]) | 25,7 | 30,7 | bd. | [Z, MAPA-S1] |
| 4 | Donator (detal odzieży, 339 zatr.); marki bd. | bd. | 27,8 | 29,7 | bd. | [Z, MAPA-S1] |
| 5 | Mango, Tommy Hilfiger, New Yorker, Piazza Italia, Monsoon, Guess i inne sieci | bd. | bd. | bd. | bd. | sklepy z katalogów |
| 6 | Sport: Sport Vision, Intersport, Beosport, Nike | bd. | bd. | bd. | bd. | |
| 7 | Premium: Boss, Bogner, Gant, Diesel, Max Mara, Zegna | bd. | bd. | bd. | bd. | |
| | Pozostali (butiki, import, używana, online zagraniczny) | bd. | bd. | bd. | bd. | |
| | **Sinsay (LPP)** | 0 | 0 | 0 | 0 | plan 2027 [PORT-S4] |
| | **Suma czterech podmiotów 1-4** | bd. | **126,5** | **140,5** | bd. | [S] |

Wiersze 1-4 ustawione od największego przychodu 2025 (BDS.ME 40,2; Inditex 39,9; Fashion Company 30,7; Donator 29,7); w tablicy dać tę kolejność. Uwaga: kolejność 1 i 2 różni się od 2024 (Inditex 37,5 > BDS.ME 35,5).
Wzrost 2025/2024: BDS.ME +13,2%, Inditex +6,4%, Fashion Company +19,5%, Donator +6,8%, razem +11,1% [S]. Dla porównania realny wzrost obrotu detalicznego ogółem Q4 2025 +3,2% [Z, PORT-S5]: sektor odzieżowy z top-4 rośnie szybciej (nominalnie, więc nie wprost porównywalne).

Pozycja badanej firmy: Sinsay poza obecnym zestawieniem (udział 0%). Cel udziału po wejściu: bd.

## Rachunki (wynik skryptu)

Środki grup, udziały sklepów (suma 36), przychody (suma czterech 2024 126,5, 2025 140,5, +11,1%), Monstat odzież 86,6 i obuwie 101,0 mln EUR (razem 187,7), Inditex 2024 jako 43,3% obrotu odzieży Monstat 2023 (orientacyjnie), suma czterech jako 67,4% odzieży i obuwia 2023 (orientacyjnie), odległości od Sinsay, położenie względem prostej bariery i prostokąta obszaru: wszystkie liczby powyżej pochodzą z `mapa.py` uruchomionego 11.12.2026 (zgodność liczby działów z oceną asortymentu sprawdzona asercją).

## Czego nie znaleziono / dane słabe
- Udziały rynkowe: bd. (brak mianownika 2024-25; Euromonitor i Statista za paywallem lub zwracają 403).
- Przychody: tylko 4 podmioty i tylko 2024-25 (dwa punkty zamiast trendu); pozostałych brak (poniżej progu Top 100 lub niewyszukane w IRMS).
- Tożsamość Donator i BDS.ME: bd.; hipotezy oznaczone.
- Liczba sklepów: wpisy katalogu planplus (daty bd.), nie lokalizatory marek; Inditex w innych miastach i Mango: bd.; Sport Vision ok. 8 to liczba wpisów, nie potwierdzona.
- Ceny koszyka: niezmierzone (403 ze stron sklepów), osie cenowe są oceną własną; kotwice H&M/Zara/Mango z jednego źródła wtórnego, dane europejskie, nie CG.
- Liczba działów: ocena własna, niezweryfikowana na stronach marek (poza Sinsay).
- Franczyza Delta Sport (SeeNews) nieaktualna: dziś Inditex Montenegro jako spółka-córka; źródło: katalog biur Inditex (strona wskazuje Czarnogórę jako filię) i wpis w Top 100. Jednoznaczne potwierdzenie w CRPS: do zrobienia.
- Mapy punktów i kół nie zostały narysowane (poza zakresem tej notatki).

## Źródła (przedrostek MAPA)
- MAPA-S1 Top 100 firm Czarnogóry wg przychodów, sprawozdania 2025 (dane 2024 jako rok poprzedni), aktualizacja 6.12.2026, https://top-cg-firme.com/ (dane z IRMS, Uprava prihoda i carina, Monstat wg opisu metody)
- MAPA-S2 Porównanie cen H&M / Zara / Mango (średnie ceny w Europie, wtórne): https://www.apartstyle.com/post/zara-vs-h-and-m-uniqlo-shein-mango ; https://layersofbeauty.com/?p=3398 (dostęp 11.12.2026, wynik z wyszukiwania; niezweryfikowane u źródła)
- MAPA-S3 Inditex Montenegro, Svetog Petra Cetinjskog 120, Podgorica, https://www.planplus.rs/crna-gora/inditex-montenegro/83879 ; biura Inditex: https://www.zara.com/mk/mk/z-company-offices-corp18529.html
- MAPA-S4 Zara w BIG Fashion, 4.09.2025, https://www.bigcenters.rs/podgorica/en/events/zara-brings-a-new-shopping-experience-to-big-fashion-center-podgorica-in-step-with-fashion-trends/ (por. PORT-S11)
- MAPA-S5 BIG Fashion Podgorica, lista sklepów: https://www.bigcenters.rs/podgorica/en/stores/ (Mango, F&F, Skechers, Beosport, City Moda Kids, XYZ)
- MAPA-S6 Bershka Podgorica: https://www.planplus.rs/en/montenegro/bershka-fashion-clothing-accessories/66755
- MAPA-S7 Pull&Bear: https://www.planplus.rs/en/montenegro/pull-bear-fashion-clothing-accessories/66854 ; Stradivarius: https://www.planplus.rs/en/montenegro/stradivarius-fashion-clothing-accessories/66855
- MAPA-S8 New Yorker, wpisy w CG (Podgorica, Radanovići, Bijelo Polje): https://www.planplus.rs/crna-gora/new-yorker/66765
- MAPA-S9 Textilwirtschaft, New Yorker otwiera pierwszy sklep w Podgoricy (17.05.2010, 600 m2): https://www.textilwirtschaft.de/fashion-management/new-yorker-eroeffnet-ersten-store-in-montenegro-86703
- MAPA-S10 Katalog planplus, odzież damska/dziecięca Podgorica (Piazza Italia, Monsoon, Gant, Cortefiel i in.): https://www.planplus.rs/en/montenegro/podgorica/women-s-clothing ; https://www.planplus.rs/en/montenegro/podgorica/children-s-clothing
- MAPA-S11 Fashion&Friends, wpisy w CG: https://www.planplus.rs/crna-gora/fashion-friends/39623 (por. PORT-S13)
- MAPA-S12 Sport Vision: https://www.planplus.rs/crna-gora/sport-vision/119874 oraz wpisy 83537, 76480, 78316, 119875, 148826, 148824, 78517; Intersport: wynik wyszukiwania katalogu planplus (Podgorica, Nikšić, Ulcinj)
- MAPA-S13 Beosport i City Moda Kids: lista sklepów BIG Fashion (MAPA-S5)
- MAPA-S14 Nike, katalog sklepów w CG (2 sklepy partnerskie): https://www.nike.com/retail/directory/montenegro
- MAPA-S15 Katalog planplus, lokale premium (Boss, Bogner, Diesel, Max Mara, Zegna): https://www.planplus.rs/en/montenegro/podgorica/women-s-clothing
- MAPA-S16 EMIS, BDS.rs (Serbia, hurt odzieży, sklepy sportowe, powiązanie z Sport Vision): https://www.emis.com/php/company-profile/YU/Bdsrs_DOO_en_2128374.html (wtórne, wynik wyszukiwania)
- MAPA-S17 Forbes Srbija o przejęciu Sportiny przez Fashion Company (26.07.2024): https://forbes.n1info.rs/biznis/nezvanicno-srpski-fashion-company-preuzeo-poslovanje-sportine-na-balkanu/ ; Investitor.me, 28.07.2024: https://investitor.me/2024/07/28/sportina-dobija-novog-vlasnika/ (Sportina CG strata 42 tys. EUR w 2023)
- MAPA-S18 Pepco w Macedonii Płn. (czerwiec 2026): https://www.esmmagazine.com/retail/pepco-enters-north-macedonia-with-two-store-openings-in-skopje-315888
- Z notatki `porter.md` wykorzystane bez zmian: PORT-S1 (Monstat), S4 (Sinsay), S5, S6, S8, S9, S10, S11, S13, S15, S19, S23, S26, S28.
