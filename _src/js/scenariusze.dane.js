/* =====================================================================
   Dane rozdziału 02 Scenariusze
   Przeniesione z _src/dane/scenariusze.md (rachunki: dane/scenariusze_skrypt).
   Wpływy (−5…+5), prawdopodobieństwa, progi sygnałów i reakcje to ocena własna.
   sources: numery z listy źródeł rozdziału (kotwice sc-z1, sc-z2, ...).
   ===================================================================== */
P.data = P.data || {};
P.data.scenariusze = {
  // sfery PESTEL; Ś = środowiskowa (drugie E), żeby nie myliła się z ekonomiczną
  spheres: [
    { id: "P", name: "Polityczna" },
    { id: "E", name: "Ekonomiczna" },
    { id: "S", name: "Społeczno-kulturowa" },
    { id: "T", name: "Technologiczna" },
    { id: "Ś", name: "Środowiskowa" },
    { id: "L", name: "Prawna" },
  ],

  // 20 trendów: warianty [kierunek, wpływ, prawdopodobieństwo, uzasadnienie];
  // expected = Σ p × wpływ (ocena własna pochodna)
  trends: [
    {
      sphere: "P",
      id: "P1",
      name: "Zbliżanie procedur do unijnych (negocjacje akcesyjne, rozdział o przepływie towarów)",
      variants: [
        ["wzrost", 3, 0.45, "Kolejne rozdziały zamykane, odprawa i standardy zbliżają się do unijnych."],
        ["stabilizacja", 1, 0.40, "Negocjacje trwają bez przełomu, procedury bez zmian."],
        ["regres", -3, 0.15, "Zastój lub polityczne wstrzymanie negocjacji, niepewność procedur."],
      ],
      expected: 1.30,
      sources: [7, 11],
    },
    {
      sphere: "P",
      id: "P2",
      name: "Jakość instytucji: demokracja, rządy prawa, korupcja",
      variants: [
        ["wzrost", 2, 0.20, "Poprawa wskaźników (Freedom House 68, CPI 46, WJP 55. miejsce) ułatwia najem i spory."],
        ["stabilizacja", 0, 0.55, "Wskaźniki stoją w miejscu (CPI 46 od 2021 r., FH 69 do 68)."],
        ["regres", -3, 0.25, "Zmiany rządów i słabszy nadzór spowalniają urzędy i osłabiają ochronę umów."],
      ],
      expected: -0.35,
      sources: [8, 9, 12, 13, 14],
    },
    {
      sphere: "P",
      id: "P3",
      name: "Otoczenie biznesowe i ryzyko kraju (IEF, OECD, B-READY)",
      variants: [
        ["wzrost", 3, 0.25, "IEF powyżej 63,8 i niższa kategoria ryzyka OECD (obecnie 6/7) ułatwiają start."],
        ["stabilizacja", 1, 0.55, "IEF 63,8 dwa lata z rzędu, B-READY 71,03: procedury działają, tempo bywa wolne."],
        ["regres", -3, 0.20, "Spadek IEF (jak w 2022 r.: 57,8) i wyższe ryzyko kraju podnoszą koszty."],
      ],
      expected: 0.70,
      sources: [10, 11, 15],
    },
    {
      sphere: "E",
      id: "E1",
      name: "Wzrost PKB i dochodów (płace realne)",
      variants: [
        ["wzrost", 4, 0.25, "PKB powyżej 3,5% i dalszy wzrost płac realnych (2025: +11,2%) zwiększają popyt."],
        ["stabilizacja", 2, 0.55, "PKB ok. 2,7–2,8% (2025, prognoza MFW 2026) wciąż podtrzymuje popyt."],
        ["regres", -4, 0.20, "Spowolnienie lub recesja (jak w 2020 r.: −15,0%) obcina wydatki na odzież."],
      ],
      expected: 1.30,
      sources: [16, 19, 20, 21, 28],
    },
    {
      sphere: "E",
      id: "E2",
      name: "Inflacja",
      variants: [
        ["wzrost", -3, 0.15, "Powrót wysokiej inflacji (szczyt 13,0% w 2022 r.) zjada siłę nabywczą."],
        ["stabilizacja", 1, 0.55, "Inflacja ok. 3–4% (3,6% w VI 2026) przy rosnących płacach."],
        ["regres", 2, 0.30, "Dalszy spadek inflacji poprawia siłę nabywczą i przewidywalność cen."],
      ],
      expected: 0.70,
      sources: [22, 23],
    },
    {
      sphere: "E",
      id: "E3",
      name: "Turystyka i sezonowość popytu",
      variants: [
        ["wzrost", 3, 0.35, "Dalszy wzrost ruchu (lotniska 3,1 mln pasażerów) podnosi sprzedaż na wybrzeżu."],
        ["stabilizacja", 1, 0.45, "Sezon podobny do obecnego: sierpień 1,13 mln noclegów, 92,1% na wybrzeżu."],
        ["regres", -3, 0.20, "Słabszy sezon uderza w Ulcinj i Radanovići, gdzie popyt zależy od lata."],
      ],
      expected: 0.90,
      sources: [25, 26, 38],
    },
    {
      sphere: "E",
      id: "E4",
      name: "Deficyt obrotów bieżących i zadłużenie",
      variants: [
        ["wzrost", -3, 0.25, "Deficyt ok. 18% PKB i dług 58,6% PKB rosną, ryzyko korekty i dodatkowych podatków."],
        ["stabilizacja", 0, 0.50, "Rating B+/Ba2 z perspektywą pozytywną, napływ BIZ 531 mln €: bez zmian."],
        ["regres", 2, 0.25, "Spadek deficytu i długu, podwyżki ratingu poprawiają zaufanie."],
      ],
      expected: -0.25,
      sources: [17, 18, 24, 26, 27],
    },
    {
      sphere: "S",
      id: "S1",
      name: "Starzenie się i kurczenie populacji",
      variants: [
        ["wzrost", -2, 0.20, "Szybsze starzenie (obciążenie 57,3%) zawęża młodszą grupę docelową."],
        ["stabilizacja", -1, 0.65, "Dzietność 1,74 poniżej zastępowalności: powolny ubytek młodych."],
        ["regres", 1, 0.15, "Napływ migrantów i odmłodzenie struktury poszerzają grupę docelową."],
      ],
      expected: -0.90,
      sources: [5, 30, 31],
    },
    {
      sphere: "S",
      id: "S2",
      name: "Rodziny wielosobowe jako rdzeń popytu",
      variants: [
        ["wzrost", 2, 0.25, "Rośnie rola gospodarstw 3–5-osobowych (46,3%), mocniejszy dział dziecięcy i dom."],
        ["stabilizacja", 1, 0.60, "Struktura gospodarstw bez zmian (jednoosobowych 23,3%)."],
        ["regres", -1, 0.15, "Więcej gospodarstw jednoosobowych osłabia zakupy rodzinne."],
      ],
      expected: 0.95,
      sources: [33],
    },
    {
      sphere: "S",
      id: "S3",
      name: "Koncentracja ludności w Podgoricy",
      variants: [
        ["wzrost", 2, 0.30, "Rosnący udział stolicy (prawie 1/3 ludności) wzmacnia pierwszy i największy sklep."],
        ["stabilizacja", 1, 0.60, "Rozkład ludności jak w spisie 2023 (Podgorica 179 505)."],
        ["regres", -1, 0.10, "Odpływ z gmin i stolicy osłabia popyt w mniejszych lokalizacjach."],
      ],
      expected: 1.10,
      sources: [5, 29],
    },
    {
      sphere: "T",
      id: "T1",
      name: "Internet i e-commerce w gospodarstwach domowych",
      variants: [
        ["wzrost", 3, 0.50, "Internet w domach z 80,8% (2021) do 88,1% (2025): sklep online ma coraz więcej klientów."],
        ["stabilizacja", 1, 0.40, "Nasycenie wzrostu przy ok. 88%."],
        ["regres", -1, 0.10, "Spadek zaufania do zakupów online (hipoteza własna, bez danych)."],
      ],
      expected: 1.80,
      sources: [34, 35],
    },
    {
      sphere: "T",
      id: "T2",
      name: "Zasięg 5G i światłowodu",
      variants: [
        ["wzrost", 2, 0.55, "5G w zasięgu 83%+ ludności największego operatora, cel 50% do końca 2026 r."],
        ["stabilizacja", 1, 0.35, "Pokrycie jak dziś."],
        ["regres", 0, 0.10, "Opóźnienia inwestycji, mały wpływ na sklepy stacjonarne."],
      ],
      expected: 1.45,
      sources: [35, 36, 42],
    },
    {
      sphere: "T",
      id: "T3",
      name: "Logistyka i transport (drogi, port Bar)",
      variants: [
        ["wzrost", 3, 0.25, "Sprawny odcinek autostrady Bar–Boljare i port Bar skracają dostawy na północ."],
        ["stabilizacja", 0, 0.60, "Odcinek z 2022 r. i port Bar wystarczają; kolej bez znaczenia."],
        ["regres", -3, 0.15, "Zatory lub przerwy na trasach opóźniają dostawy."],
      ],
      expected: 0.30,
      sources: [32, 37, 38],
    },
    {
      sphere: "T",
      id: "T4",
      name: "Koszt i niezawodność energii",
      variants: [
        ["wzrost", -3, 0.30, "Import energii powyżej 100 €/MWh przy braku pokrycia zużycia podnosi koszty lokali."],
        ["stabilizacja", -1, 0.50, "Produkcja nie pokrywa zużycia (OZE ok. 78%), koszty bez zmian."],
        ["regres", 1, 0.20, "Spadek cen energii lub rozwój OZE obniża koszty."],
      ],
      expected: -1.20,
      sources: [39, 40, 41],
    },
    {
      sphere: "Ś",
      id: "Ś1",
      name: "Upały i chłodzenie na wybrzeżu",
      variants: [
        ["wzrost", -2, 0.40, "Częstsze upały podnoszą koszty klimatyzacji w Ulcinju i Radanovićach."],
        ["stabilizacja", -1, 0.45, "Koszty chłodzenia jak w typowym lokalu śródziemnomorskim."],
        ["regres", 0, 0.15, "Łagodniejsze lata, koszty chłodzenia bez presji."],
      ],
      expected: -1.25,
      sources: [43],
    },
    {
      sphere: "Ś",
      id: "Ś2",
      name: "Smog grzewczy zimą na północy",
      variants: [
        ["wzrost", -2, 0.25, "Gorsze PM2.5 zmniejszają ruch pieszy w Bijelo Polju."],
        ["stabilizacja", -1, 0.55, "Bijelo Polje w top 10 najbardziej zanieczyszczonych miast Europy (2024)."],
        ["regres", 1, 0.20, "Poprawa jakości powietrza zwiększa zimowy ruch."],
      ],
      expected: -0.85,
      sources: [44],
    },
    {
      sphere: "Ś",
      id: "Ś3",
      name: "Powodzie, osuwiska, pożary i przerwy w dostawach",
      variants: [
        ["wzrost", -3, 0.30, "Nasilone zdarzenia ekstremalne przerywają dostawy i zamykają sklepy."],
        ["stabilizacja", -1, 0.55, "Ryzyko wskazane przez Bank Światowy, bez zmian."],
        ["regres", 0, 0.15, "Mniej zdarzeń, brak wpływu na dostawy."],
      ],
      expected: -1.45,
      sources: [43],
    },
    {
      sphere: "L",
      id: "L1",
      name: "Obciążenia podatkowe (CIT 9–15%, VAT 21%)",
      variants: [
        ["wzrost", -2, 0.20, "Wyższe stawki CIT, VAT lub PIT obniżają marżę i siłę nabywczą."],
        ["stabilizacja", 2, 0.70, "Stawki CIT 9–15% i VAT 21% bez zmian pozostają korzystne."],
        ["regres", 3, 0.10, "Obniżka obciążeń (hipoteza własna) poprawia marżę."],
      ],
      expected: 1.30,
      sources: [46, 47, 48],
    },
    {
      sphere: "L",
      id: "L2",
      name: "Cła i reguły pochodzenia towarów",
      variants: [
        ["wzrost", -3, 0.15, "Wyższe koszty odprawy lub błędy w pochodzeniu towaru podnoszą cenę (średnie cło 5,2%)."],
        ["stabilizacja", 0, 0.50, "Układ SAA i obecne reguły pochodzenia, koszt po odprawie jak planowany."],
        ["regres", 3, 0.35, "Dalsze zbliżenie do UE obniża cła i upraszcza odprawę."],
      ],
      expected: 0.60,
      sources: [45, 49, 52],
    },
    {
      sphere: "L",
      id: "L3",
      name: "Prawo pracy i koszty zatrudnienia",
      variants: [
        ["wzrost", -2, 0.35, "Zaostrzenia (dyrektywa o przejrzystości wynagrodzeń z 2026 r.) podnoszą koszty HR."],
        ["stabilizacja", 0, 0.50, "Umowy czasowe do 24 mies., płaca minimalna 600/800 €: bez zmian."],
        ["regres", 1, 0.15, "Liberalizacja obniża koszty zatrudnienia sezonowego."],
      ],
      expected: -0.55,
      sources: [28, 50, 51],
    },
  ],

  // lokalizacje (ludność gminy, spis 2023); kolejność jak w places scenariuszy
  places: [
    { name: "Podgorica", population: 179505, municipality: "", x: 227.6, y: 379.2 },
    { name: "Bijelo Polje", population: 38662, municipality: "", x: 342.3, y: 187.2 },
    { name: "Tuzi", population: 12979, municipality: "", x: 243.7, y: 403.3 },
    { name: "Radanovići", population: 22746, municipality: "gmina Kotor", x: 109.2, y: 410.1 },
    { name: "Ulcinj", population: 20507, municipality: "", x: 218.4, y: 543.9 },
  ],

  // cztery scenariusze, od najwyższej średniej siły wpływu
  scenarios: [
    {
      id: "optimistic",
      name: "Optymistyczny",
      short: "Optymistyczny",
      rule: "największy wpływ dodatni przy najsłabszych zagrożeniach",
      pickRule: "wariant z największym wpływem dodatnim każdego trendu",
      total: 2.05,
      meanProbability: 0.27,
      spheres: { "P": 2.67, "E": 2.75, "S": 1.67, "T": 2.25, "Ś": 0.33, "L": 2.33 },
      // indeks wybranego wariantu każdego trendu (0 wzrost, 1 stabilizacja, 2 regres)
      picks: [0, 0, 0, 0, 2, 0, 2, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2],
      description:
        "PKB rośnie powyżej 3,5%, płace realne dalej przyspieszają, inflacja spada, UE zamyka " +
        "kolejne rozdziały i procedury celne zbliżają się do unijnych, a ruch turystyczny rośnie. " +
        "Rating się poprawia, a infrastruktura logistyczna i 5G sprzyjają dostawom i sklepowi " +
        "online. Nawet tu środowisko daje tylko +0,33: koszty klimatyzacji i smog pozostają.",
      signals: [
        ["PKB > 3,5%", [19, 20]],
        ["Inflacja < 3%", [23]],
        ["Kolejne rozdziały zamykane w 2027 r.", [7]],
        ["Noclegi w sierpniu powyżej 1,13 mln", [25]],
        ["Podwyżka ratingu powyżej B+/Ba2", [17]],
        ["Sprzedaż na sklep ponad 10% powyżej planu przez 6 miesięcy", []],
      ],
      reaction: [
        ["Otwarcie sklepów 6–10 już w 2028 r. (lokalizacje bd., najpierw uzupełnienie wybrzeża i północy)", []],
        ["Start online przyspieszony do ok. 9 miesięcy po debiucie (zamiast 12)", []],
        ["Większe zapasy bazowe w Podgoricy i na wybrzeżu przed sezonem 2028", []],
        ["Renegocjacja cen towarów po spadku ceł (L2)", []],
      ],
      // stan pięciu lokalizacji: open / careful / deferred
      places: [
        ["open", "otwarcie 2027, największy zapas"],
        ["open", "otwarcie 2027"],
        ["open", "otwarcie 2027"],
        ["open", "otwarcie 2027 (zapas pod sezon)"],
        ["open", "otwarcie 2027 (komunikacja po albańsku)"],
      ],
      later: "otwarcia w 2028 r.",
      // dziesięć miejsc sklepów (1–5 jak places, 6–10 bez lokalizacji: bd.)
      slots: ["open", "open", "open", "open", "open", "fast", "fast", "fast", "fast", "fast"],
      online: { months: 9, atLeast: false, text: "ok. 9 mies. po debiucie" },
    },
    {
      id: "likely",
      name: "Najbardziej prawdopodobny",
      short: "Prawdopodobny",
      rule: "zdarzenia o największym prawdopodobieństwie",
      pickRule: "wariant z największym prawdopodobieństwem",
      total: 0.60,
      meanProbability: 0.54,
      spheres: { "P": 1.33, "E": 1.00, "S": 0.33, "T": 1.00, "Ś": -1.00, "L": 0.67 },
      // średnie osobno dodatnich i ujemnych wpływów: [średnia lub null, liczba trendów]
      positive: {
        "P": [2.00, 2],
        "E": [1.33, 3],
        "S": [1.00, 2],
        "T": [2.50, 2],
        "Ś": [null, 0],
        "L": [2.00, 1],
        "all": [1.70, 10],
      },
      negative: {
        "P": [null, 0],
        "E": [null, 0],
        "S": [-1.00, 1],
        "T": [-1.00, 1],
        "Ś": [-1.00, 3],
        "L": [null, 0],
        "all": [-1.00, 5],
      },
      // indeks wybranego wariantu każdego trendu (0 wzrost, 1 stabilizacja, 2 regres)
      picks: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1],
      description:
        "Integracja z UE posuwa się zgodnie z obecnym tempem, PKB rośnie o ok. 2,7–2,8%, płace " +
        "realne podtrzymują popyt, a inflacja zostaje przy 3–4%. Internet i 5G rozszerzają zasięg " +
        "e-commerce, podatki i prawo pracy się nie zmieniają. Zimą na północy i latem na wybrzeżu " +
        "rosną koszty (smog, klimatyzacja, energia), ale nie zatrzymują sklepów. Rynek jest w " +
        "sumie sprzyjający, bez przełomu.",
      signals: [
        ["PKB 2026–2027 w korytarzu 2,5–3,0%", [20, 21]],
        ["Inflacja 3–4%", [23]],
        ["Noclegi w sierpniu zbliżone do 1,13 mln", [25]],
        ["Kolejne rozdziały negocjacji zamykane w tempie z 2026 r.", [7]],
        ["Internet w domach ok. 88%", [34]],
        ["Sprzedaż na sklep w granicach ±10% planu w pierwszych 6 miesiącach", []],
      ],
      reaction: [
        ["5 sklepów w 2027 r. (Podgorica, Bijelo Polje, Tuzi, Radanovići, Ulcinj)", []],
        [
          "Test dostaw i zwrotów w trzech typach lokalizacji i start online ok. 12 miesięcy po " +
          "debiucie (początek 2028 r.)",
          [4],
        ],
        [
          "Decyzja o sklepach 6–10 po pierwszym pełnym sezonie letnim 2027 r., otwarcia " +
          "2028–2029 (termin ocena własna)",
          [],
        ],
        ["Sklepom na wybrzeżu zapas pod sezon, na północy budżet filtracji powietrza i ogrzewania", []],
      ],
      // stan pięciu lokalizacji: open / careful / deferred
      places: [
        ["open", "otwarcie 2027"],
        ["open", "otwarcie 2027 (budżet filtracji)"],
        ["open", "otwarcie 2027"],
        ["open", "otwarcie 2027"],
        ["open", "otwarcie 2027"],
      ],
      later: "decyzja po sezonie 2027, otwarcia 2028–2029",
      // dziesięć miejsc sklepów (1–5 jak places, 6–10 bez lokalizacji: bd.)
      slots: ["open", "open", "open", "open", "open", "planned", "planned", "planned", "planned", "planned"],
      online: { months: 12, atLeast: false, text: "ok. 12 mies. po debiucie (początek 2028)" },
    },
    {
      id: "surprise",
      name: "Niespodziankowy",
      short: "Niespodziankowy",
      rule: "zdarzenia o najmniejszym prawdopodobieństwie przy największej sile wpływu",
      pickRule: "wariant z najmniejszym prawdopodobieństwem (przy remisie większy wpływ w wartości bezwzględnej)",
      total: -0.95,
      meanProbability: 0.16,
      spheres: { "P": -1.33, "E": -3.25, "S": -0.33, "T": -0.75, "Ś": 0.33, "L": 0.33 },
      // indeks wybranego wariantu każdego trendu (0 wzrost, 1 stabilizacja, 2 regres)
      picks: [2, 0, 2, 2, 0, 2, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 2],
      description:
        "Mało prawdopodobny zestaw o dużej sile: recesja (E1 −4), zastój negocjacji z UE, wyższa " +
        "inflacja, słaby sezon, zatory w transporcie i droższe cła, przy jednoczesnej obniżce " +
        "obciążeń podatkowych (L1 +3) i poprawie jakości instytucji (P2 +2). Szok uderza przede " +
        "wszystkim w dochody, dostawy i koszty importu. Dla Sinsay oznacza to, że sprzedaż i " +
        "marża spadają szybciej, niż plan dostaw zdąży zareagować.",
      note:
        "Scenariusz niespodziankowy składa warianty o najmniejszym prawdopodobieństwie, więc " +
        "łączy rzeczy, które rzadko występują razem. W sferze ekonomicznej pokrywa się z " +
        "pesymistycznym (−3,25). Jego wartość to ostrzeżenie o ryzykach ogonowych i test " +
        "odporności planu, a nie prognoza.",
      signals: [
        ["Negatywna zmiana perspektywy ratingu z pozytywnej", [17]],
        ["PKB kwartalny ujemny", [19, 21]],
        ["Wzrost deficytu obrotów bieżących powyżej ok. 18% PKB", [26, 27]],
        ["Spadek noclegów w sierpniu poniżej 0,9 mln", [25]],
        ["Nagłe zamknięcie trasy dostaw na więcej niż 7 dni", [32, 43]],
      ],
      reaction: [
        [
          "5 sklepów w 2027 r. otwartych, ale z zapasem ograniczonym do kategorii bazowych i " +
          "krótszym cyklem dosyłek",
          [],
        ],
        ["Sklepy 6–10 wstrzymane do czasu odbicia (0 otwarć w 2028 r.)", []],
        ["Online przesunięty o co najmniej 24 miesiące po debiucie", []],
        ["Zapasowa trasa dostaw dla każdego sklepu", [43]],
      ],
      // stan pięciu lokalizacji: open / careful / deferred
      places: [
        ["careful", "otwarcie 2027, mały zapas"],
        ["careful", "otwarcie 2027, mały zapas"],
        ["careful", "otwarcie 2027, mały zapas"],
        ["careful", "otwarcie 2027, mały zapas, trasa zapasowa"],
        ["careful", "otwarcie 2027, mały zapas"],
      ],
      later: "wstrzymane",
      // dziesięć miejsc sklepów (1–5 jak places, 6–10 bez lokalizacji: bd.)
      slots: ["careful", "careful", "careful", "careful", "careful", "held", "held", "held", "held", "held"],
      online: { months: 24, atLeast: true, text: "min. 24 mies. po debiucie" },
    },
    {
      id: "pessimistic",
      name: "Pesymistyczny",
      short: "Pesymistyczny",
      rule: "największy wpływ ujemny przy słabych szansach",
      pickRule: "wariant z największym wpływem ujemnym",
      total: -2.35,
      meanProbability: 0.21,
      spheres: { "P": -3.00, "E": -3.25, "S": -1.33, "T": -1.75, "Ś": -2.33, "L": -2.33 },
      // indeks wybranego wariantu każdego trendu (0 wzrost, 1 stabilizacja, 2 regres)
      picks: [2, 2, 2, 2, 0, 2, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0],
      description:
        "Recesja lub spowolnienie (PKB poniżej 1%), reinflacja, zastój negocjacji z UE, wyższe " +
        "cła i koszty odprawy, słabszy sezon turystyczny, drożejąca energia i smog. Dochodzą " +
        "przerwy w dostawach (osuwiska, zatory) i zaostrzenie prawa pracy. Wszystkie 20 trendów " +
        "przyjmuje swój najgorszy wariant, więc to granica ryzyka, nie prognoza.",
      signals: [
        ["PKB kwartalny poniżej 1% r/r", [19, 21]],
        ["Inflacja powyżej 5%", [22, 23]],
        ["Noclegi w sierpniu poniżej 1,0 mln", [25]],
        ["Spadek IEF poniżej 60", [10]],
        ["Zawieszenie negocjacji lub rozdziałów", [7]],
        ["Opóźnione dostawy ponad 5 dni roboczych w dwóch kolejnych miesiącach", [32]],
      ],
      reaction: [
        [
          "3 sklepy w 2027 r. (Podgorica, Tuzi, Bijelo Polje), a Ulcinj i Radanovići (zależne " +
          "od sezonu) odroczone do 2028 r. po sprawdzeniu sezonu",
          [],
        ],
        [
          "Start online przesunięty do co najmniej 18 miesięcy po debiucie, dopiero po wyniku " +
          "testu dostaw w stolicy",
          [],
        ],
        ["Docelowo ok. 7 sklepów do czasu poprawy wskaźników zamiast ok. 10", []],
        ["Zapas ochronny tylko dla kategorii z potwierdzoną rotacją", []],
        ["Umowy najmu z opcją wyjścia", []],
      ],
      // stan pięciu lokalizacji: open / careful / deferred
      places: [
        ["open", "otwarcie 2027 (priorytet)"],
        ["open", "otwarcie 2027 (pod obserwacją: smog)"],
        ["open", "otwarcie 2027 (blisko stolicy)"],
        ["deferred", "odroczone do 2028"],
        ["deferred", "odroczone do 2028"],
      ],
      later: "tylko ok. 2 (łącznie ok. 7) po poprawie",
      // dziesięć miejsc sklepów (1–5 jak places, 6–10 bez lokalizacji: bd.)
      slots: ["open", "open", "open", "deferred", "deferred", "later", "later", "out", "out", "out"],
      online: { months: 18, atLeast: true, text: "min. 18 mies. po debiucie" },
    },
  ],

  // rozpiętość optymistyczny − pesymistyczny (burzliwość sfery)
  spread: { "P": 5.67, "E": 6.00, "S": 3.00, "T": 4.00, "Ś": 2.67, "L": 4.67, all: 4.40 },
};
