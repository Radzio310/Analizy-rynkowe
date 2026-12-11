/* =====================================================================
   Rozdział 03: Atrakcyjność (analiza sektora wg Portera)
   Znaczniki [Z]/[S]/[O] i przypisy, tarcza obrotu w hero, wykres udziałów,
   mapa grup strategicznych, krzyż pięciu sił z panelami, tablica Z.10
   z suwakami, wynik i warstwa mapy na stronie głównej.
   Dane: atrakcyjnosc.dane.js (P.data.atrakcyjnosc).
   ===================================================================== */

/* ===== Stałe ===== */

const AT_MARK_NAMES = {
  Z: "dana ze źródła",
  S: "szacunek własny",
  O: "ocena własna",
};

/* Krzyż: układ jak na rysunku Portera (nowi konkurenci u góry, substytuty
   u dołu, dostawcy po lewej, nabywcy po prawej). Oceny B i C to słowo
   z notatki (ŚREDNIA [O]), więc pokazujemy je na skali trzech stopni. */
const AT_CROSS = {
  width: 680,
  height: 760,
  centerX: 340,
  centerY: 380,
  nodeRadius: 50,
  coreRadius: 124,
};

const AT_FORCES = [
  { id: "b", label: "Nowi konkurenci", x: 340, y: 120, labelY: 50,
    spoken: "Groźba pojawienia się nowych konkurentów: średnia",
    segments: 3, value: 2, text: "średnia" },
  { id: "d", label: "Dostawcy", x: 80, y: 380, labelY: 470,
    spoken: "Siła oddziaływania dostawców: średnio 2,4 na 5",
    segments: 5, value: 2.4, text: "2,4", unit: "/5" },
  { id: "e", label: "Nabywcy", x: 600, y: 380, labelY: 470,
    spoken: "Siła oddziaływania nabywców: średnio 2,25 na 5",
    segments: 5, value: 2.25, text: "2,25", unit: "/5" },
  { id: "c", label: "Substytuty", x: 340, y: 640, labelY: 736,
    spoken: "Groźba pojawienia się substytutów: średnia",
    segments: 3, value: 2, text: "średnia" },
];

const AT_PANEL_IDS = ["rys", "b", "c", "d", "e", "sektor"];

/* ===== Pomocnicze ===== */

