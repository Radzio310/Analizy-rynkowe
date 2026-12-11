/* =====================================================================
   Dane rozdziału 03 Atrakcyjność (analiza sektora wg Portera)
   Wszystko przeniesione z _src/dane/porter.md bez zmian liczb i ocen.
   Znaczniki w tekstach: [Z] dana ze źródła, [S] szacunek własny,
   [O] ocena własna, bd. brak danych; S1–S29 to źródła PORT-S1–S29
   (na stronie: lista „Źródła” rozdziału, kotwice at-z1–at-z29).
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

  /* ===== Tablica Z.10: waga 1–3 (z szablonu), wartość 1–5 [O] ===== */
  criteria: [
    { name: "Wielkość rynku", weight: 3, score: 2,
      why: "ok. 87 mln EUR odzieży rocznie [S], 623 tys. mieszkańców [Z, S7]; rynek mały, choć dochodzą turyści (2,7 mln przyjazdów 2025 [Z])." },
    { name: "Przewidywana stopa wzrostu rynku", weight: 3, score: 3,
      why: "realnie +4,1% (Q2 2026) i +3,2% (Q4 2025) [Z], ale udział odzieży w koszyku spada [Z]; prognoza dla samej odzieży bd." },
    { name: "Rentowność sektora", weight: 3, score: 3,
      why: "brak danych o rentowności sektora (bd.), ocena neutralna; czynsze w galeriach bd." },
    { name: "Stopień koncentracji sektora", weight: 2, score: 4,
      why: "rozdrobnienie, żaden gracz nie ma potwierdzonej dominacji (udziały bd.); korzystne dla nowego wchodzącego." },
    { name: "Ostrość walki konkurencyjnej", weight: 3, score: 3,
      why: "kilka silnych sieci w jednym centrum (Podgorica), konkurencja ceną i lokalizacją; niska liczba graczy zmniejsza ostrość." },
    { name: "Wysokość barier wejścia", weight: 2, score: 2,
      why: "bariery niskie-średnie (dostęp do lokali, VAT/cło, zapasy), więc sektor łatwo dostępny, co obniża jego atrakcyjność dla obecnych." },
    { name: "Wysokość barier wyjścia", weight: 1, score: 4,
      why: "wyjście z najmu i likwidacja zapasów łatwa (aktywa lekkie); ocena z perspektywy sektora." },
    { name: "Groźba pojawienia się substytutów", weight: 2, score: 2,
      why: "online, odzież używana, zakupy transgraniczne rosną." },
    { name: "Groźba pojawienia się nowych konkurentów", weight: 3, score: 2,
      why: "LPP, BIG, nowe centra, regionalni gracze; groźba średnio-wysoka." },
    { name: "Pewność zaopatrzenia", weight: 1, score: 4,
      why: "globalny rynek tekstyliów, wielu dostawców." },
    { name: "Stabilność technologiczna", weight: 2, score: 4,
      why: "technologia stabilna; zmiany głównie w e-commerce." },
    { name: "Możliwość różnicowania produktów", weight: 1, score: 4,
      why: "moda daje wysoką możliwość różnicowania (marka, kolekcja, cena)." },
    { name: "Możliwość dywersyfikowania działalności", weight: 1, score: 3,
      why: "możliwe rozszerzenia (dom, kosmetyki, online), ale rynek mały." },
    { name: "Sezonowość i cykliczność", weight: 1, score: 2,
      why: "silna sezonowość nadmorska (92,6% noclegów w kurortach [Z]), cykl koniunktury turystycznej." },
    { name: "Zagrożenie środowiska przyrodniczego", weight: 2, score: 3,
      why: "krytyka fast fashion, odzież używana jako alternatywa; regulacje CG bd." },
  ],
  // łączna ocena z notatki (sprawdzana w atrakcyjnosc.js przy starcie)
  criteriaTotal: 86,
  criteriaMax: 150,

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
      { code: "S2", name: "Marki franczyzodawcy (Inditex, Mango, TH)",
        values: [4, 5, 5, 4, 4, 1, 3], average: "3,71", rating: 4,
        why: "marki są niepowtarzalne i silne, franczyzobiorca zależy od nich, zmiana równa się utracie biznesu." },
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

  /* ===== Mapa grup strategicznych [O] =====
     x: pozycjonowanie cenowe (0 niskie, 1 wysokie)
     y: zasięg / model (0 lokalnie i online z zagranicy, 1 sieci międzynarodowe w galeriach)
     Położenie i wielkość pól to ocena własna, nie udziały. */
  strategicGroups: [
    { number: 1, short: "Fast fashion",
      name: "masowe międzynarodowe fast fashion",
      members: "Zara, Bershka, Pull&Bear, Stradivarius, Mango, New Yorker, Tally Weijl.",
      note: "Średnia cena, galerie Podgorica, silna marka. Tu wchodzi też Sinsay, ale w dolnym, tańszym rogu grupy.",
      x: 0.53, y: 0.8, radiusX: 0.17, radiusY: 0.13 },
    { number: 2, short: "Niskie ceny",
      name: "niskie ceny, masowa",
      members: "lokalny import, Pepco (nie potwierdzono), odzież używana, Temu/Shein/AliExpress online.",
      note: "Sinsay konkuruje przede wszystkim z nią ceną.",
      x: 0.17, y: 0.24, radiusX: 0.14, radiusY: 0.17 },
    { number: 3, short: "Sport i obuwie",
      name: "sport i obuwie",
      members: "Nike, Intersport, Beosport, Skechers.",
      note: "",
      x: 0.66, y: 0.5, radiusX: 0.12, radiusY: 0.11 },
    { number: 4, short: "Premium / ulica",
      name: "premium/ulica",
      members: "Hugo Boss, Max Mara, Zegna, Fashion&Friends (multimarki).",
      note: "",
      x: 0.86, y: 0.3, radiusX: 0.125, radiusY: 0.14 },
  ],
  strategicSinsay: { x: 0.36, y: 0.68 },
  strategicGap: { x: 0.2, y: 0.6, radiusX: 0.12, radiusY: 0.1 },

  /* ===== Punkty na mapę strony głównej =====
     Współrzędne miast przybliżone; lokale w Podgoricy bez ręcznej weryfikacji. */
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
  ],
  // pierwsze Sinsay (plan 2027) [S4]; Radanovići: notatka podaje tylko „przybl. 42,4; 18,7”,
  // więc bierzemy ten sam punkt co warstwa PESTEL (okolice Zatoki Kotorskiej)
  sinsayPlaces: [
    { name: "Podgorica", latitude: 42.441, longitude: 19.263 },
    { name: "Bijelo Polje", latitude: 43.04, longitude: 19.75 },
    { name: "Ulcinj", latitude: 41.93, longitude: 19.21 },
    { name: "Tuzi", latitude: 42.37, longitude: 19.33 },
    { name: "Radanovići", latitude: 42.345, longitude: 18.763, approximate: true },
  ],
};
