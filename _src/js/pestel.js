/* =====================================================================
   Rozdział 01: PESTEL
   Wykresy, czarny pas Sinsay (scrollytelling), wynik i warstwa mapy
   na stronie głównej. Dane wykresów: pestel.dane.js.
   ===================================================================== */

/* ===== Lokalizacje (ludność gmin, spis 2023, przypis z3) ===== */

const PESTEL_PLACES = [
  {
    name: "Podgorica",
    population: 179505,
    x: 227.6, y: 379.2,
    label: { x: 227.6, y: 334.2, anchor: "middle" },
    capital: true,
    note: "Całoroczny ruch i wyniki porównywalnych lokali.",
  },
  {
    name: "Bijelo Polje",
    population: 38662,
    x: 342.3, y: 187.2,
    label: { x: 362.3, y: 192.2, anchor: "start" },
    note: "Zasięg dojazdu z północy, zimowa jakość powietrza.",
  },
  {
    name: "Radanovići",
    population: 22746,
    municipality: "gmina Kotor",
    x: 109.2, y: 410.1,
    label: { x: 108.2, y: 440.1, anchor: "end" },
    note: "Ruch tranzytowy i sezonowe obciążenie dostaw.",
  },
  {
    name: "Ulcinj",
    population: 20507,
    x: 218.4, y: 543.9,
    label: { x: 196.4, y: 556.9, anchor: "end" },
    note: "Popyt poza latem, komunikacja po albańsku.",
  },
  {
    name: "Tuzi",
    population: 12979,
    x: 243.7, y: 403.3,
    label: { x: 272.7, y: 415.3, anchor: "start" },
    note: "Częstotliwość zakupów i dojazdy do stolicy.",
  },
];

/* Oceny czynników (ocena własna), te same co w spisie i w „Decyzjach”. */
const PESTEL_FACTORS = [
  { letter: "P", anchor: "p", name: "Polityczne", sign: "±", tone: "mix", meaning: "wpływ mieszany" },
  { letter: "E", anchor: "e", name: "Ekonomiczne", sign: "+", tone: "pos", meaning: "szansa" },
  { letter: "S", anchor: "s", name: "Społeczne", sign: "±", tone: "mix", meaning: "wpływ mieszany" },
  { letter: "T", anchor: "t", name: "Technologiczne", sign: "+", tone: "pos", meaning: "szansa" },
  { letter: "E", anchor: "env", name: "Środowiskowe", sign: "−", tone: "neg", meaning: "ryzyko" },
  { letter: "L", anchor: "l", name: "Prawne", sign: "+", tone: "pos", meaning: "szansa" },
];

function formatPopulation(value) {
  return value.toLocaleString("pl-PL").replace(/ /g, " ");
}

/* ===== Wykresy rozdziału ===== */

function drawPestelCharts() {
  const data = P.data.pestel;
  const accent = P.token("--accent");
  const ink = P.token("--ink");

  P.lineChart("c-gdp", {
    labels: data.years.concat(["2026*"]),
    min: -15, max: 15, step: 5, every: 2, unit: "%",
    series: [
      { values: data.gdpPoland.concat([null]), color: CHART_MUTED_SERIES, width: 2 },
      {
        values: data.gdpMontenegro.concat([data.gdpMontenegroForecast2026]),
        color: accent,
        forecastFrom: data.gdpMontenegro.length,
        dots: true,
      },
    ],
  });
  P.lineChart("c-inf", {
    labels: data.years,
    min: -5, max: 15, step: 5, every: 3, unit: "%",
    series: [{ values: data.inflation, color: ink, dots: true }],
  });
  P.lineChart("c-une", {
    labels: data.years,
    min: 0, max: 20, step: 5, every: 3, unit: "%",
    series: [{ values: data.unemployment, color: accent, dots: true }],
  });
  P.agePyramid("c-pyr", data.agePyramid, data.populationTotal);
}

/* ===== Czarny pas: Sinsay w liczbach =====
   Sekcja ma 260vh, wnętrze jest przyklejone. Postęp przewijania zapala słowa
   zdania i kropki (1 kropka = 10 sklepów, 26 różowych = 26 rynków). */