function atData() {
  return P.data.atrakcyjnosc;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Liczba po polsku z przecinkiem: 57.33 -> „57,3”. */
function formatDecimal(value, digits) {
  return value.toLocaleString("pl-PL", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatPercent(total, maximum) {
  return formatDecimal(total / maximum * 100, 1) + "%";
}

function sourceSupHtml(numbers) {
  const links = numbers.map((number) => (
    '<a href="#at-z' + number + '" aria-label="Źródło ' + number + '">' + number + "</a>"
  ));
  return "<sup>" + links.join(",") + "</sup>";
}

/* Element jest choć trochę na ekranie (mikroruchy poza ekranem nie mają sensu). */
function isOnScreen(element) {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < innerHeight && box.width > 0;
}

/* Łuk okręgu od kąta do kąta (stopnie, 0 = godzina 12, zgodnie z zegarem). */
function arcPath(centerX, centerY, radius, startAngle, endAngle) {
  const toPoint = (angle) => {
    const radians = (angle - 90) * Math.PI / 180;
    return [
      (centerX + radius * Math.cos(radians)).toFixed(2),
      (centerY + radius * Math.sin(radians)).toFixed(2),
    ];
  };
  const [startX, startY] = toPoint(startAngle);
  const [endX, endY] = toPoint(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return "M" + startX + " " + startY + "A" + radius + " " + radius + " 0 " + largeArc + " 1 " + endX + " " + endY;
}

/* Powtarzanie akcji w losowych odstępach; wszystko kasuje stop().
   Przy reduce motion nic się nie uruchamia. */
function createTicker() {
  const timers = new Set();
  return {
    every(action, minDelay, maxDelay) {
      if (REDUCED_MOTION) {
        return;
      }
      const schedule = () => {
        const delay = typeof minDelay === "function"
          ? minDelay()
          : minDelay + Math.random() * (maxDelay - minDelay);
        const timer = setTimeout(() => {
          timers.delete(timer);
          action();
          schedule();
        }, delay);
        timers.add(timer);
      };
      schedule();
    },
    stop() {
      timers.forEach(clearTimeout);
      timers.clear();
    },
  };
}

/* ===== Znaczniki z notatki: [Z, S11] -> znacznik + przypis, bd. -> brak danych ===== */

const AT_MARK_PATTERN = /\[([^\]\n]+)\]|bd\./g;

/* Zwraca element ze znacznikami albo null, gdy nawias nie jest znacznikiem
   (np. „Podstawa [źródło]” w nagłówku tablicy). */
function buildMarkToken(content) {
  const items = content.split(/\s*,\s*/);
  const valid = items.every((item) => (
    item in AT_MARK_NAMES || item === "skrypt" || /^S\d+$/.test(item)
  ));
  if (!valid) {
    return null;
  }

  const wrapper = document.createElement("span");
  wrapper.className = "at-marks";
  const sources = [];
  items.forEach((item) => {
    if (item in AT_MARK_NAMES) {
      const mark = document.createElement("abbr");
      mark.className = "at-mk at-mk-" + item.toLowerCase();
      mark.title = AT_MARK_NAMES[item];
      mark.textContent = item;
      wrapper.append(mark);
    } else if (item === "skrypt") {
      const note = document.createElement("small");
      note.className = "at-mk-note";
      note.textContent = "skrypt";
      wrapper.append(note);
    } else {
      sources.push(Number(item.slice(1)));
    }
  });
  if (sources.length) {
    wrapper.insertAdjacentHTML("beforeend", sourceSupHtml(sources));
  }
  return wrapper;
}

function buildMissingMark() {
  const missing = document.createElement("span");
  missing.className = "at-bd";
  missing.title = "brak danych";
  missing.textContent = "bd.";
  return missing;
}

function renderMarksInTextNode(textNode) {
  const text = textNode.data;
  const fragment = document.createDocumentFragment();
  let lastIndex = 0;
  let changed = false;
  let match;

  AT_MARK_PATTERN.lastIndex = 0;
  while ((match = AT_MARK_PATTERN.exec(text))) {
    let replacement = null;
    if (match[1]) {
      replacement = buildMarkToken(match[1]);
    } else {
      // „bd.” tylko jako osobne słowo
      const before = text[match.index - 1] || " ";
      if (!/[\p{L}\d]/u.test(before)) {
        replacement = buildMissingMark();
      }
    }
    if (!replacement) {
      continue;
    }
    fragment.append(text.slice(lastIndex, match.index), replacement);
    lastIndex = match.index + match[0].length;
    changed = true;
  }

  if (changed) {
    fragment.append(text.slice(lastIndex));
    textNode.replaceWith(fragment);
  }
}

function renderMarks(root) {
  const skipped = "svg, script, style, template, sup, abbr, .sources";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!/\[|bd\./.test(node.data)) {
        return NodeFilter.FILTER_REJECT;
      }
      return node.parentElement.closest(skipped) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }
  textNodes.forEach(renderMarksInTextNode);
}

/* Przypisy rozdziału: karta źródła i przejście do listy. Źródło bez adresu
   (wyszukiwanie własne) dostaje własną kartę, bo karta z core.js wymaga linku. */
function bindSourceLinks(view) {
  findAll("sup a", view).forEach((link) => {
    const source = findOne('[id="' + link.getAttribute("href").slice(1) + '"]', view);
    if (source && !findOne("a[href^='http']", source)) {
      link.cardHtml = () => (
        '<div class="o">Źródło ' + link.textContent + " · " + escapeHtml(findOne("b", source).textContent) + "</div>" +
        '<div class="t">' + escapeHtml(findOne("span", source).textContent) + "</div>" +
        '<div class="x"><a href="' + link.getAttribute("href") + '" data-go>Przejdź do listy</a></div>'
      );
    }
    P.bindPreview(link);
  });
}

/* ===== Hero: tarcza obrotu (1000 kropek = 100% obrotu detalicznego) =====
   Kropki ułożone spiralą słonecznika. Od środka: odzież (akcent), obuwie
   (czerń), tkaniny (szarość), reszta obrotu (linia). Rok zmienia przyciski
   albo stuknięcie w tarczę. Obrót w EUR jest tylko dla 2023 r., reszta bd. */

function createMarketDisc(view) {
  const figure = findOne(".at-disc", view);
  const svg = findOne(".at-disc-svg", figure);
  const retail = atData().retail;
  const dotCount = 1000;
  const spacing = 236 / Math.sqrt(dotCount);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const dots = [];

  for (let index = 0; index < dotCount; index++) {
    const radius = spacing * Math.sqrt(index + 0.5);
    const angle = index * goldenAngle;
    dots.push(svgElement("circle", {
      class: "at-dot",
      cx: (260 + radius * Math.cos(angle)).toFixed(1),
      cy: (260 + radius * Math.sin(angle)).toFixed(1),
      r: (spacing * 0.36).toFixed(2),
      style: "--d:" + (index * 1.1 + Math.random() * 90).toFixed(0) + "ms",
    }, svg));
  }

  let yearIndex = retail.years.length - 1;

  function readout(key, html) {
    findOne('[data-read="' + key + '"]', figure).innerHTML = html;
  }

  function showYear(index) {
    yearIndex = index;
    const clothing = Math.round(retail.clothing[index] * 10);
    const shoes = Math.round(retail.shoes[index] * 10);
    const fabrics = Math.round(retail.fabrics[index] * 10);
    dots.forEach((dot, dotIndex) => {
      let kind = "";
      if (dotIndex < clothing) {
        kind = "pk";
      } else if (dotIndex < clothing + shoes) {
        kind = "ink";
      } else if (dotIndex < clothing + shoes + fabrics) {
        kind = "gy";
      }
      dot.setAttribute("class", "at-dot " + kind);
    });

    readout("clothing", formatDecimal(retail.clothing[index], 1) + "%");
    readout("shoes", formatDecimal(retail.shoes[index], 1) + "%");
    readout("fabrics", formatDecimal(retail.fabrics[index], 1) + "%");
    const turnover = retail.turnover[index];
    readout("turnover", turnover
      ? turnover.toLocaleString("pl-PL").replace(/\s/g, " ") + " mln EUR"
      : '<span class="at-bd" title="brak danych">bd.</span>');

    findAll(".at-years button", figure).forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.year) === index));
    });
  }

  findOne(".at-years", figure).addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) {
      showYear(Number(button.dataset.year));
    }
  });

  // stuknięcie w tarczę: następny rok
  svg.addEventListener("click", () => showYear((yearIndex + 1) % retail.years.length));

  showYear(yearIndex);

  // mikroruch: pojedyncze kropki odzieży „mrugają” w losowych chwilach
  function twinkle() {
    if (!isOnScreen(svg)) {
      return;
    }
    const pinkDots = dots.filter((dot) => dot.classList.contains("pk"));
    const dot = pinkDots[Math.floor(Math.random() * pinkDots.length)];
    dot.classList.remove("go");
    void dot.getBoundingClientRect();
    dot.classList.add("go");
  }
  svg.addEventListener("animationend", (event) => event.target.classList.remove("go"));

  return {
    start(ticker) {
      ticker.every(twinkle, 700, 2600);
      ticker.every(twinkle, 1500, 4200);
    },
  };
}

/* ===== Wykres udziałów 2014–2023 ===== */

function drawSharesChart() {
  const retail = atData().retail;
  // na telefonie węższy viewBox, żeby osie i lata miały ok. 11 px zamiast ok. 6 px
  const sharesSvg = document.getElementById("at-c-shares");
  if (sharesSvg && window.matchMedia("(max-width: 640px)").matches) {
    sharesSvg.setAttribute("viewBox", "0 0 350 240");
  }
  P.lineChart("at-c-shares", {
    labels: retail.years,
    min: 0,
    max: 6,
    step: 1,
    every: 1,
    unit: "%",
    series: [
      { values: retail.fabrics, color: CHART_MUTED_SERIES, width: 2, dots: true },
      { values: retail.shoes, color: P.token("--ink"), dots: true },
      { values: retail.clothing, color: P.token("--accent"), dots: true },
    ],
  });
}

/* ===== Mapa grup strategicznych [O] ===== */

