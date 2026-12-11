/* =====================================================================
   Dane rozdziału 03 Atrakcyjność (analiza sektora wg Portera i mapa grup)
   Przeniesione z _src/dane/porter.md i _src/dane/mapa-grup.md bez zmian
   liczb i ocen.
   Znaczniki w tekstach: [Z] dana ze źródła, [S] szacunek własny,
   [O] ocena własna, bd. brak danych.
   Numery źródeł na stronie (lista „Źródła”, kotwice at-z…):
     S1–S29   = PORT-S1–PORT-S29 (porter.md)
     S30–S47  = MAPA-S1–MAPA-S18 (mapa-grup.md), czyli MAPA-Sn = S(29 + n)
   ===================================================================== */
P.data = P.data || {};
P.data.atrakcyjnosc = {

  /* ===== Wydatki detaliczne (Monstat, komunikat 78/2024) [Z, S1] ===== */
  retail: {
    years: ["2014", "2017", "2020", "2023"],
    // udział w obrocie handlu detalicznego, %
    clothing: [3.9, 4.3, 3.5, 3.0],
    shoes: [5.0, 4.8, 3.7, 3.5],
    fabrics: [1.1, 1.0, 0.4, 0.9],
    // obrót ogółem, mln EUR: tylko 2023 (wcześniejsze lata tylko na wykresie w PDF, bd.)
    turnover: [null, null, null, 2887],
    // szacunek własny: obrót x udział
    clothingValue2023: 87,
    shoesValue2023: 101,
  },

  /* ===== Pięć sił: wyniki z rys. Z.2 =====
     Groźby (B, C) i rywalizacja to słowo z notatki na skali trzech stopni
     (MAŁA / ŚREDNIA / DUŻA, ocena własna). Dostawcy i nabywcy to średnia
     ocen grup 0–5 (szacunek ze skryptu). Nie ma tu żadnej sumy punktów:
     każda siła ma swoją skalę i tak jest pokazywana. */
  forces: [
    { id: "b", label: "Nowi konkurenci", short: "nowi",
      spoken: "Groźba pojawienia się nowych konkurentów: średnia",
      segments: 3, value: 2, text: "średnia", mark: "O" },
    { id: "c", label: "Substytuty", short: "substytuty",
      spoken: "Groźba pojawienia się substytutów: średnia",
      segments: 3, value: 2, text: "średnia", mark: "O" },
    { id: "d", label: "Dostawcy", short: "dostawcy",
      spoken: "Siła oddziaływania dostawców: średnio 2,4 na 5",
      segments: 5, value: 2.4, text: "2,4", unit: "/5", mark: "S" },
    { id: "e", label: "Nabywcy", short: "nabywcy",
      spoken: "Siła oddziaływania nabywców: średnio 2,25 na 5",
      segments: 5, value: 2.25, text: "2,25", unit: "/5", mark: "S" },
    { id: "sektor", label: "Rywalizacja", short: "rywalizacja",
      spoken: "Rywalizacja w sektorze: ostrość walki średnia",
      segments: 3, value: 2, text: "średnia", mark: "O" },
  ],

  /* ===== D. Dostawcy: 7 czynników z rys. Z.1, skala 0–5 [O] ===== */
  suppliers: {
    groupHeader: "Grupa dostawców",
    factors: [
      "koncentracja dostawcy",
      "uzależnienie jakości produktu finalnego od jakości wyrobu dostawcy",
      "niepowtarzalność wyrobu",
      "łatwość i koszt zmiany",
      "duży udział dostawcy w zysku producentów",
      "możliwość podjęcia produkcji wyrobu finalnego przez dostawcę (integracja w przód)",
      "ostrość walki w sektorze dostawców (im ostrzejsza, tym słabszy dostawca, więc mniej punktów)",
    ],
    groups: [
      { code: "S1", name: "Producenci azjatyccy i tureccy (przez agentów)",
        values: [1, 2, 1, 1, 2, 0, 1], average: "1,14", rating: 1,
        why: "wielu zamienników, odzież bez marki, zmiana dostawcy tania." },
      { code: "S2", name: "Właściciele marek (Inditex, Mango, TH)",
        values: [4, 5, 5, 4, 4, 1, 3], average: "3,71", rating: 4,
        why: "marki są niepowtarzalne i silne, operator sklepu zależy od nich, zmiana równa się utracie biznesu. Inditex działa w CG przez własną spółkę-córkę Inditex Montenegro, nie przez franczyzę [Z, S32]; operator Mango i TH: bd." },
      { code: "S3", name: "Lokalni importerzy i hurtownicy",
        values: [2, 2, 1, 1, 2, 1, 2], average: "1,57", rating: 2,
        why: "rozdrobnieni, wymienialni." },
      { code: "S4", name: "Wynajmujący powierzchnię (galerie)",
        values: [4, 4, 5, 4, 3, 2, 2], average: "3,43", rating: 3,
        why: "mało nowoczesnych galerii (ok. 88 000 m² w Podgoricy [Z, S10], kilku właścicieli), lokalizacja decyduje o sprzedaży, ale pustostany w Mall of Montenegro [S18] osłabiają ich pozycję i w budowie jest nowa podaż (KAP Mall, BIG) [Z]." },
      { code: "S5", name: "Usługi logistyczne, płatności, e-commerce",
        values: [2, 2, 2, 2, 1, 1, 2], average: "1,71", rating: 2,
        why: "usługi wymienne." },
    ],
    // średnia ocen grup [S, skrypt]
    average: 2.4,
  },

  /* ===== E. Nabywcy: 7 czynników z rys. Z.1, skala 0–5 [O] ===== */
  buyers: {
    groupHeader: "Grupa nabywców",
    factors: [
      "koncentracja nabywców",
      "uzależnienie jakości wyrobu finalnego od jakości wyrobu dostawcy",
      "niepowtarzalność produktu",
      "łatwość i koszt zmiany dostawcy",
      "udział nabywcy w tworzeniu zysku",
      "możliwość podjęcia produkcji przez nabywcę",
      "ostrość walki w sektorze nabywców",
    ],
    groups: [
      { code: "B1", name: "Mieszkańcy Podgoricy (stolica, najwięcej galerii)",
        values: [1, 2, 3, 5, 3, 1, 4], average: "2,71", rating: 3 },
      { code: "B2", name: "Mieszkańcy mniejszych miast (Bijelo Polje, Tuzi, Ulcinj, Nikšić)",
        values: [1, 2, 3, 5, 2, 1, 3], average: "2,43", rating: 2 },
      { code: "B3", name: "Turyści na wybrzeżu (sezon, 95,8% noclegów cudzoziemców [Z, S6])",
        values: [1, 1, 2, 5, 2, 0, 3], average: "2,00", rating: 2 },
      { code: "B4", name: "Kupujący online z zagranicy (platformy)",
        values: [1, 1, 1, 5, 1, 0, 5], average: "2,00", rating: 2 },
    ],
    average: 2.25,
  },

  /* ===== Mapa grup strategicznych (rys. Z.3, Załącznik 4) =====
     Oś pozioma: cena produktów 0–5, oś pionowa: szerokość asortymentu 0–5
     (liczba działów z listy 10, podzielona przez 2). Zero w początku układu
     = najniższa wartość w sektorze. Położenia firm to ocena własna [O]
     według progów z mapa-grup.md, sekcja 2.
     Na rysunku firmy mają litery a, b, c … jak na wzorze (rys. Z.3); litera
     stoi domyślnie na prawo od kropki. Firmy o tym samym położeniu (shared)
     mają rozsunięte kropki i wspólny podpis; label to jego przesunięcie
     w jednostkach rysunku (1 jednostka skali = 100). */
  strategicMap: {
    // progi skali ceny: mediana koszyka 4 pozycji w EUR, połówki = środek lub styk progów
    priceSteps: [
      { score: 0, range: "do 10" },
      { score: 1, range: "10–18" },
      { score: 2, range: "18–27" },
      { score: 3, range: "27–38" },
      { score: 4, range: "38–60" },
      { score: 5, range: "pow. 60" },
    ],
    departments: [
      "damska", "męska", "dziecięca 4–14", "niemowlęca", "obuwie",
      "bielizna i domowa", "sport", "akcesoria", "dom i tekstylia", "kosmetyki",
    ],

    firms: [
      { id: "zara", name: "Zara", group: "1A", x: 3.0, y: 4.0, departments: 8,
        stores: "1 (BIG Fashion, 2 400+ m², 2 piętra, odnowiony 4.09.2025)",
        operator: "Inditex Montenegro (spółka-córka Inditex)", sources: [11, 32, 33] },
      { id: "mango", name: "Mango", group: "1A", x: 4.0, y: 3.0, departments: 6,
        stores: "1 (BIG Fashion)", operator: "bd.", sources: [34, 15] },
      { id: "bershka", name: "Bershka", group: "1B", x: 2.5, y: 3.0, departments: 6,
        stores: "1 (Cetinjski put)", operator: "Inditex Montenegro", sources: [35] },
      { id: "pullbear", name: "Pull&Bear", group: "1B", x: 2.5, y: 2.5, departments: 5,
        stores: "1 (Cetinjski put)", operator: "Inditex Montenegro", sources: [36] },
      { id: "stradivarius", name: "Stradivarius", group: "1B", x: 2.5, y: 2.0, departments: 4,
        stores: "1 (katalog)", operator: "Inditex Montenegro", sources: [36] },
      { id: "newyorker", name: "New Yorker", group: "1B", x: 1.5, y: 2.0, departments: 4,
        stores: "3 (Podgorica Cetinjski put, Radanovići, Bijelo Polje)", operator: "bd.", sources: [37, 38] },
      { id: "piazza", name: "Piazza Italia", group: "1B", x: 2.0, y: 3.0, departments: 6,
        stores: "1 (Cetinjski put)", operator: "bd.", sources: [39] },
      { id: "ff", name: "Fashion&Friends", group: "3", x: 3.5, y: 2.0, departments: 4,
        stores: "co najmniej 4 (2 w Podgoricy, Budva, Kotor)", operator: "Fashion Company", sources: [40] },
      { id: "monsoon", name: "Monsoon", group: "3", x: 3.0, y: 1.5, departments: 3,
        stores: "1", operator: "bd.", sources: [39] },
      { id: "sportvision", name: "Sport Vision", group: "2", x: 3.0, y: 2.5, departments: 5,
        stores: "ok. 8 wpisów katalogu (Podgorica ×2, Budva, Nikšić, Herceg Novi, Tivat, Kotor, Ulcinj/Igalo), niezweryfikowane lokalizatorem",
        operator: "bd. (hipoteza: BDS.ME)", sources: [41],
        shared: "sport", label: { dx: 0, dy: -16, anchor: "middle" } },
      { id: "intersport", name: "Intersport", group: "2", x: 3.0, y: 2.5, departments: 5,
        stores: "3 (Podgorica, Nikšić, Ulcinj)", operator: "bd.", sources: [41],
        shared: "sport" },
      { id: "beosport", name: "Beosport", group: "2", x: 3.0, y: 2.5, departments: 5,
        stores: "co najmniej 1 (BIG Fashion)", operator: "bd.", sources: [42],
        shared: "sport" },
      { id: "nike", name: "Nike", group: "2", x: 4.0, y: 2.5, departments: 5,
        stores: "2 (Delta City, Outlet Extra Retail Park)", operator: "partner (nazwa bd.)", sources: [43] },
      { id: "citymoda", name: "City Moda Kids", group: "3", x: 3.0, y: 2.0, departments: 4,
        stores: "1 (Cetinjski put)", operator: "bd.", sources: [42, 44],
        shared: "kids", label: { dx: -12, dy: 4, anchor: "end" } },
      { id: "butiki", name: "Lokalne butiki multimarkowe", group: "3", x: 3.0, y: 2.0, departments: 4,
        stores: "co najmniej 25 (tylko 1. strona katalogu damskiego Podgorica; łącznie bd.)",
        operator: "właściciele lokalni", sources: [44], cloud: true, shared: "kids" },
      { id: "boss", name: "Hugo Boss", group: "4", x: 5.0, y: 2.5, departments: 5,
        stores: "1", operator: "bd.", sources: [44, 19] },
      { id: "platformy", name: "Temu, AliExpress", group: "5", x: 0.5, y: 5.0, departments: 10,
        stores: "0 (online)", operator: "zagraniczni; Shein bez potwierdzenia", sources: [8, 28] },
      { id: "uzywana", name: "Odzież używana", group: "6", x: 0.5, y: 2.5, departments: 5,
        stores: "bd.", operator: "bd.", sources: [] },
    ],

    // przyszły punkt badanej firmy (pokazywany dopiero w kroku „Wejście Sinsay”)
    sinsay: {
      name: "Sinsay (LPP)", x: 1.0, y: 3.5, departments: "7, potwierdzone 5",
      stores: "0; plan: 5 (Bijelo Polje, Podgorica, Ulcinj, Tuzi, Radanovići), docelowo ok. 10; online ok. rok po starcie",
      operator: "LPP, własna sieć", sources: [4],
      future: { x: 1.5, y: 4.0 },
    },

    /* Koła grup: pole proporcjonalne do liczby sklepów [S], bo udziałów w rynku
       nie ma (bd.). Promień rysunku = SCALE × √(udział sklepów); SCALE w atrakcyjnosc.js.
       future: środek ok. 2030 [O]; dissolve: grupa się rozpada. */
    groups: [
      { id: "1A", name: "Szeroka moda, średnia-wyższa cena", x: 3.5, y: 3.5,
        storeCount: 2, storeShare: 5.6, future: { x: 3.5, y: 3.8 },
        members: ["zara", "mango"],
        revenue: "Inditex Montenegro: 37,5 mln EUR w 2024 r. i 39,9 mln EUR w 2025 r., ok. 30% przychodu czterech znanych spółek [Z, S30]. Spółka obejmuje też trzy marki grupy 1B.",
        assessment: [
          ["Obszar korzyści", "Zara tak (jedyna marka w obszarze), Mango na skraju [O]."],
          ["Udział w sektorze", "Udział w rynku bd.; największy przychód wśród znanych spółek (ok. 30% sumy czterech) [S]."],
          ["Bariery wejścia", "Marka, kapitał, flagowa powierzchnia 2 400+ m², własna spółka [O]."],
          ["Zagrożenie od innych grup", "Średnie: od 1B przy niższej cenie, od Sinsay w dzieciach i domu [O]."],
          ["Bariery symetryczne?", "Nie. Z 1B do 1A trzeba poszerzyć asortyment i zbudować flagowy sklep (drogo), z 1A do 1B wystarczy otworzyć tańsze marki (Inditex już je ma) [O]."],
          ["Kierunek za kilka lat", "Stabilnie, w górę asortymentu: rozbudowa BIG Fashion o 17 000+ m² [Z, S23], Nikšić [Z, S26], odnowienia jak Zara 2025 [O]."],
        ] },
      { id: "1B", name: "Młodzieżowe fast fashion, węższe", x: 2.2, y: 2.5,
        storeCount: 7, storeShare: 19.4, future: { x: 2.2, y: 2.3 },
        members: ["bershka", "pullbear", "stradivarius", "newyorker", "piazza"],
        assessment: [
          ["Obszar korzyści", "Poza obszarem, bliżej bariery; New Yorker i Stradivarius są pod nią [O]."],
          ["Udział w sektorze", "Udział bd.; ok. 19% sklepów, rozproszonych między cztery spółki [S]."],
          ["Bariery wejścia", "Średnie: lokal w galerii, sieć dostaw [O]."],
          ["Zagrożenie od innych grup", "Duże: Sinsay (najbliższa grupa) i platformy [O]."],
          ["Bariery symetryczne?", "Nie. Inditex wejdzie w dowolne położenie bez trudu, New Yorker i Piazza Italia nie [O]."],
          ["Kierunek za kilka lat", "Zwężanie pod presją Sinsay i platform albo ucieczka w górę asortymentu (dom, dzieci) [O]."],
        ] },
      { id: "2", name: "Sport", x: 3.25, y: 2.5,
        storeCount: 14, storeShare: 38.9, future: { x: 3.25, y: 2.8 },
        members: ["sportvision", "intersport", "beosport", "nike"],
        revenue: "BDS.ME (detal obuwia i wyrobów skórzanych): 35,5 mln EUR w 2024 r., 40,2 mln EUR w 2025 r. [Z, S30]. Że to operator Sport Vision, jest tylko hipotezą [O, S45].",
        assessment: [
          ["Obszar korzyści", "Poza obszarem, nad barierą [O]."],
          ["Udział w sektorze", "Udział bd.; największa liczba sklepów, ok. 39% [S]."],
          ["Bariery wejścia", "Kontrakty z markami (Nike, Adidas, często partnerstwo), oferta sprzętu i butów [O]."],
          ["Zagrożenie od innych grup", "Małe do średniego: moda nie sprzedaje sprzętu ani marek sportowych, wchodzi tylko w podstawową odzież sportową [O]."],
          ["Bariery symetryczne?", "Nie. Moda nie wejdzie w sport bez marek, sport może dołożyć modę niewielkim kosztem [O]."],
          ["Kierunek za kilka lat", "Wzrost, poszerzenie o odzież codzienną w stylu sportowym [O]."],
        ] },
      { id: "3", name: "Multimarki i dzieci", x: 3.1, y: 1.9,
        storeCount: 6, storeShare: 16.7, dissolve: true,
        members: ["ff", "monsoon", "citymoda", "butiki"],
        revenue: "Fashion Company (hurt; Fashion&Friends, od 2024 r. Sportina): 25,7 mln EUR w 2024 r., 30,7 mln EUR w 2025 r., +19,5% [Z, S30]. To hurt, więc nie sam detal.",
        assessment: [
          ["Obszar korzyści", "Poza obszarem, nad barierą (poza Monsoon) [O]."],
          ["Udział w sektorze", "Udział bd.; ok. 17% sklepów sieci, a do tego co najmniej 25 butików poza skalą kół [S]."],
          ["Bariery wejścia", "Dostęp do marek i lokali w ścisłym centrum; dla butików niskie [O]."],
          ["Zagrożenie od innych grup", "Średnie: od 1A i od Sinsay w odzieży dziecięcej, Sinsay ma ten dział [Z, S4]."],
          ["Bariery symetryczne?", "Nie. Butiki łatwo wchodzą i wychodzą, sieci multimarkowe potrzebują kapitału [O]."],
          ["Kierunek za kilka lat", "Konsolidacja (Sportina przejęta przez Fashion Company w 2024 r. [Z, S46]), butiki wygasają [O]."],
        ] },
      { id: "4", name: "Premium", x: 5.0, y: 2.5,
        storeCount: 7, storeShare: 19.4,
        members: ["boss"],
        extra: "Na mapie jeden punkt (Hugo Boss); sklepy grupy: Boss, Bogner, Gant, Diesel, Napapijri, Max Mara, Zegna [S44].",
        assessment: [
          ["Obszar korzyści", "Poza obszarem, cena powyżej 3,5 [O]."],
          ["Udział w sektorze", "Udział bd.; w przychodach niski [O]."],
          ["Bariery wejścia", "Marka, kontrakty, zamożni klienci i turyści (Porto Montenegro) [O]."],
          ["Zagrożenie od innych grup", "Małe: inny klient [O]."],
          ["Bariery symetryczne?", "Nie. Premium może zejść niżej, inni nie wejdą w luksus bez marki [O]."],
          ["Kierunek za kilka lat", "Stabilnie, zależnie od turystyki [O]."],
        ] },
      { id: "5", name: "Platformy online", x: 0.5, y: 5.0,
        storeCount: 0, storeShare: null, unknown: true, future: { x: 1.0, y: 5.0 },
        members: ["platformy"],
        assessment: [
          ["Obszar korzyści", "Poza obszarem (cena poniżej 1,5), nad barierą [O]."],
          ["Udział w sektorze", "Online to ok. 6,4% całego handlu detalicznego [Z, S8]; sama odzież bd."],
          ["Bariery wejścia", "Prawie żadne; VAT na przesyłki do 75 EUR od 1.01.2025 [Z, S28] osłabia przewagę cenową."],
          ["Zagrożenie od innych grup", "Dla Sinsay duże: najbliższy klient cenowy [O]."],
          ["Bariery symetryczne?", "Nie. Platforma zmienia położenie jednym kliknięciem, sklep stacjonarny nie [O]."],
          ["Kierunek za kilka lat", "E-commerce do 9,6% rynku w 2028 r. [Z, S8]; ceny w górę po VAT i droższej wysyłce [O]."],
        ] },
      { id: "6", name: "Odzież używana", x: 0.5, y: 2.5,
        storeCount: null, storeShare: null, unknown: true,
        members: ["uzywana"],
        assessment: [
          ["Obszar korzyści", "Poza obszarem, pod barierą [O]."],
          ["Udział w sektorze", "bd."],
          ["Bariery wejścia", "Niskie [O]."],
          ["Zagrożenie od innych grup", "Dla Sinsay średnie: ta sama cena, inny wybór [O]."],
          ["Bariery symetryczne?", "Nie dotyczy, brak skali."],
          ["Kierunek za kilka lat", "bd."],
        ] },
    ],

    // obszar korzyści strategicznych [O]: cena 1,5–3,5, asortyment 3,5–5,0
    advantageArea: { x0: 1.5, x1: 3.5, y0: 3.5, y1: 5.0 },
    // bariera mobilności wewnątrzsektorowej [O]: y = 4,0 − 0,75 x
    barrier: { intercept: 4.0, slope: -0.75 },

    // krok 10: najbliżsi sąsiedzi Sinsay (odległość na mapie, skrypt) [S]
    neighbours: [
      { id: "piazza", distance: "1,12" },
      { id: "uzywana", distance: "1,12" },
      { id: "bershka", distance: "1,58" },
      { id: "newyorker", distance: "1,58" },
      { id: "platformy", distance: "1,58" },
    ],
  },

  /* ===== Przychody czterech spółek z rejestru (Top 100 firm CG) [Z, S30] =====
     mln EUR; kolejność od największego przychodu 2025 r. */
  revenues: [
    { name: "BDS.ME", note: "detal obuwia i wyrobów skórzanych; marki bd.", y2024: 35.5, y2025: 40.2, change: "+13,2%" },
    { name: "Inditex Montenegro", note: "Zara, Bershka, Pull&Bear, Stradivarius i in.", y2024: 37.5, y2025: 39.9, change: "+6,4%" },
    { name: "Fashion Company", note: "hurt; Fashion&Friends, Sportina", y2024: 25.7, y2025: 30.7, change: "+19,5%" },
    { name: "Donator", note: "detal odzieży; marki bd.", y2024: 27.8, y2025: 29.7, change: "+6,8%" },
  ],

  /* ===== Punkty na mapę strony głównej =====
     Współrzędne miast przybliżone; lokale w Podgoricy bez ręcznej weryfikacji.
     nudge: przesunięcie rysunku (jednostki mapy), gdy punkt pokrywa się
     z kółkiem Sinsay; nie zmienia położenia geograficznego. */
  mapPlaces: [
    { name: "BIG Fashion", city: "Podgorica", latitude: 42.44, longitude: 19.23, kind: "mall", approximate: true,
      text: "Dawniej Delta City, Cetinjski put. Zara, Mango, Tommy Hilfiger, Fashion&Friends.", sources: [11, 15] },
    { name: "Mall of Montenegro", city: "Podgorica", latitude: 42.45, longitude: 19.28, kind: "mall", approximate: true,
      text: "Galeria: Mercator, Levi's, Sergio Tacchini, Intersport.", sources: [18] },
    { name: "City Mall, Bazar, Voli, Capital Plaza", city: "Podgorica", latitude: 42.44, longitude: 19.26, kind: "mall", approximate: true,
      text: "Galerie w centrum.", sources: [24] },
    { name: "Mega Mall (Megapromet)", city: "Budva", latitude: 42.29, longitude: 18.84, kind: "mall",
      text: "Galeria.", sources: [27] },
    { name: "Fashion&Friends", city: "Budva", latitude: 42.29, longitude: 18.84, kind: "store",
      text: "Multimarki.", sources: [14] },
    { name: "Kamelija", city: "Kotor", latitude: 42.42, longitude: 18.77, kind: "mall",
      text: "Galeria.", sources: [24] },
    { name: "BIG Fashion Nikšić", city: "Nikšić", latitude: 42.77, longitude: 18.94, kind: "plan",
      text: "Galeria w planie, grunt kupiony w 2025 r.", sources: [26] },
    { name: "New Yorker", city: "Bijelo Polje", latitude: 43.04, longitude: 19.75, kind: "store", nudge: [20, 0],
      text: "Sklep sieci międzynarodowej na północy, w mieście pierwszego Sinsay. Wpis katalogu, niezweryfikowany lokalizatorem marki.", sources: [37] },
    { name: "New Yorker", city: "Radanovići", latitude: 42.345, longitude: 18.763, kind: "store", approximate: true, nudge: [-20, 0],
      text: "Sklep w miejscu jednego z pierwszych Sinsay. Wpis katalogu, niezweryfikowany lokalizatorem marki.", sources: [37] },
  ],
  // pierwsze Sinsay (plan 2027) [S4]; Radanovići: notatka podaje tylko „przybl. 42,4; 18,7”,
  // więc bierzemy ten sam punkt co warstwa PESTEL (okolice Zatoki Kotorskiej)
  sinsayPlaces: [
    { name: "Podgorica", latitude: 42.441, longitude: 19.263 },
    { name: "Bijelo Polje", latitude: 43.04, longitude: 19.75, rival: "New Yorker" },
    { name: "Ulcinj", latitude: 41.93, longitude: 19.21 },
    { name: "Tuzi", latitude: 42.37, longitude: 19.33 },
    { name: "Radanovići", latitude: 42.345, longitude: 18.763, approximate: true, rival: "New Yorker" },
  ],
};