function createBrandStory(view) {
  const section = findOne("#brand", view);
  if (!section) {
    return null;
  }
  const sentence = findOne(".bt", section);
  const words = [];

  // każde słowo zdania w osobnym <span class="wd">, bez ruszania przypisów
  function wrapWords(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) {
            return;
          }
          if (/^\s+$/.test(part)) {
            fragment.append(part);
            return;
          }
          const word = document.createElement("span");
          word.className = "wd";
          word.textContent = part;
          words.push(word);
          fragment.append(word);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "SUP") {
        wrapWords(child);
      }
    });
  }
  wrapWords(sentence);

  // siatka kropek 18 x 15
  const svg = findOne(".dots svg", section);
  const columns = 18;
  const rows = 15;
  const dotCount = columns * rows;
  const dots = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      dots.push(svgElement("circle", { cx: 10 + column * 20, cy: 10 + row * 20, r: 6.2 }, svg));
    }
  }

  // kolejność zapalania: ukośna fala z lekkim losowym szumem
  const fillOrder = dots
    .map((dot, index) => ({
      dot,
      key: (index % columns) + Math.floor(index / columns) * 1.15 + Math.random() * 2.2,
    }))
    .sort((first, second) => first.key - second.key)
    .map((entry) => entry.dot);

  const marketDots = new Set();
  for (let market = 0; market < 26; market++) {
    marketDots.add(fillOrder[Math.floor((market + 0.5) * dotCount / 26)]);
  }

  const counter = findOne(".cnt b", section);
  let litWords = 0;
  let litDots = 0;

  /* Przełącza klasę tylko elementów między starą a nową liczbą zapalonych
     (przy scrollu to zwykle kilka sztuk, nie wszystkie 270 kropek). */
  function lightRange(items, from, to, apply) {
    const first = Math.min(from, to);
    const last = Math.max(from, to);
    for (let index = first; index < last; index++) {
      apply(items[index], index < to);
    }
  }

  function update() {
    updateQueued = false;
    if (P.current !== "pestel") {
      return; // widok ukryty
    }
    const box = section.getBoundingClientRect();
    const scrollSpan = box.height - innerHeight;
    const progress = REDUCED_MOTION ? 1 : Math.min(1, Math.max(0, -box.top / scrollSpan));

    const wordCount = Math.round(Math.min(1, progress / 0.7) * words.length);
    if (wordCount !== litWords) {
      lightRange(words, litWords, wordCount, (word, on) => word.classList.toggle("on", on));
      litWords = wordCount;
    }

    const dotProgress = Math.min(1, Math.max(0, (progress - 0.05) / 0.85));
    const dotsOn = Math.round(dotProgress * dotCount);
    if (dotsOn !== litDots) {
      lightRange(fillOrder, litDots, dotsOn, (dot, on) => {
        dot.classList.toggle("on", on);
        dot.classList.toggle("hot", on && marketDots.has(dot));
      });
      counter.textContent = (dotsOn * 10).toLocaleString("pl-PL");
      litDots = dotsOn;
    }
  }

  // scroll zbiera się do jednej aktualizacji na klatkę (jak updateBar w core.js)
  let updateQueued = false;
  addEventListener("scroll", () => {
    if (!updateQueued && P.current === "pestel") {
      updateQueued = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  return { update };
}

/* ===== Haki rozdziału ===== */

let brandStory = null;

P.chapter("pestel", {
  init(view) {
    drawPestelCharts();
    brandStory = createBrandStory(view);
  },

  // wysokość pasa i pozycja liczą się od nowa przy każdym wejściu
  show() {
    if (brandStory) {
      brandStory.update();
    }
  },

  resize() {
    if (brandStory) {
      brandStory.update();
    }
  },

  /* Wynik na stronie głównej: sześć liter z oceną. */
  result() {
    const items = PESTEL_FACTORS.map((factor) => (
      "<li>" +
        '<a href="#/pestel/' + factor.anchor + '" title="' + factor.name + ": " + factor.meaning + '">' +
          "<b>" + factor.letter + "</b>" +
          '<span class="' + factor.tone + '">' + factor.sign + "</span>" +
        "</a>" +
      "</li>"
    ));
    return (
      '<ul class="sigs" aria-label="Oceny czynników PESTEL, ocena własna">' + items.join("") + "</ul>" +
      '<small class="own">ocena własna</small>'
    );
  },

  /* Warstwa mapy: koła o polu proporcjonalnym do ludności gminy, pinezki
     z nazwą i liczbą. Pinezka pokazuje kartę z opisem z „Planu wejścia”. */
  layer(scene) {
    const largest = PESTEL_PLACES[0].population;

    // koła ludności: od największego, żeby mniejsze leżały na wierzchu
    PESTEL_PLACES.forEach((place, index) => {
      scene.add("circle", {
        class: "area",
        cx: place.x,
        cy: place.y,
        r: (46 * Math.sqrt(place.population / largest)).toFixed(1),
        style: "--d:" + (0.25 + index * 0.11 + Math.random() * 0.08).toFixed(2) + "s",
      });
    });

    PESTEL_PLACES.forEach((place, index) => {
      const pin = scene.add("g", {
        class: "pin" + (place.capital ? " cap" : ""),
        tabindex: 0,
        role: "button",
        "aria-label": place.name + ", " + formatPopulation(place.population) + " mieszkańców gminy",
        style: "--d:" + (0.55 + index * 0.13).toFixed(2) + "s",
      });
      const ping = scene.add("circle", { class: "ping", cx: place.x, cy: place.y, r: 6 }, pin);
      scene.add("circle", { class: "dot", cx: place.x, cy: place.y, r: 6 }, pin);
      scene.add("text", {
        class: "cn",
        x: place.label.x,
        y: place.label.y,
        "text-anchor": place.label.anchor,
      }, pin).textContent = place.name;
      scene.add("text", {
        class: "cp",
        x: place.label.x,
        y: place.label.y + 17,
        "text-anchor": place.label.anchor,
      }, pin).textContent = formatPopulation(place.population) + (place.municipality ? "*" : "");

      scene.card(pin, () => (
        '<div class="o">Lokalizacja 0' + (index + 1) + " · " + (place.municipality || "gmina") + "</div>" +
        '<div class="t">' + place.name + "</div>" +
        '<div class="d txt">' + formatPopulation(place.population) + " mieszkańców" +
          (place.municipality ? " (cała " + place.municipality + ")" : " gminy") + ", spis 2023. " + place.note + "</div>" +
        '<div class="x"><a href="#/pestel/plan">Plan wejścia →</a></div>'
      ));

      // każda pinezka „oddycha” we własnym, losowym rytmie; stolica częściej
      const [minDelay, maxDelay] = place.capital ? [2200, 5200] : [4200, 11000];
      scene.every(() => scene.pulse(ping), minDelay, maxDelay);
    });

    scene.caption('Ludność gmin, spis 2023. *gmina Kotor.<sup><a href="#z3" aria-label="Źródło 3">3</a></sup>');
  },
});