function createGroupMap(view) {
  const figure = findOne(".at-groups", view);
  const svg = findOne(".at-groups-svg", figure);
  const readout = findOne(".at-groups-read", figure);
  const data = atData();
  const plot = { left: 78, right: 660, top: 24, bottom: 372 };
  const xAt = (value) => plot.left + value * (plot.right - plot.left);
  const yAt = (value) => plot.bottom - value * (plot.bottom - plot.top);
  const items = [];

  // osie ze strzałkami
  svgElement("path", {
    class: "at-axis",
    d: "M" + plot.left + " " + plot.bottom + "H" + (plot.right + 8) + "M" + plot.left + " " + plot.bottom + "V" + (plot.top - 8),
  }, svg);
  svgElement("path", {
    class: "at-axis",
    d: "M" + (plot.right + 1) + " " + (plot.bottom - 5) + "l7 5-7 5M" + (plot.left - 5) + " " + (plot.top - 7) + "l5-7 5 7",
  }, svg);
  const axisLabels = [
    { text: "cena niska", x: plot.left, y: plot.bottom + 30, anchor: "start" },
    { text: "cena wysoka", x: plot.right, y: plot.bottom + 30, anchor: "end" },
    { text: "pozycjonowanie cenowe", x: (plot.left + plot.right) / 2, y: plot.bottom + 30, anchor: "middle", strong: true },
    { text: "sieci w galeriach", x: plot.left - 14, y: plot.top + 6, anchor: "end", vertical: true },
    { text: "lokalnie i online", x: plot.left - 14, y: plot.bottom, anchor: "start", vertical: true },
  ];
  axisLabels.forEach((label) => {
    const text = svgElement("text", {
      class: "at-axis-label" + (label.strong ? " strong" : ""),
      x: label.x,
      y: label.y,
      "text-anchor": label.anchor,
    }, svg);
    if (label.vertical) {
      text.setAttribute("transform", "rotate(-90 " + label.x + " " + label.y + ")");
    }
    text.textContent = label.text;
  });

  function addItem(group, describe) {
    group.setAttribute("tabindex", "0");
    group.setAttribute("role", "button");
    group.setAttribute("aria-pressed", "false");
    items.push({ group, describe });
    group.addEventListener("click", () => select(group));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(group);
      }
    });
  }

  // luka rynkowa: przerywany kontur
  const gap = data.strategicGap;
  const gapGroup = svgElement("g", { class: "at-grp-drift" }, svg);
  const gapInner = svgElement("g", { class: "at-grp at-gap", style: "--i:4", "aria-label": "Luka rynkowa, ocena własna" }, gapGroup);
  svgElement("ellipse", {
    cx: xAt(gap.x),
    cy: yAt(gap.y),
    rx: gap.radiusX * (plot.right - plot.left),
    ry: gap.radiusY * (plot.bottom - plot.top),
  }, gapInner);
  svgElement("text", { x: xAt(gap.x), y: yAt(gap.y) + 6, "text-anchor": "middle" }, gapInner).textContent = "luka";
  addItem(gapInner, () => (
    "<b>Luka [O]</b> Tania moda z szerokim asortymentem (damska, męska, dziecięca) w mniejszych " +
    "miastach (Bijelo Polje, Tuzi, Ulcinj), gdzie galerie międzynarodowych sieci nie sięgają."
  ));

  // cztery grupy
  data.strategicGroups.forEach((group, index) => {
    const drift = svgElement("g", { class: "at-grp-drift" }, svg);
    const inner = svgElement("g", {
      class: "at-grp",
      style: "--i:" + index,
      "aria-label": "Grupa " + group.number + ": " + group.name,
    }, drift);
    svgElement("ellipse", {
      cx: xAt(group.x),
      cy: yAt(group.y),
      rx: group.radiusX * (plot.right - plot.left),
      ry: group.radiusY * (plot.bottom - plot.top),
    }, inner);
    svgElement("text", {
      class: "at-grp-n",
      x: xAt(group.x),
      y: yAt(group.y) - 4,
      "text-anchor": "middle",
    }, inner).textContent = group.number;
    svgElement("text", {
      class: "at-grp-l",
      x: xAt(group.x),
      y: yAt(group.y) + 20,
      "text-anchor": "middle",
    }, inner).textContent = group.short;
    addItem(inner, () => (
      "<b>Grupa " + group.number + " „" + escapeHtml(group.name) + "”</b> " +
      escapeHtml(group.members) + (group.note ? " " + escapeHtml(group.note) : "")
    ));
    drift.dataset.drift = "1";
  });

  // Sinsay: kropka z „pingiem” i strzałka w stronę luki
  const sinsay = data.strategicSinsay;
  const sinsayX = xAt(sinsay.x);
  const sinsayY = yAt(sinsay.y);
  svgElement("path", {
    class: "at-sinsay-arrow",
    d: "M" + (sinsayX - 12) + " " + (sinsayY - 3) + "L" + (xAt(gap.x) + 40) + " " + (yAt(gap.y) + 2),
  }, svg);
  const sinsayGroup = svgElement("g", { class: "at-sinsay", "aria-label": "Sinsay" }, svg);
  const ping = svgElement("circle", { class: "at-sinsay-ping", cx: sinsayX, cy: sinsayY, r: 9 }, sinsayGroup);
  svgElement("circle", { class: "at-sinsay-dot", cx: sinsayX, cy: sinsayY, r: 9 }, sinsayGroup);
  svgElement("text", { x: sinsayX + 16, y: sinsayY + 24 }, sinsayGroup).textContent = "Sinsay";
  addItem(sinsayGroup, () => (
    "<b>Sinsay</b> W dolnym, tańszym rogu grupy 1; konkuruje przede wszystkim ceną z grupą 2. " +
    "Położenie jest oceną własną."
  ));

  function select(group) {
    items.forEach((item) => {
      const on = item.group === group;
      item.group.classList.toggle("on", on);
      item.group.setAttribute("aria-pressed", String(on));
      if (on) {
        readout.innerHTML = item.describe();
      }
    });
    renderMarks(readout);
  }

  select(sinsayGroup);

  // mikroruch: grupy przesuwają się o 1–3 px, każda w swoim czasie; Sinsay pulsuje
  const drifts = findAll("[data-drift]", svg);
  function driftOne() {
    if (!isOnScreen(svg)) {
      return;
    }
    const drift = drifts[Math.floor(Math.random() * drifts.length)];
    const offsetX = (Math.random() * 6 - 3).toFixed(1);
    const offsetY = (Math.random() * 6 - 3).toFixed(1);
    drift.style.transform = "translate(" + offsetX + "px," + offsetY + "px)";
  }
  function pingSinsay() {
    if (!isOnScreen(svg)) {
      return;
    }
    ping.classList.remove("go");
    void ping.getBoundingClientRect();
    ping.classList.add("go");
  }
  svg.addEventListener("animationend", (event) => event.target.classList.remove("go"));

  return {
    start(ticker) {
      ticker.every(driftOne, 1400, 3800);
      ticker.every(pingSinsay, 2600, 6400);
    },
  };
}

/* ===== Tablice czynników D i E (7 czynników z rys. Z.1) ===== */

