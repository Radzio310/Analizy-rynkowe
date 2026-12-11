/* Rejestr rozdziałów. Kolejność tutaj = kolejność w menu, na mapie i w „Pozostałych rozdziałach”.
   id    -> adres #/id, plik views/id.html (gdy go brak, rozdział jest „w przygotowaniu”)
   n     -> numer, name -> krótka nazwa w menu, title -> tytuł karty przeglądarki
   line  -> jedno zdanie o rozdziale (strona główna, menu)
   Wynik i warstwę mapy dokłada plik rozdziału przez P.chapter(id,{result,layer}). */
P.chapters=[
  {
    id: "pestel",
    n: "01",
    name: "PESTEL",
    title: "Analiza PESTEL",
    line: "Otoczenie rynku w sześciu wymiarach: trzy szanse, dwa wpływy mieszane, jedno ryzyko."
  },
  {
    id: "scenariusze",
    n: "02",
    name: "Scenariusze",
    title: "Scenariusze",
    line: "Cztery scenariusze na lata 2027–2029 i sygnały, które pokażą, który z nich się sprawdza."
  },
  {
    id: "atrakcyjnosc",
    n: "03",
    name: "Atrakcyjność",
    title: "Analiza atrakcyjności",
    line: "Pięć sił Portera i mapa grup strategicznych: z kim Sinsay naprawdę konkuruje."
  }
];