function factorTableHtml(set) {
  const headerCells = set.factors.map((factor, index) => (
    '<th class="num" scope="col"><abbr title="' + escapeHtml(factor) + '">' + (index + 1) + "</abbr></th>"
  ));
  const rows = set.groups.map((group, rowIndex) => {
    const factorCells = group.values.map((value, index) => (
      '<td class="num at-f" data-l="' + (index + 1) + '" style="--v:' + (value / 5) + "; --k:" + index + "; --r:" + rowIndex + '">' +
        '<i aria-hidden="true"></i><span>' + value + "</span>" +
      "</td>"
    ));
    const pips = [1, 2, 3, 4, 5].map((step) => '<i class="' + (step <= group.rating ? "on" : "") + '"></i>');
    return (
      "<tr>" +
        '<th scope="row"><b>' + group.code + "</b> " + escapeHtml(group.name) +
          (group.why ? '<small class="at-why">' + escapeHtml(group.why) + "</small>" : "") +
        "</th>" +
        factorCells.join("") +
        '<td class="num at-avg-cell" data-l="Średnia (skrypt)">' + group.average + "</td>" +
        '<td class="num at-rate" data-l="Ocena 0-5"><b>' + group.rating + "</b>" +
          '<span class="at-pips" aria-hidden="true">' + pips.join("") + "</span>" +
        "</td>" +
      "</tr>"
    );
  });
  const legend = set.factors.map((factor) => "<li>" + escapeHtml(factor) + "</li>");

  return (
    '<ol class="at-flist">' + legend.join("") + "</ol>" +
    '<table class="at-ft">' +
      "<thead><tr>" +
        "<th>" + escapeHtml(set.groupHeader) + "</th>" +
        headerCells.join("") +
        '<th class="num">Średnia (skrypt)</th>' +
        '<th class="num">Ocena 0-5</th>' +
      "</tr></thead>" +
      "<tbody>" + rows.join("") + "</tbody>" +
    "</table>"
  );
}

function renderFactorTables(view) {
  findAll(".at-factors", view).forEach((container) => {
    container.innerHTML = factorTableHtml(atData()[container.dataset.set]);
  });
}

/* ===== Stan oceny (tablica Z.10): wartości czytelnika i autora ===== */

const atScore = {
  author: [],
  values: [],
  listeners: [],

  setup() {
    this.author = atData().criteria.map((criterion) => criterion.score);
    this.values = this.author.slice();
    const total = this.total();
    if (total !== atData().criteriaTotal) {
      console.error("Tablica Z.10: suma " + total + " różni się od notatki (" + atData().criteriaTotal + ").");
    }
  },

  total(values = this.values) {
    return atData().criteria.reduce((sum, criterion, index) => sum + criterion.weight * values[index], 0);
  },

  authorTotal() {
    return this.total(this.author);
  },

  isAuthor() {
    return this.values.every((value, index) => value === this.author[index]);
  },

  set(index, value) {
    this.values[index] = value;
    this.listeners.forEach((listener) => listener());
  },

  reset() {
    this.values = this.author.slice();
    this.listeners.forEach((listener) => listener());
  },

  onChange(listener) {
    this.listeners.push(listener);
  },
};

/* Liczba na ekranie dobiega do nowej wartości (raz, bez odbicia). */
function tweenNumber(element, target) {
  const start = Number(element.dataset.value || element.textContent) || 0;
  element.dataset.value = target;
  if (REDUCED_MOTION || start === target) {
    element.textContent = target;
    return;
  }
  const duration = 520;
  const startTime = performance.now();
  function step(now) {
    if (Number(element.dataset.value) !== target) {
      return; // w międzyczasie przyszła nowsza wartość
    }
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}

/* ===== Tablica Z.10 z suwakami ===== */

function scoreRowHtml(criterion, index) {
  const weightDots = [1, 2, 3].map((step) => '<i class="' + (step <= criterion.weight ? "on" : "") + '"></i>');
  const notches = [0, 1, 2, 3, 4].map((step) => '<i class="at-notch" style="--k:' + step + '"></i>');
  return (
    '<tr id="at-k' + (index + 1) + '" data-index="' + index + '">' +
      '<td class="num at-lp">' + (index + 1) + "</td>" +
      '<th scope="row">' +
        '<span class="at-k-name">' + escapeHtml(criterion.name) + "</span>" +
        '<small class="at-why">' + escapeHtml(criterion.why) + "</small>" +
      "</th>" +
      '<td class="at-weight">' +
        '<span class="at-wdots" aria-hidden="true">' + weightDots.join("") + "</span>" +
        '<span class="at-wnum"><span class="at-wlabel">waga </span>' + criterion.weight + "</span>" +
      "</td>" +
      '<td class="at-value">' +
        '<div class="at-range" style="--author:' + criterion.score + "; --value:" + criterion.score + '">' +
          '<span class="at-rail" aria-hidden="true">' +
            '<i class="at-fill"></i>' + notches.join("") + '<i class="at-author"></i>' +
          "</span>" +
          '<input type="range" min="1" max="5" step="1" value="' + criterion.score + '"' +
            ' aria-label="' + escapeHtml(criterion.name) + ', wartość w sektorze od 1 do 5">' +
        "</div>" +
        '<output class="at-out">' + criterion.score + "</output>" +
        '<span class="at-was">autor: ' + criterion.score + "</span>" +
      "</td>" +
      '<td class="num at-ws">' +
        '<i class="at-wbar" aria-hidden="true"></i>' +
        "<output>" + criterion.weight * criterion.score + "</output>" +
      "</td>" +
    "</tr>"
  );
}

function createScoreTable(view) {
  const section = findOne("#at-tab", view);
  const body = findOne(".at-z10 tbody", section);
  const criteria = atData().criteria;
  body.innerHTML = criteria.map(scoreRowHtml).join("");
  const rows = findAll("tr", body);

  function describe(value, authorValue) {
    return value === authorValue ? value + ", ocena autora" : value + ", autor: " + authorValue;
  }

  function syncRow(row) {
    const index = Number(row.dataset.index);
    const value = atScore.values[index];
    const authorValue = atScore.author[index];
    const weighted = criteria[index].weight * value;
    const input = findOne("input", row);
    input.value = value;
    input.setAttribute("aria-valuetext", describe(value, authorValue));
    findOne(".at-range", row).style.setProperty("--value", value);
    findOne(".at-out", row).textContent = value;
    findOne(".at-ws output", row).textContent = weighted;
    row.style.setProperty("--w", weighted / 15);
    row.classList.toggle("moved", value !== authorValue);
  }

  rows.forEach((row) => {
    const index = Number(row.dataset.index);
    findOne("input", row).addEventListener("input", (event) => {
      atScore.set(index, Number(event.target.value));
    });
    syncRow(row);
  });

  const resetButton = findOne(".at-reset", section);
  resetButton.addEventListener("click", () => atScore.reset());

  atScore.onChange(() => {
    rows.forEach(syncRow);
    resetButton.disabled = atScore.isAuthor();
  });
}

/* Wszystkie miejsca z łączną oceną: stopka tablicy, dok, panel sektora. */
function syncTotals(view) {
  const total = atScore.total();
  const maximum = atData().criteriaMax;
  findAll("[data-total]", view).forEach((element) => tweenNumber(element, total));
  findAll("[data-percent]", view).forEach((element) => {
    element.textContent = formatPercent(total, maximum);
  });

  const who = findOne(".at-dock-who", view);
  const authorTotal = atScore.authorTotal();
  if (atScore.isAuthor()) {
    who.innerHTML = "ocena autora · " + formatPercent(total, maximum);
  } else {
    const difference = total - authorTotal;
    who.innerHTML = "twoja ocena · <b>autor: " + authorTotal + "</b> (" + (difference > 0 ? "+" : "−") + Math.abs(difference) + ")";
  }
  findOne("#at-tab", view).classList.toggle("moved", !atScore.isAuthor());

  // panel sektora: pozycje 4 i 5 tablicy oraz łączna ocena
  findAll("[data-criterion]", view).forEach((element) => {
    const key = element.dataset.criterion;
    if (key === "total") {
      element.textContent = total + " z " + maximum + " (" + formatPercent(total, maximum) + ")";
    } else {
      element.textContent = atScore.values[Number(key)] + "/5";
    }
  });
}

/* ===== Krzyż pięciu sił ===== */

function drawGauge(parent, force, centerX, centerY, radius) {
  const gap = force.segments === 3 ? 10 : 8;
  const span = 360 / force.segments;
  for (let segment = 0; segment < force.segments; segment++) {
    const start = segment * span + gap / 2;
    const end = (segment + 1) * span - gap / 2;
    svgElement("path", { class: "at-seg", d: arcPath(centerX, centerY, radius, start, end) }, parent);
    const lit = Math.max(0, Math.min(1, force.value - segment));
    if (lit > 0) {
      svgElement("path", {
        class: "at-seg at-seg-on",
        d: arcPath(centerX, centerY, radius, start, start + (end - start) * lit),
      }, parent);
    }
  }
}

function createCross(view, onSelect) {
  const svg = findOne(".at-cross", view);
  const geometry = AT_CROSS;
  const centerX = geometry.centerX;
  const centerY = geometry.centerY;
  const arms = {};
  const nodes = {};
  const flows = svgElement("g", { class: "at-flows" }, svg);
  let selected = "rys";

  // ramiona: od krawędzi węzła do krawędzi środka, z grotem
  AT_FORCES.forEach((force) => {
    const deltaX = centerX - force.x;
    const deltaY = centerY - force.y;
    const length = Math.hypot(deltaX, deltaY);
    const unitX = deltaX / length;
    const unitY = deltaY / length;
    const fromX = force.x + unitX * (geometry.nodeRadius + 16);
    const fromY = force.y + unitY * (geometry.nodeRadius + 16);
    const toX = centerX - unitX * (geometry.coreRadius + 14);
    const toY = centerY - unitY * (geometry.coreRadius + 14);
    const arm = svgElement("g", { class: "at-arm", "data-force": force.id }, svg);
    svgElement("path", {
      class: "at-arm-line",
      pathLength: 1,
      d: "M" + fromX.toFixed(1) + " " + fromY.toFixed(1) + "L" + toX.toFixed(1) + " " + toY.toFixed(1),
    }, arm);
    const headAngle = Math.atan2(unitY, unitX) * 180 / Math.PI;
    svgElement("path", {
      class: "at-arm-head",
      d: "M-9 -7L0 0L-9 7",
      transform: "translate(" + toX.toFixed(1) + " " + toY.toFixed(1) + ") rotate(" + headAngle.toFixed(1) + ")",
    }, arm);
    arms[force.id] = { element: arm, fromX, fromY, toX, toY, unitX, unitY };
  });
  svg.appendChild(flows);

  // środek: sektor z łączną oceną i 15 kreskami kryteriów (długość = ocena ważona)
  const core = svgElement("g", {
    class: "at-node at-core",
    tabindex: 0,
    role: "button",
    "aria-controls": "at-sektor",
    "aria-expanded": "false",
    "aria-label": "Sektor, rywalizacja. Rozwiń szczegóły.",
  }, svg);
  svgElement("circle", { class: "at-core-disc", cx: centerX, cy: centerY, r: geometry.coreRadius - 10 }, core);
  svgElement("circle", { class: "at-core-track", cx: centerX, cy: centerY, r: geometry.coreRadius }, core);
  const scoreArc = svgElement("circle", {
    class: "at-core-arc",
    cx: centerX,
    cy: centerY,
    r: geometry.coreRadius,
    pathLength: 150,
    transform: "rotate(-90 " + centerX + " " + centerY + ")",
  }, core);
  const ticks = atData().criteria.map((criterion, index) => {
    const angle = -75 + index * 24;
    const holder = svgElement("g", { transform: "rotate(" + angle + " " + centerX + " " + centerY + ")" }, core);
    return svgElement("rect", {
      class: "at-tick",
      x: centerX - 2,
      y: centerY - 112,
      width: 4,
      height: 26,
      rx: 2,
      style: "--i:" + index,
    }, holder);
  });
  // napisy mieszczą się w kole kresek (promień 84), żeby nie wchodzić na ramiona
  svgElement("text", { class: "at-core-label", x: centerX, y: centerY - 46, "text-anchor": "middle" }, core).textContent = "Sektor";
  const scoreText = svgElement("text", { class: "at-core-num", x: centerX, y: centerY + 20, "text-anchor": "middle" }, core);
  scoreText.textContent = "0";
  const maxText = svgElement("text", { class: "at-core-max", x: centerX, y: centerY + 46, "text-anchor": "middle" }, core);
  maxText.textContent = "/150";
  const whoText = svgElement("text", { class: "at-core-who", x: centerX, y: centerY + 69, "text-anchor": "middle" }, core);
  nodes.sektor = core;

  // cztery siły
  AT_FORCES.forEach((force, index) => {
    const node = svgElement("g", {
      class: "at-node",
      tabindex: 0,
      role: "button",
      "aria-controls": "at-" + force.id,
      "aria-expanded": "false",
      "aria-label": force.spoken + ". Rozwiń szczegóły.",
      style: "--i:" + index,
    }, svg);
    svgElement("circle", { class: "at-node-halo", cx: force.x, cy: force.y, r: geometry.nodeRadius + 14 }, node);
    svgElement("circle", { class: "at-node-disc", cx: force.x, cy: force.y, r: geometry.nodeRadius }, node);
    drawGauge(node, force, force.x, force.y, geometry.nodeRadius + 7);
    const isWord = !force.unit;
    svgElement("text", {
      class: "at-node-val" + (isWord ? " word" : ""),
      x: force.x,
      y: force.y + (isWord ? 6 : 8),
      "text-anchor": "middle",
    }, node).textContent = force.text;
    if (force.unit) {
      svgElement("text", { class: "at-node-unit", x: force.x, y: force.y + 28, "text-anchor": "middle" }, node).textContent = force.unit;
    }
    svgElement("text", { class: "at-node-label", x: force.x, y: force.labelY, "text-anchor": "middle" }, node).textContent = force.label;
    nodes[force.id] = node;
  });

  // kolejność tabulacji jak czytanie rysunku: góra, lewo, środek, prawo, dół
  ["b", "d", "sektor", "e", "c"].forEach((id) => svg.appendChild(nodes[id]));

  Object.entries(nodes).forEach(([id, node]) => {
    node.addEventListener("click", (event) => onSelect(id === selected ? "rys" : id, { byKeyboard: event.detail === 0 }));
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSelect(id === selected ? "rys" : id, { byKeyboard: true });
      }
    });
  });

  function select(id) {
    selected = id;
    Object.entries(nodes).forEach(([nodeId, node]) => {
      node.classList.toggle("on", nodeId === id);
      node.setAttribute("aria-expanded", String(nodeId === id));
    });
    Object.entries(arms).forEach(([armId, arm]) => {
      arm.element.classList.toggle("on", armId === id);
    });
    svg.classList.toggle("has-on", id !== "rys");
  }

  function setScore(total, isAuthor) {
    const maximum = atData().criteriaMax;
    // Wyjątek od transform/opacity: łuk wyniku to stroke-dashoffset (atrybut SVG koła).
    scoreArc.style.strokeDashoffset = 150 - total;
    tweenNumber(scoreText, total);
    core.setAttribute("aria-label", "Sektor, rywalizacja. Łączna ocena " + total + " ze " + maximum +
      (isAuthor ? ", ocena autora" : ", ocena zmieniona przez ciebie") + ". Rozwiń szczegóły.");
    maxText.textContent = "/150 · " + formatPercent(total, maximum);
    whoText.textContent = isAuthor ? "ocena autora" : "twoja ocena";
    whoText.classList.toggle("moved", !isAuthor);
    ticks.forEach((tick, index) => {
      const weighted = atData().criteria[index].weight * atScore.values[index];
      tick.style.setProperty("--s", (Math.max(weighted, 0.6) / 15).toFixed(3));
    });
  }

  // cząstki płyną od siły do sektora; wybrana siła płynie gęściej
  function spawnFlow(force) {
    if (!isOnScreen(svg) || flows.childElementCount > 48) {
      return;
    }
    const arm = arms[force.id];
    const jitter = (Math.random() * 2 - 1) * 9;
    const startX = arm.fromX - arm.unitY * jitter;
    const startY = arm.fromY + arm.unitX * jitter;
    const particle = svgElement("circle", {
      class: "at-flow" + (selected === force.id ? " on" : ""),
      cx: startX.toFixed(1),
      cy: startY.toFixed(1),
      r: (2 + Math.random() * 1.6).toFixed(1),
      style:
        "--dx:" + (arm.toX - startX).toFixed(1) + "px;" +
        "--dy:" + (arm.toY - startY).toFixed(1) + "px;" +
        "animation-duration:" + (1300 + Math.random() * 1100).toFixed(0) + "ms",
    }, flows);
    particle.addEventListener("animationend", () => particle.remove());
  }

  // od czasu do czasu jedna kreska kryterium „drga”: rywalizacja w środku
  function flickerTick() {
    if (!isOnScreen(svg)) {
      return;
    }
    const tick = ticks[Math.floor(Math.random() * ticks.length)];
    tick.classList.remove("go");
    void tick.getBoundingClientRect();
    tick.classList.add("go");
  }
  svg.addEventListener("animationend", (event) => {
    if (event.target.classList.contains("at-tick")) {
      event.target.classList.remove("go");
    }
  });

  return {
    select,
    setScore,
    start(ticker) {
      AT_FORCES.forEach((force) => {
        const strength = force.value / force.segments; // 0–1
        ticker.every(() => spawnFlow(force), () => {
          const base = 500 + Math.random() * 1900;
          return (selected === force.id ? base / 3 : base) / (strength * 2);
        });
      });
      ticker.every(flickerTick, 3000, 8000);
    },
  };
}

/* ===== Panele sił: zestawienie (rys. Z.2) albo rozwinięta siła ===== */

function createForcePanels(view, cross) {
  const band = findOne("#at-sily", view);
  const panels = {};
  AT_PANEL_IDS.forEach((id) => {
    panels[id] = findOne("#at-" + id, band);
  });
  let openId = "rys";

  function open(id, options = {}) {
    if (!panels[id]) {
      return;
    }
    const changed = id !== openId;
    openId = id;
    Object.entries(panels).forEach(([panelId, panel]) => {
      panel.hidden = panelId !== id;
    });
    cross.select(id);
    const panel = panels[id];
    if (changed && !REDUCED_MOTION) {
      panel.classList.remove("at-in");
      void panel.offsetWidth;
      panel.classList.add("at-in");
    }
    // na telefonie panel jest pod krzyżem: pokaż jego początek
    if (options.scroll && innerWidth <= PHONE_WIDTH) {
      const top = panel.getBoundingClientRect().top;
      if (top > innerHeight * 0.55 || top < 0) {
        const offset = top + scrollY - (parseFloat(getComputedStyle(ROOT).scrollPaddingTop) || 0);
        scrollTo({ top: offset, behavior: REDUCED_MOTION ? "auto" : "smooth" });
      }
    }
    if (options.byKeyboard) {
      const focusTarget = findOne(".at-back", panel) || findOne("button", panel);
      if (focusTarget) {
        focusTarget.focus({ preventScroll: true });
      }
    }
  }

  // przyciski w zestawieniu i „wstecz” w panelach
  band.addEventListener("click", (event) => {
    const button = event.target.closest("[data-open]");
    if (button) {
      open(button.dataset.open, { scroll: true, byKeyboard: event.detail === 0 });
    }
  });

  panels[openId].hidden = false;
  return {
    open,
    isPanelAnchor: (anchor) => Boolean(anchor) && AT_PANEL_IDS.includes(anchor.replace(/^at-/, "")),
    openAnchor(anchor) {
      open(anchor.replace(/^at-/, ""));
    },
    get openId() {
      return openId;
    },
  };
}

/* ===== Dok z małym krzyżem (obok tablicy Z.10) ===== */

function createDock(view) {
  const svg = findOne(".at-mini", view);
  const center = 100;
  const nodeDistance = 74;
  const directions = [[0, -1], [-1, 0], [1, 0], [0, 1]];
  directions.forEach(([directionX, directionY], index) => {
    const nodeX = center + directionX * nodeDistance;
    const nodeY = center + directionY * nodeDistance;
    svgElement("line", {
      class: "at-mini-arm",
      x1: nodeX - directionX * 16,
      y1: nodeY - directionY * 16,
      x2: center + directionX * 46,
      y2: center + directionY * 46,
    }, svg);
    svgElement("circle", { class: "at-mini-node", cx: nodeX, cy: nodeY, r: 12, style: "--i:" + index }, svg);
  });
  svgElement("circle", { class: "at-mini-track", cx: center, cy: center, r: 38 }, svg);
  const arc = svgElement("circle", {
    class: "at-mini-arc",
    cx: center,
    cy: center,
    r: 38,
    pathLength: 150,
    transform: "rotate(-90 100 100)",
  }, svg);

  // stuknięcie w mały krzyż prowadzi do dużego
  svg.addEventListener("click", () => P.jumpTo("#at-sily"));

  return {
    setScore(total) {
      // Wyjątek od transform/opacity: łuk wyniku to stroke-dashoffset.
      arc.style.strokeDashoffset = 150 - total;
      if (!REDUCED_MOTION) {
        svg.classList.remove("go");
        void svg.getBoundingClientRect();
        svg.classList.add("go");
      }
    },
  };
}

/* ===== Pasek: litera otwartej siły, gdy czarny pas jest na ekranie ===== */

function markBarLetter(view, panels) {
  const band = findOne("#at-sily", view);
  const nav = findOne('.bar-sub[data-for="atrakcyjnosc"]');
  if (!nav || P.current !== "atrakcyjnosc") {
    return;
  }
  const box = band.getBoundingClientRect();
  const line = innerHeight * 0.4;
  if (box.top > line || box.bottom < line) {
    return;
  }
  findAll("a", nav).forEach((link) => {
    if (link.getAttribute("href") === "#at-" + panels.openId) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

/* ===== Haki rozdziału ===== */

const atChapter = {
  view: null,
  ticker: null,
  disc: null,
  groups: null,
  cross: null,
  panels: null,
};

/* Zwraca kotwicę panelu z adresu, jeśli ją rozwinęło. */
function openPanelFromHash() {
  const anchor = P.parseHash(location.hash).anchor;
  if (atChapter.panels && atChapter.panels.isPanelAnchor(anchor)) {
    atChapter.panels.openAnchor(anchor);
    return anchor;
  }
  return null;
}

P.chapter("atrakcyjnosc", {
  init(view) {
    atChapter.view = view;
    atScore.setup();

    renderFactorTables(view);
    createScoreTable(view);
    renderMarks(view);
    bindSourceLinks(view);

    atChapter.disc = createMarketDisc(view);
    atChapter.groups = createGroupMap(view);
    drawSharesChart();

    atChapter.cross = createCross(view, (id, options) => {
      atChapter.panels.open(id, Object.assign({ scroll: true }, options));
    });
    atChapter.panels = createForcePanels(view, atChapter.cross);
    const dock = createDock(view);

    function onScoreChange() {
      const total = atScore.total();
      atChapter.cross.setScore(total, atScore.isAuthor());
      dock.setScore(total);
      syncTotals(view);
    }
    atScore.onChange(onScoreChange);

    // pierwsze pokazanie wyniku: łuk i liczba dobiegają do 86, gdy krzyż wejdzie na ekran
    const band = findOne("#at-sily", view);
    if (REDUCED_MOTION || !("IntersectionObserver" in window)) {
      band.classList.add("at-live");
      onScoreChange();
    } else {
      syncTotals(view);
      dock.setScore(atScore.total());
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          band.classList.add("at-live");
          onScoreChange();
          observer.disconnect();
        }
      }, { threshold: 0.2 });
      observer.observe(band);
    }

    // odnośniki do sił (litery w pasku, tekst) najpierw rozwijają panel, potem core.js przewija
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#at-"]');
      if (link && P.current === "atrakcyjnosc") {
        const anchor = link.getAttribute("href").slice(1);
        if (atChapter.panels.isPanelAnchor(anchor)) {
          atChapter.panels.openAnchor(anchor);
        }
      }
    }, true);
    // adres wpisany ręcznie w tym samym widoku: core.js przewinął do ukrytego panelu,
    // więc po rozwinięciu przewijamy jeszcze raz
    addEventListener("hashchange", () => {
      if (P.current !== "atrakcyjnosc") {
        return;
      }
      const anchor = openPanelFromHash();
      if (anchor) {
        P.jumpTo("#" + anchor);
      }
    });
    addEventListener("scroll", () => {
      requestAnimationFrame(() => markBarLetter(view, atChapter.panels));
    }, { passive: true });
  },

  show() {
    openPanelFromHash();
    if (atChapter.ticker) {
      atChapter.ticker.stop();
    }
    atChapter.ticker = createTicker();
    atChapter.disc.start(atChapter.ticker);
    atChapter.groups.start(atChapter.ticker);
    atChapter.cross.start(atChapter.ticker);
  },

  hide() {
    if (atChapter.ticker) {
      atChapter.ticker.stop();
    }
  },

  /* Wynik na stronie głównej: łuk oceny własnej i liczba na 150. */
  result() {
    const data = atData();
    const total = data.criteria.reduce((sum, criterion) => sum + criterion.weight * criterion.score, 0);
    return (
      '<a class="at-res" href="#/atrakcyjnosc/at-tab" title="Łączna ocena w tablicy Z.10">' +
        '<svg viewBox="0 0 48 48" aria-hidden="true">' +
          '<circle class="at-res-track" cx="24" cy="24" r="20"/>' +
          '<circle class="at-res-arc" cx="24" cy="24" r="20" pathLength="150"' +
            ' stroke-dasharray="' + total + ' 150" transform="rotate(-90 24 24)"/>' +
        "</svg>" +
        "<b>" + total + "</b><span>/" + data.criteriaMax + "</span>" +
      "</a>" +
      '<small class="own">' + formatPercent(total, data.criteriaMax) + " · ocena własna</small>"
    );
  },

  /* Warstwa mapy: galerie i konkurenci, Podgorica w powiększeniu (położenie
     lokali przybliżone), różowe kółka = pierwsze Sinsay (plan 2027). */
  layer(scene) {
    const data = atData();
    const podgorica = P.geoToMap(42.441, 19.263);
    const insetCenter = [421, 430];
    const insetScale = 7;
    const insetRadius = 76;

    function placeCard(place) {
      return () => (
        '<div class="o">' + escapeHtml(place.city) + (place.kind === "plan" ? " · w planie" : "") + "</div>" +
        '<div class="t">' + escapeHtml(place.name) + "</div>" +
        '<div class="d txt">' + escapeHtml(place.text) +
          (place.approximate ? " Położenie przybliżone." : "") + "</div>" +
        '<div class="x"><a href="#/atrakcyjnosc/at-a">Struktura sektora →</a>' +
          place.sources.map((number) => '<a href="#/atrakcyjnosc/at-z' + number + '">Źródło ' + number + "</a>").join("") +
        "</div>"
      );
    }

    // luka na północy: brak sieci międzynarodowych w wynikach źródeł [O]
    const [northX, northY] = P.geoToMap(43.04, 19.75);
    scene.add("circle", { class: "at-l-gap", cx: northX, cy: northY, r: 38, style: "--d:.9s" });

    // pierwsze Sinsay: różowe pierścienie
    data.sinsayPlaces.forEach((place, index) => {
      const [x, y] = P.geoToMap(place.latitude, place.longitude);
      const ring = scene.add("g", {
        class: "at-l-sinsay",
        tabindex: 0,
        role: "button",
        "aria-label": "Sinsay, plan 2027: " + place.name,
        style: "--d:" + (0.35 + index * 0.12).toFixed(2) + "s",
      });
      const ping = scene.add("circle", { class: "ping", cx: x, cy: y, r: 11 }, ring);
      scene.add("circle", { class: "ring", cx: x, cy: y, r: 11 }, ring);
      scene.card(ring, () => (
        '<div class="o">Sinsay · plan 2027</div>' +
        '<div class="t">' + place.name + "</div>" +
        '<div class="d txt">Jeden z 5 pierwszych sklepów, start wczesnym 2027 r.' +
          (place.approximate ? " Współrzędne przybliżone (bd. dokładnego miejsca)." : "") +
          (place.name === "Bijelo Polje" ? " Północ bez sieci międzynarodowych: ocena własna na podstawie braku wyników w źródłach, nie dowód nieobecności." : "") +
        "</div>" +
        '<div class="x"><a href="#/atrakcyjnosc/at-z4">Źródło 4</a></div>'
      ));
      scene.every(() => scene.pulse(ping), 3600 + index * 400, 9000 + index * 700);
    });

    // galerie poza Podgoricą: pinezki; dwa punkty w Budvie rozsunięte o kilka jednostek
    const outside = data.mapPlaces.filter((place) => place.city !== "Podgorica");
    const labelled = new Set();
    outside.forEach((place, index) => {
      let [x, y] = P.geoToMap(place.latitude, place.longitude);
      const sameSpot = outside.filter((other) => other.latitude === place.latitude && other.longitude === place.longitude);
      if (sameSpot.length > 1) {
        x += (sameSpot.indexOf(place) - (sameSpot.length - 1) / 2) * 13;
      }
      const pin = scene.add("g", {
        class: "pin at-l-pin" + (place.kind === "plan" ? " plan" : ""),
        tabindex: 0,
        role: "button",
        "aria-label": place.name + ", " + place.city,
        style: "--d:" + (0.6 + index * 0.1).toFixed(2) + "s",
      });
      const ping = scene.add("circle", { class: "ping", cx: x, cy: y, r: 5.5 }, pin);
      scene.add("rect", { class: "dot", x: x - 5.5, y: y - 5.5, width: 11, height: 11, rx: 2.5 }, pin);
      if (!labelled.has(place.city)) {
        labelled.add(place.city);
        // nad zatoką i przy brzegu podpis idzie w głąb lądu, żeby nie przecinał linii brzegu
        const toLeft = !["Nikšić", "Kotor", "Budva"].includes(place.city);
        scene.add("text", {
          class: "cn",
          x: toLeft ? x - 16 : x + (sameSpot.length - 1) * 13 + 14,
          y: y + 6,
          "text-anchor": toLeft ? "end" : "start",
        }, pin).textContent = place.city;
      }
      scene.card(pin, placeCard(place));
      scene.every(() => scene.pulse(ping), 4200 + index * 300, 10500);
    });

    // Podgorica: pierścień i powiększenie (×7), bo trzy galerie leżą w promieniu 1 km
    const [cityX, cityY] = podgorica;
    scene.add("circle", { class: "at-l-zoom", cx: cityX, cy: cityY, r: 15 });
    const angle = Math.atan2(insetCenter[1] - cityY, insetCenter[0] - cityX);
    scene.add("path", {
      class: "at-l-leader",
      d: "M" + (cityX + Math.cos(angle) * 15).toFixed(1) + " " + (cityY + Math.sin(angle) * 15).toFixed(1) +
        "L" + (insetCenter[0] - Math.cos(angle) * insetRadius).toFixed(1) + " " + (insetCenter[1] - Math.sin(angle) * insetRadius).toFixed(1),
    });
    const inset = scene.add("g", { class: "at-l-inset", style: "--d:1.1s" });
    scene.add("circle", { class: "at-l-inset-disc", cx: insetCenter[0], cy: insetCenter[1], r: insetRadius }, inset);
    scene.add("text", {
      class: "cn",
      x: insetCenter[0] - 36,
      y: insetCenter[1] + insetRadius + 24, // pod kołem: nad nim kontur kraju przecinałby napis
      "text-anchor": "end",
    }, inset).textContent = "Podgorica";

    const insetLabels = {
      "BIG Fashion": { dx: -8, dy: -14, anchor: "start", text: "BIG Fashion" },
      "Mall of Montenegro": { dx: 8, dy: -14, anchor: "end", text: "Mall of MNE" },
      "City Mall, Bazar, Voli, Capital Plaza": { dx: 0, dy: 24, anchor: "middle", text: "centrum" },
    };
    data.mapPlaces
      .filter((place) => place.city === "Podgorica")
      .forEach((place, index) => {
        const [x, y] = P.geoToMap(place.latitude, place.longitude);
        const insetX = insetCenter[0] + (x - cityX) * insetScale;
        const insetY = insetCenter[1] + (y - cityY) * insetScale;
        const label = insetLabels[place.name];
        const pin = scene.add("g", {
          class: "pin at-l-pin",
          tabindex: 0,
          role: "button",
          "aria-label": place.name + ", Podgorica, położenie przybliżone",
          style: "--d:" + (1.3 + index * 0.12).toFixed(2) + "s",
        }, inset);
        const ping = scene.add("circle", { class: "ping", cx: insetX, cy: insetY, r: 5.5 }, pin);
        scene.add("rect", { class: "dot", x: insetX - 5.5, y: insetY - 5.5, width: 11, height: 11, rx: 2.5 }, pin);
        scene.add("text", {
          class: "cp",
          x: insetX + label.dx,
          y: insetY + label.dy,
          "text-anchor": label.anchor,
        }, pin).textContent = label.text;
        scene.card(pin, placeCard(place));
        scene.every(() => scene.pulse(ping), 2400 + index * 500, 6800);
      });

    scene.caption(
      "Galerie i sieci według źródeł; lokale w Podgoricy w przybliżeniu (×7). " +
      "Różowe kółka: Sinsay, plan 2027." +
      sourceSupHtml([4, 15, 18, 24, 26, 27])
    );
  },
});
