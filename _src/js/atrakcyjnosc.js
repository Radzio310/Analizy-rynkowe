/* =====================================================================
   Rozdział 03: Atrakcyjność (analiza sektora wg Portera i mapa grup)
   Znaczniki [Z]/[S]/[O] i przypisy, profil pięciu sił (hero, wniosek,
   strona główna), tarcza obrotu w hero, wykres udziałów, przychody
   czterech spółek, mapa grup strategicznych budowana krokami Załącznika 4,
   krzyż pięciu sił z panelami, warstwa mapy na stronie głównej.
   Dane: atrakcyjnosc.dane.js (P.data.atrakcyjnosc).
   ===================================================================== */

/* ===== Stałe ===== */

const AT_MARK_NAMES = {
  Z: "dana ze źródła",
  S: "szacunek własny",
  O: "ocena własna",
};

/* Krzyż: układ jak na rysunku Portera (nowi konkurenci u góry, substytuty
   u dołu, dostawcy po lewej, nabywcy po prawej). Wyniki sił są w danych
   (forces); tu tylko położenie węzłów. */
const AT_CROSS = {
  centerX: 340,
  centerY: 380,
  nodeRadius: 50,
  coreRadius: 124,
};

const AT_CROSS_PLACES = {
  b: { x: 340, y: 120, labelY: 50 },
  d: { x: 80, y: 380, labelY: 470 },
  e: { x: 600, y: 380, labelY: 470 },
  c: { x: 340, y: 640, labelY: 736 },
};

const AT_PANEL_IDS = ["rys", "b", "c", "d", "e", "sektor"];

/* Mapa grup: rysunek 660 × 600, 1 jednostka skali 0–5 = 100 jednostek rysunku.
   Promień koła grupy = GROUP_SCALE × √(udział w liczbie sklepów), więc pole
   koła jest proporcjonalne do liczby sklepów. Koła bez danych mają stały
   promień i przerywany kontur. */
const AT_MAP = {
  left: 70,
  bottom: 530,
  unit: 100,
  groupScale: 145,
  unknownRadius: 30,
};

/* Stany sceny mapy: kroki Załącznika 4 plus „mapa gotowa”. */
const AT_MAP_STATES = 8;
const AT_MAP_FINAL = AT_MAP_STATES - 1;

/* Gdzie stoi kod grupy względem koła. */
const AT_GROUP_TAGS = {
  "1A": "right",
  "1B": "top",
  "2": "bottomRight",
  "3": "bottom",
  "4": "top",
  "5": "bottom",
  "6": "bottom",
};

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

/* Liczba po polsku z przecinkiem: 3.25 -> „3,25”, 2 -> „2,0”. */
function formatDecimal(value, digits, maxDigits = digits) {
  return value.toLocaleString("pl-PL", {
    minimumFractionDigits: digits,
    maximumFractionDigits: maxDigits,
  });
}

function formatPoint(x, y) {
  return "(" + formatDecimal(x, 1, 2) + "; " + formatDecimal(y, 1, 2) + ")";
}

function sourceSupHtml(numbers) {
  const links = numbers.map((number) => (
    '<a href="#at-z' + number + '" aria-label="Źródło ' + number + '">' + number + "</a>"
  ));
  return "<sup>" + links.join(",") + "</sup>";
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

/* Jednorazowa animacja klasy .go bez wymuszania układu: klasa wraca w następnej klatce. */
function replayClass(element) {
  element.classList.remove("go");
  cancelAnimationFrame(element.replayFrame);
  element.replayFrame = requestAnimationFrame(() => {
    element.classList.add("go");
  });
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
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

/* Przypisy: karta źródła i przejście do listy. Źródło bez adresu
   (wyszukiwanie własne) dostaje własną kartę, bo karta z core.js wymaga linku.
   scope: gdzie szukać przypisów; view: gdzie leży lista źródeł. */
function bindSourceLinks(scope, view) {
  findAll("sup a", scope).forEach((link) => {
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

/* ===== Profil pięciu sił: werdykt bez sumy punktów =====
   Każda siła na własnej skali: groźby i rywalizacja na trzech stopniach
   (MAŁA / ŚREDNIA / DUŻA), dostawcy i nabywcy na pięciu (średnia 0–5).
   Ten sam pierścień rysuje krzyż (SVG z elementów) i lista .at-forces (HTML). */

function gaugeSegments(force, centerX, centerY, radius) {
  const gap = force.segments === 3 ? 10 : 8;
  const span = 360 / force.segments;
  const segments = [];
  for (let segment = 0; segment < force.segments; segment++) {
    const start = segment * span + gap / 2;
    const end = (segment + 1) * span - gap / 2;
    segments.push({ d: arcPath(centerX, centerY, radius, start, end), lit: false });
    const lit = Math.max(0, Math.min(1, force.value - segment));
    if (lit > 0) {
      segments.push({ d: arcPath(centerX, centerY, radius, start, start + (end - start) * lit), lit: true, order: segment });
    }
  }
  return segments;
}

function forceHref(force, prefix) {
  return prefix + "at-" + force.id;
}

/* Lista .at-forces: pierścień, wartość w środku, nazwa pod spodem.
   prefix: "#" w rozdziale, "#/atrakcyjnosc/" na stronie głównej. */
function forceStripHtml(prefix) {
  return atData().forces.map((force, index) => {
    const paths = gaugeSegments(force, 32, 32, 26).map((segment) => (
      '<path class="' + (segment.lit ? "at-fs-on" : "at-fs") + '" d="' + segment.d + '"' +
        (segment.lit ? ' style="--k:' + segment.order + '"' : "") + "/>"
    ));
    const value = force.unit ? force.text : "śr.";
    return (
      '<li style="--i:' + index + '">' +
        '<a href="' + forceHref(force, prefix) + '" aria-label="' + escapeHtml(force.spoken) + '">' +
          '<svg viewBox="0 0 64 64" aria-hidden="true">' +
            paths.join("") +
            '<text x="32" y="' + (force.unit ? 38 : 37) + '" text-anchor="middle"' +
              ' class="' + (force.unit ? "at-fs-num" : "at-fs-word") + '">' + value + "</text>" +
          "</svg>" +
          '<span class="at-fs-label">' + force.short + "</span>" +
        "</a>" +
      "</li>"
    );
  }).join("");
}

function renderForceStrips(view) {
  findAll(".at-forces", view).forEach((list) => {
    list.innerHTML = forceStripHtml("#");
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
  let pinkDots = [];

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
    pinkDots = dots.slice(0, clothing);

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
    if (!P.isOnScreen(svg) || !pinkDots.length) {
      return;
    }
    replayClass(pickRandom(pinkDots));
  }
  svg.addEventListener("animationend", (event) => event.target.classList.remove("go"));

  return {
    start(ticker) {
      ticker.every(twinkle, 700, 2600);
      ticker.every(twinkle, 1600, 4200);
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

/* ===== Przychody czterech spółek: 2024 (kontur) i 2025 (wypełnienie) ===== */

function renderRevenues(view) {
  const list = findOne(".at-rev-list", view);
  const rows = atData().revenues;
  const largest = Math.max(...rows.map((row) => row.y2025));
  list.innerHTML = rows.map((row, index) => (
    '<li style="--a:' + (row.y2024 / largest).toFixed(3) + "; --b:" + (row.y2025 / largest).toFixed(3) + "; --i:" + index + '">' +
      '<span class="at-rev-n"><b>' + escapeHtml(row.name) + "</b><small>" + escapeHtml(row.note) + "</small></span>" +
      '<span class="at-rev-bars" aria-hidden="true"><i class="y24"></i><i class="y25"></i></span>' +
      '<span class="at-rev-v">' +
        formatDecimal(row.y2024, 1) + " → <b>" + formatDecimal(row.y2025, 1) + "</b>" +
        '<em>' + row.change + "</em>" +
      "</span>" +
    "</li>"
  )).join("");
}

/* ===== Skale mapy: progi ceny i dziesięć działów ===== */

function renderMapRules(view) {
  const data = atData().strategicMap;
  findOne(".at-rule-price", view).innerHTML = data.priceSteps.map((step) => (
    "<li><b>" + step.score + "</b><span>" + step.range + "</span></li>"
  )).join("");
  findOne(".at-rule-depts", view).innerHTML = data.departments.map((name, index) => (
    '<li style="--i:' + index + '"><b>' + (index + 1) + "</b><span>" + escapeHtml(name) + "</span></li>"
  )).join("");
}

/* ===== Tablica firm pod mapą ===== */

function firmLetter(index) {
  return String.fromCharCode(97 + index); // a, b, c … jak na rysunku Z.3
}

function renderFirmTable(view) {
  const data = atData().strategicMap;
  const labels = ["Firma / marka", "Grupa", "Cena", "Asortyment (działy)", "Sklepy w CG", "Operator"];
  const cell = (index, html, className) => (
    '<td class="' + (className || "") + '" data-l="' + labels[index] + '">' + html + "</td>"
  );
  const rows = data.firms.map((firm, index) => (
    "<tr>" +
      "<th>" +
        '<span class="at-letter">' + firmLetter(index) + "</span> " + escapeHtml(firm.name) +
        (firm.sources.length ? " " + sourceSupHtml(firm.sources) : "") +
      "</th>" +
      cell(1, firm.group, "num") +
      cell(2, formatDecimal(firm.x, 1), "num") +
      cell(3, formatDecimal(firm.y, 1) + " (" + firm.departments + ")", "num") +
      cell(4, escapeHtml(firm.stores)) +
      cell(5, escapeHtml(firm.operator)) +
    "</tr>"
  ));
  const sinsay = data.sinsay;
  rows.push(
    '<tr class="at-us">' +
      "<th>" + escapeHtml(sinsay.name) + ", planowany 2027 " + sourceSupHtml(sinsay.sources) + "</th>" +
      cell(1, "luka", "num") +
      cell(2, formatDecimal(sinsay.x, 1), "num") +
      cell(3, formatDecimal(sinsay.y, 1) + " (" + sinsay.departments + ")", "num") +
      cell(4, escapeHtml(sinsay.stores)) +
      cell(5, escapeHtml(sinsay.operator)) +
    "</tr>"
  );
  findOne(".at-firms tbody", view).innerHTML = rows.join("");
}

/* ===== Mapa grup strategicznych: rysunek ===== */

function mapX(value) {
  return AT_MAP.left + value * AT_MAP.unit;
}

function mapY(value) {
  return AT_MAP.bottom - value * AT_MAP.unit;
}

function groupRadius(group) {
  if (group.unknown) {
    return AT_MAP.unknownRadius;
  }
  return AT_MAP.groupScale * Math.sqrt(group.storeShare / 100);
}

/* Kropki firm o tym samym położeniu rozsuwamy w małym pierścieniu. */
function firmOffsets(firms) {
  const buckets = {};
  firms.forEach((firm) => {
    if (firm.cloud) {
      return;
    }
    const key = firm.x + ":" + firm.y;
    (buckets[key] = buckets[key] || []).push(firm);
  });
  const offsets = {};
  Object.values(buckets).forEach((bucket) => {
    bucket.forEach((firm, index) => {
      if (bucket.length === 1) {
        offsets[firm.id] = [0, 0];
        return;
      }
      const angle = -Math.PI / 2 + index * 2 * Math.PI / bucket.length;
      offsets[firm.id] = [Math.cos(angle) * 8, Math.sin(angle) * 8];
    });
  });
  return offsets;
}

function groupTagPosition(group, radius) {
  const centerX = mapX(group.x);
  const centerY = mapY(group.y);
  const place = AT_GROUP_TAGS[group.id] || "top";
  if (place === "right") {
    return { x: centerX + radius + 8, y: centerY + 6, anchor: "start" };
  }
  if (place === "bottom") {
    return { x: centerX, y: centerY + radius + 20, anchor: "middle" };
  }
  if (place === "bottomRight") {
    return { x: centerX + radius * 0.72 + 6, y: centerY + radius * 0.72 + 18, anchor: "start" };
  }
  return { x: centerX, y: centerY - radius - 9, anchor: "middle" };
}

/* Rysuje całą mapę raz; kroki tylko włączają warstwy (klasa .is-on). */
function drawStrategicMap(svg) {
  const data = atData().strategicMap;
  const layers = [];
  const firmsById = {};
  data.firms.forEach((firm, index) => {
    firmsById[firm.id] = Object.assign({ letter: firmLetter(index) }, firm);
  });

  function layer(className, from, to, extra) {
    const group = svgElement("g", Object.assign({ class: "at-ml " + className }, extra || {}), svg);
    layers.push({ element: group, from, to: to === undefined ? AT_MAP_FINAL : to });
    return group;
  }

  // wzór kreskowania obszaru korzyści (jak kreskowany prostokąt na rysunku Z.3)
  const defs = svgElement("defs", {}, svg);
  const pattern = svgElement("pattern", {
    id: "at-hatch",
    width: 9,
    height: 9,
    patternUnits: "userSpaceOnUse",
    patternTransform: "rotate(45)",
  }, defs);
  svgElement("line", { class: "at-hatch-line", x1: 0, y1: 0, x2: 0, y2: 9 }, pattern);

  // siatka i osie z podziałką 0–5
  const axes = svgElement("g", { class: "at-axes" }, svg);
  for (let tick = 0; tick <= 5; tick++) {
    if (tick > 0) {
      svgElement("path", { class: "at-grid", d: "M" + mapX(tick) + " " + mapY(0) + "V" + mapY(5) }, axes);
      svgElement("path", { class: "at-grid", d: "M" + mapX(0) + " " + mapY(tick) + "H" + mapX(5) }, axes);
    }
    svgElement("text", { class: "at-tick-t", x: mapX(tick), y: mapY(0) + 24, "text-anchor": "middle" }, axes).textContent = tick;
    if (tick > 0) {
      svgElement("text", { class: "at-tick-t", x: mapX(0) - 14, y: mapY(tick) + 5, "text-anchor": "end" }, axes).textContent = tick;
    }
  }
  svgElement("path", {
    class: "at-axis",
    d: "M" + mapX(0) + " " + (mapY(5) - 14) + "V" + mapY(0) + "H" + (mapX(5) + 14),
  }, axes);
  svgElement("path", {
    class: "at-axis",
    d: "M" + (mapX(0) - 5) + " " + (mapY(5) - 7) + "l5 -7 5 7M" + (mapX(5) + 7) + " " + (mapY(0) - 5) + "l7 5 -7 5",
  }, axes);
  // tytuł osi pionowej obrócony wzdłuż osi: nad nią stoją platformy (punkt 0,5; 5,0)
  svgElement("text", {
    class: "at-axis-t",
    x: 0,
    y: 0,
    "text-anchor": "end",
    transform: "translate(22 " + mapY(5) + ") rotate(-90)",
  }, axes).textContent = "Kryterium A: szerokość asortymentu";
  svgElement("text", { class: "at-axis-t", x: mapX(5), y: mapY(0) + 54, "text-anchor": "end" }, axes)
    .textContent = "Kryterium B: cena produktów";

  // krok 8: róg odcięty barierą (lekkie tło), pod wszystkim innym
  const barrier = data.barrier;
  const barrierY = (x) => barrier.intercept + barrier.slope * x;
  const cutCorner = layer("at-ml-cut", 4);
  svgElement("path", {
    class: "at-cut",
    d: "M" + mapX(0) + " " + mapY(0) + "V" + mapY(barrierY(0)) + "L" + mapX(5) + " " + mapY(barrierY(5)) + "V" + mapY(0) + "Z",
  }, cutCorner);

  // krok 7: obszar korzyści strategicznych
  const area = data.advantageArea;
  const areaLayer = layer("at-ml-area", 3);
  const areaShape = svgElement("g", { class: "at-area" }, areaLayer);
  svgElement("rect", {
    class: "at-area-fill",
    x: mapX(area.x0),
    y: mapY(area.y1),
    width: (area.x1 - area.x0) * AT_MAP.unit,
    height: (area.y1 - area.y0) * AT_MAP.unit,
  }, areaShape);
  svgElement("rect", {
    class: "at-area-edge",
    x: mapX(area.x0),
    y: mapY(area.y1),
    width: (area.x1 - area.x0) * AT_MAP.unit,
    height: (area.y1 - area.y0) * AT_MAP.unit,
  }, areaShape);
  const areaLabel = svgElement("g", { class: "at-area-label" }, areaLayer);
  svgElement("path", {
    class: "at-area-arrow",
    d: "M" + (mapX(area.x1) + 44) + " " + (mapY(4.55)) + "H" + (mapX(area.x1) + 6) + "m8 -5l-8 5 8 5",
  }, areaLabel);
  const areaText = svgElement("text", { class: "at-area-t", x: mapX(area.x1) + 50, y: mapY(4.55) - 6 }, areaLabel);
  svgElement("tspan", { x: mapX(area.x1) + 50, dy: 0 }, areaText).textContent = "Obszar korzyści";
  svgElement("tspan", { x: mapX(area.x1) + 50, dy: 17 }, areaText).textContent = "strategicznych";

  // krok 9: położenia ok. 2030 r. (koła przerywane) i strzałki ruchu
  const futureLayer = layer("at-ml-future", 5, 5);
  const futureFinal = layer("at-ml-future at-ml-future-final", AT_MAP_FINAL, AT_MAP_FINAL);
  [futureLayer, futureFinal].forEach((target) => {
    data.groups.forEach((group) => {
      if (!group.future) {
        return;
      }
      const radius = groupRadius(group);
      const fromX = mapX(group.x);
      const fromY = mapY(group.y);
      const toX = mapX(group.future.x);
      const toY = mapY(group.future.y);
      svgElement("circle", { class: "at-ghost" + (group.unknown ? " unknown" : ""), cx: toX, cy: toY, r: radius }, target);
      const length = Math.hypot(toX - fromX, toY - fromY);
      if (length > 4) {
        const unitX = (toX - fromX) / length;
        const unitY = (toY - fromY) / length;
        const headAngle = Math.atan2(unitY, unitX) * 180 / Math.PI;
        svgElement("path", {
          class: "at-move",
          d: "M" + fromX + " " + fromY + "L" + (toX - unitX * 3).toFixed(1) + " " + (toY - unitY * 3).toFixed(1),
        }, target);
        svgElement("path", {
          class: "at-move-head",
          d: "M-7 -5L0 0L-7 5",
          transform: "translate(" + toX.toFixed(1) + " " + toY.toFixed(1) + ") rotate(" + headAngle.toFixed(1) + ")",
        }, target);
      }
    });
    // bariera słabnie: strzałka prostopadle do linii, w dół i w prawo (bez położenia, którego nie znamy)
    const middleX = 3.9;
    const baseX = mapX(middleX);
    const baseY = mapY(barrierY(middleX));
    svgElement("path", {
      class: "at-move at-move-barrier",
      d: "M" + baseX + " " + baseY + "l" + (0.6 * 46).toFixed(1) + " " + (0.8 * 46).toFixed(1),
    }, target);
    svgElement("path", {
      class: "at-move-head at-move-barrier",
      d: "M-7 -5L0 0L-7 5",
      transform: "translate(" + (baseX + 0.6 * 46).toFixed(1) + " " + (baseY + 0.8 * 46).toFixed(1) + ") rotate(53.1)",
    }, target);
  });

  // krok 6: koła grup, kreski do firm i kody grup
  const circleLayer = layer("at-ml-groups", 2);
  const groupElements = {};
  data.groups.forEach((group, index) => {
    const radius = groupRadius(group);
    const centerX = mapX(group.x);
    const centerY = mapY(group.y);
    const holder = svgElement("g", {
      class: "at-grp" + (group.unknown ? " unknown" : "") + (group.dissolve ? " dissolve" : ""),
      "data-group": group.id,
      role: "button",
      tabindex: "-1",
      "aria-label": "Grupa " + group.id + ": " + group.name + ". Pokaż firmy i ocenę pozycji.",
      style: "--i:" + index,
    }, circleLayer);
    group.members.forEach((memberId) => {
      const member = firmsById[memberId];
      svgElement("path", {
        class: "at-spoke",
        d: "M" + centerX + " " + centerY + "L" + mapX(member.x) + " " + mapY(member.y),
      }, holder);
    });
    const disc = svgElement("g", { class: "at-grp-disc" }, holder);
    svgElement("circle", { class: "at-grp-c", cx: centerX, cy: centerY, r: radius.toFixed(1) }, disc);
    const tag = groupTagPosition(group, radius);
    svgElement("text", { class: "at-grp-tag", x: tag.x, y: tag.y, "text-anchor": tag.anchor }, holder).textContent = group.id;
    groupElements[group.id] = holder;
  });

  // krok 5: punkty firm (litery jak na rysunku Z.3), butiki jako chmura kropek
  const pointLayer = layer("at-ml-points", 1);
  const offsets = firmOffsets(data.firms);
  const pointElements = [];
  const cloudDots = [];
  const sharedLabels = {};
  data.firms.forEach((firm, index) => {
    const letter = firmLetter(index);
    const x = mapX(firm.x);
    const y = mapY(firm.y);
    if (firm.cloud) {
      const cloud = svgElement("g", {
        class: "at-cloud",
        "data-group": firm.group,
        "data-firm": firm.id,
        style: "--d:" + (index * 45) + "ms",
      }, pointLayer);
      // 14 kropek na złotej spirali wokół punktu: ilustracja „co najmniej 25 sklepów”, nie położenia
      for (let dot = 0; dot < 14; dot++) {
        const radius = 7 + 2.3 * Math.sqrt(dot + 1) * 3;
        const angle = dot * 2.39996;
        cloudDots.push(svgElement("circle", {
          class: "at-cloud-dot",
          cx: (x + 4 + radius * Math.cos(angle)).toFixed(1),
          cy: (y + 10 + radius * Math.sin(angle) * 0.7).toFixed(1),
          r: 2.2,
        }, cloud));
      }
      svgElement("text", { class: "at-pt-letter", x: x + 30, y: y + 34, "text-anchor": "start" }, cloud).textContent = letter;
      return;
    }
    const [offsetX, offsetY] = offsets[firm.id];
    const point = svgElement("g", {
      class: "at-pt",
      "data-group": firm.group,
      "data-firm": firm.id,
      style: "--d:" + (index * 45) + "ms",
    }, pointLayer);
    const dot = svgElement("circle", { class: "at-pt-dot", cx: x + offsetX, cy: y + offsetY, r: 5.5 }, point);
    svgElement("title", {}, point).textContent = letter + " " + firm.name + " " + formatPoint(firm.x, firm.y);
    pointElements.push(dot);
    if (firm.shared) {
      // jeden wspólny podpis dla kilku firm w tym samym miejscu
      if (!sharedLabels[firm.shared]) {
        sharedLabels[firm.shared] = { x, y, letters: [], label: firm.label };
      }
      sharedLabels[firm.shared].letters.push(letter);
      return;
    }
    const label = firm.label || { dx: 10, dy: 4, anchor: "start" };
    svgElement("text", {
      class: "at-pt-letter",
      x: x + label.dx,
      y: y + label.dy,
      "text-anchor": label.anchor,
    }, point).textContent = letter;
  });
  Object.values(sharedLabels).forEach((shared) => {
    if (!shared.label) {
      return;
    }
    svgElement("text", {
      class: "at-pt-letter",
      x: shared.x + shared.label.dx,
      y: shared.y + shared.label.dy,
      "text-anchor": shared.label.anchor,
    }, pointLayer).textContent = shared.letters.join(" ");
  });

  // krok 8: bariera mobilności wewnątrzsektorowej (prosta y = 4 − 0,75x)
  const barrierLayer = layer("at-ml-barrier", 4);
  const barrierLine = svgElement("g", { class: "at-barrier" }, barrierLayer);
  svgElement("path", {
    class: "at-barrier-line",
    d: "M" + mapX(0) + " " + mapY(barrierY(0)) + "L" + mapX(5) + " " + mapY(barrierY(5)),
  }, barrierLine);
  // podpis pod linią, w odciętym rogu: nad linią jest tłok grup 1B, 2 i 3
  const angle = Math.atan2(-barrier.slope, 1) * 180 / Math.PI;
  const labelX = 0.08;
  const barrierText = svgElement("text", {
    class: "at-barrier-t",
    transform: "translate(" + mapX(labelX) + " " + (mapY(barrierY(labelX)) + 30) + ") rotate(" + angle.toFixed(2) + ")",
  }, barrierLayer);
  barrierText.textContent = "bariera mobilności wewnątrzsektorowej";

  // krok 10: Sinsay, sąsiedzi i ruch do ok. 2030 r.
  const sinsay = data.sinsay;
  const sinsayX = mapX(sinsay.x);
  const sinsayY = mapY(sinsay.y);
  const neighbourLayer = layer("at-ml-neighbours", 6, 6);
  data.neighbours.forEach((neighbour, index) => {
    const firm = firmsById[neighbour.id];
    const targetX = mapX(firm.x);
    const targetY = mapY(firm.y);
    svgElement("path", {
      class: "at-near",
      d: "M" + sinsayX + " " + sinsayY + "L" + targetX + " " + targetY,
      style: "--i:" + index,
    }, neighbourLayer);
  });
  const sinsayLayer = layer("at-ml-sinsay", 6);
  const futureX = mapX(sinsay.future.x);
  const futureY = mapY(sinsay.future.y);
  svgElement("circle", { class: "at-sinsay-ghost", cx: futureX, cy: futureY, r: 8 }, sinsayLayer);
  svgElement("path", {
    class: "at-sinsay-move",
    d: "M" + (sinsayX + 7) + " " + (sinsayY - 7) + "L" + (futureX - 6) + " " + (futureY + 6),
  }, sinsayLayer);
  svgElement("text", { class: "at-sinsay-future", x: futureX + 12, y: futureY - 6 }, sinsayLayer).textContent = "ok. 2030";
  const sinsayPoint = svgElement("g", { class: "at-sinsay-pt" }, sinsayLayer);
  const sinsayPing = svgElement("circle", { class: "at-sinsay-ping", cx: sinsayX, cy: sinsayY, r: 9 }, sinsayPoint);
  svgElement("circle", { class: "at-sinsay-dot", cx: sinsayX, cy: sinsayY, r: 9 }, sinsayPoint);
  // podpis nad i na lewo od punktu: tuż pod punktem biegnie bariera
  svgElement("text", { class: "at-sinsay-t", x: sinsayX - 18, y: sinsayY - 40, "text-anchor": "end" }, sinsayPoint).textContent = "Sinsay";

  return { layers, groupElements, pointElements, cloudDots, sinsayPing, firmsById };
}

/* ===== Mapa grup strategicznych: karta grupy (pytania z kroku 9) ===== */

function groupCardHtml(group, firmsById, backLabel, highlightId) {
  const firms = group.members.map((memberId) => {
    const firm = firmsById[memberId];
    return (
      '<li class="' + (memberId === highlightId ? "on" : "") + '">' +
        '<span class="at-letter">' + firm.letter + "</span>" +
        "<b>" + escapeHtml(firm.name) + "</b>" +
        "<span>" + formatPoint(firm.x, firm.y) + ", " + firm.departments + " działów</span>" +
      "</li>"
    );
  });
  const size = group.unknown
    ? "skala bd., koło przerywane"
    : group.storeCount + " sklepów, " + formatDecimal(group.storeShare, 1) + "% sklepów sieci [S]";
  const answers = group.assessment.map(([question, answer]) => (
    "<div><dt>" + question + "</dt><dd>" + escapeHtml(answer) + "</dd></div>"
  ));
  return (
    '<button class="at-gback" type="button">' + escapeHtml(backLabel) + "</button>" +
    '<h3><span class="at-gcode">' + group.id + "</span> " + escapeHtml(group.name) + "</h3>" +
    '<p class="at-gmeta">środek ' + formatPoint(group.x, group.y) + " · " + size + "</p>" +
    '<ul class="at-gfirms">' + firms.join("") + "</ul>" +
    (group.revenue ? '<p class="at-gnote">' + escapeHtml(group.revenue) + "</p>" : "") +
    (group.extra ? '<p class="at-gnote">' + escapeHtml(group.extra) + "</p>" : "") +
    '<dl class="at-gq">' + answers.join("") + "</dl>"
  );
}

/* ===== Mapa grup strategicznych: scena krokami Załącznika 4 =====
   Tryb przypięty: stan wynika z położenia przewinięcia w wysokim .at-story.
   Tryb statyczny (reduce motion, niski ekran): gotowa mapa, kroki przełączają przyciski.
   Przewijanie i rysowanie scala jedna klatka (onScrollFrame w hakach rozdziału). */

function createMapStory(view) {
  const band = findOne("#at-mapa", view);
  const story = findOne(".at-story", band);
  const stage = findOne(".at-stage", band);
  const svg = findOne(".at-map-svg", band);
  const copy = findOne(".at-copy", band);
  const stepArticles = findAll(".at-step", copy);
  const card = findOne(".at-gcard", copy);
  const stepsBar = findOne(".at-steps", band);
  const data = atData().strategicMap;
  const drawing = drawStrategicMap(svg);

  let state = -1;
  let pinned = false;
  let openGroupId = null;
  let targetState = null;     // stan, do którego przewijamy po kliknięciu kroku
  let targetUntil = 0;
  let geometry = null;

  story.style.setProperty("--steps", AT_MAP_STATES);

  // przyciski kroków: numery kroków Załącznika 4
  stepsBar.innerHTML = stepArticles.map((article, index) => (
    '<button type="button" class="at-stepb" data-state="' + index + '" aria-pressed="false"' +
      ' aria-label="Krok ' + escapeHtml(article.dataset.label) + ": " + escapeHtml(article.dataset.name) + '">' +
      "<span>" + escapeHtml(article.dataset.label) + "</span>" +
    "</button>"
  )).join("");
  const stepButtons = findAll(".at-stepb", stepsBar);

  function isPinnedLayout() {
    return !REDUCED_MOTION && innerHeight >= 560;
  }

  function measure() {
    pinned = isPinnedLayout();
    band.classList.toggle("at-static", !pinned);
    const navHeight = parseFloat(getComputedStyle(ROOT).getPropertyValue("--nav")) || 64;
    geometry = {
      navHeight,
      stageHeight: stage.offsetHeight,
      storyHeight: story.offsetHeight,
    };
  }

  function setState(next, options = {}) {
    if (next === state && !options.force) {
      return;
    }
    const previous = state;
    state = next;
    svg.dataset.state = String(next);
    drawing.layers.forEach((item) => {
      const on = next >= item.from && next <= item.to;
      item.element.classList.toggle("is-on", on);
    });
    const groupsActive = next >= 2;
    Object.values(drawing.groupElements).forEach((element) => {
      element.setAttribute("tabindex", groupsActive ? "0" : "-1");
      element.setAttribute("aria-hidden", String(!groupsActive));
    });
    stepButtons.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === next));
      button.classList.toggle("done", index < next);
    });
    if (openGroupId && !options.keepCard) {
      closeGroup({ silent: true });
    }
    stepArticles.forEach((article, index) => {
      article.hidden = index !== next || Boolean(openGroupId);
    });
    const article = stepArticles[next];
    if (!REDUCED_MOTION && previous !== -1) {
      article.classList.remove("at-in");
      requestAnimationFrame(() => article.classList.add("at-in"));
    }
  }

  /* Stan z położenia przewinięcia: równe odcinki toru na każdy krok. */
  function stateFromScroll() {
    const top = story.getBoundingClientRect().top;
    const travel = geometry.storyHeight - geometry.stageHeight;
    if (travel <= 0) {
      return AT_MAP_FINAL;
    }
    const progress = (geometry.navHeight - top) / travel;
    return Math.max(0, Math.min(AT_MAP_FINAL, Math.floor(progress * AT_MAP_STATES)));
  }

  function onScrollFrame() {
    if (!pinned || !P.isOnScreen(story)) {
      return;
    }
    const next = stateFromScroll();
    if (targetState !== null) {
      // w trakcie płynnego przewijania do klikniętego kroku nie migamy po drodze
      if (next !== targetState && performance.now() < targetUntil) {
        return;
      }
      targetState = null;
    }
    setState(next);
  }

  function goToState(next, byKeyboard) {
    next = Math.max(0, Math.min(AT_MAP_FINAL, next));
    setState(next, { force: true });
    if (pinned) {
      const travel = geometry.storyHeight - geometry.stageHeight;
      const storyTop = story.getBoundingClientRect().top + scrollY;
      const offset = storyTop - geometry.navHeight + (next + 0.5) / AT_MAP_STATES * travel;
      targetState = next;
      targetUntil = performance.now() + 1400;
      scrollTo({ top: offset, behavior: REDUCED_MOTION ? "auto" : "smooth" });
    }
    if (byKeyboard) {
      stepButtons[next].focus({ preventScroll: true });
    }
  }

  stepsBar.addEventListener("click", (event) => {
    const button = event.target.closest(".at-stepb");
    if (button) {
      goToState(Number(button.dataset.state));
    }
  });

  // strzałki w lewo / w prawo przechodzą między krokami, gdy fokus jest w scenie
  stage.addEventListener("keydown", (event) => {
    if (event.target.closest(".at-gcard")) {
      return;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      goToState(state + (event.key === "ArrowRight" ? 1 : -1), true);
    }
  });

  /* Karta grupy: firmy i odpowiedzi na pytania z kroku 9. */
  function openGroup(groupId, options = {}) {
    const group = data.groups.find((item) => item.id === groupId);
    if (!group) {
      return;
    }
    openGroupId = groupId;
    const backLabel = "Krok " + stepArticles[state].dataset.label + ": " + stepArticles[state].dataset.name;
    card.innerHTML = groupCardHtml(group, drawing.firmsById, backLabel, options.firmId);
    renderMarks(card);
    bindSourceLinks(card, view);
    card.hidden = false;
    stepArticles.forEach((article) => {
      article.hidden = true;
    });
    copy.scrollTop = 0;
    if (!REDUCED_MOTION) {
      card.classList.remove("at-in");
      requestAnimationFrame(() => card.classList.add("at-in"));
    }
    svg.classList.add("has-on");
    Object.entries(drawing.groupElements).forEach(([id, element]) => {
      element.classList.toggle("on", id === groupId);
      element.setAttribute("aria-pressed", String(id === groupId));
    });
    findAll(".at-pt, .at-cloud", svg).forEach((point) => {
      point.classList.toggle("on", point.dataset.group === groupId);
    });
    if (options.byKeyboard) {
      findOne(".at-gback", card).focus({ preventScroll: true });
    }
  }

  function closeGroup(options = {}) {
    const wasOpen = openGroupId;
    openGroupId = null;
    card.hidden = true;
    svg.classList.remove("has-on");
    Object.values(drawing.groupElements).forEach((element) => {
      element.classList.remove("on");
      element.setAttribute("aria-pressed", "false");
    });
    findAll(".at-pt.on, .at-cloud.on", svg).forEach((point) => point.classList.remove("on"));
    if (!options.silent) {
      stepArticles.forEach((article, index) => {
        article.hidden = index !== state;
      });
      if (wasOpen && options.byKeyboard) {
        const element = drawing.groupElements[wasOpen];
        element.focus({ preventScroll: true });
      }
    }
  }

  card.addEventListener("click", (event) => {
    if (event.target.closest(".at-gback")) {
      closeGroup({ byKeyboard: event.detail === 0 });
    }
  });

  svg.addEventListener("click", (event) => {
    const groupElement = event.target.closest(".at-grp");
    const point = event.target.closest(".at-pt, .at-cloud");
    if (point && state >= 1) {
      openGroup(point.dataset.group, { firmId: point.dataset.firm });
    } else if (groupElement && state >= 2) {
      const id = groupElement.dataset.group;
      if (id === openGroupId) {
        closeGroup();
      } else {
        openGroup(id);
      }
    }
  });
  svg.addEventListener("keydown", (event) => {
    const groupElement = event.target.closest(".at-grp");
    if (groupElement && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openGroup(groupElement.dataset.group, { byKeyboard: true });
    }
  });

  /* Mikroruch: każda rzecz we własnym czasie, tylko gdy scena jest w kadrze. */
  function blinkPoint() {
    if (state < 1 || !P.isOnScreen(stage)) {
      return;
    }
    replayClass(pickRandom(drawing.pointElements));
  }

  function driftCloud() {
    if (state < 1 || !P.isOnScreen(stage)) {
      return;
    }
    const dot = pickRandom(drawing.cloudDots);
    const offsetX = (Math.random() * 4 - 2).toFixed(1);
    const offsetY = (Math.random() * 4 - 2).toFixed(1);
    dot.style.transform = "translate(" + offsetX + "px," + offsetY + "px)";
  }

  function breatheGroup() {
    if (state < 2 || !P.isOnScreen(stage)) {
      return;
    }
    replayClass(findOne(".at-grp-disc", pickRandom(Object.values(drawing.groupElements))));
  }

  function pingSinsay() {
    if (state < 6 || !P.isOnScreen(stage)) {
      return;
    }
    replayClass(drawing.sinsayPing);
  }

  svg.addEventListener("animationend", (event) => {
    event.target.classList.remove("go");
  });

  measure();
  setState(pinned ? 0 : AT_MAP_FINAL);
  // skok prosto w środek toru (kotwica, przywrócenie strony): stan liczymy też
  // przy wejściu sceny w kadr, nie tylko przy zdarzeniu scroll
  P.watchVisible(story, (visible) => {
    if (visible) {
      onScrollFrame();
    }
  });

  return {
    onScrollFrame,
    resize() {
      measure();
      setState(pinned ? stateFromScroll() : state, { force: true, keepCard: true });
    },
    show() {
      measure();
      if (pinned) {
        setState(stateFromScroll(), { force: true });
      }
    },
    start(ticker) {
      ticker.every(blinkPoint, 900, 2800);
      ticker.every(blinkPoint, 1700, 4600);
      ticker.every(driftCloud, 500, 1600);
      ticker.every(breatheGroup, 3200, 7800);
      ticker.every(pingSinsay, 2400, 5600);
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

/* ===== Krzyż pięciu sił ===== */

function drawGauge(parent, force, centerX, centerY, radius) {
  gaugeSegments(force, centerX, centerY, radius).forEach((segment) => {
    svgElement("path", { class: segment.lit ? "at-seg at-seg-on" : "at-seg", d: segment.d }, parent);
  });
}

/* Środek krzyża: sektor. Pierścień rywalizacji (trzy stopnie, ocena własna)
   i w środku miniatura mapy grup: te same firmy, te same położenia. */
function drawCore(svg, rivalry) {
  const centerX = AT_CROSS.centerX;
  const centerY = AT_CROSS.centerY;
  const core = svgElement("g", {
    class: "at-node at-core",
    tabindex: 0,
    role: "button",
    "aria-controls": "at-sektor",
    "aria-expanded": "false",
    "aria-label": "Sektor, rywalizacja: ostrość walki średnia, ocena własna. Rozwiń szczegóły.",
  }, svg);
  svgElement("circle", { class: "at-core-disc", cx: centerX, cy: centerY, r: AT_CROSS.coreRadius - 10 }, core);
  svgElement("circle", { class: "at-core-halo", cx: centerX, cy: centerY, r: AT_CROSS.coreRadius + 14 }, core);
  const ring = svgElement("g", { class: "at-core-ring" }, core);
  drawGauge(ring, rivalry, centerX, centerY, AT_CROSS.coreRadius);

  // miniatura mapy grup: kwadrat 100 × 80 nad środkiem
  const mini = svgElement("g", { class: "at-core-map" }, core);
  const size = { left: centerX - 52, right: centerX + 52, top: centerY - 46, bottom: centerY + 30 };
  svgElement("path", {
    class: "at-core-axis",
    d: "M" + size.left + " " + size.top + "V" + size.bottom + "H" + size.right,
  }, mini);
  const dots = atData().strategicMap.firms.map((firm, index) => {
    const x = size.left + firm.x / 5 * (size.right - size.left);
    const y = size.bottom - firm.y / 5 * (size.bottom - size.top);
    return svgElement("circle", {
      class: "at-core-dot",
      cx: (x + (index % 3 - 1) * 2.2).toFixed(1),
      cy: (y + (index % 2) * 2).toFixed(1),
      r: 3,
      style: "--i:" + index,
    }, mini);
  });

  svgElement("text", { class: "at-core-label", x: centerX, y: centerY - 62, "text-anchor": "middle" }, core).textContent = "Sektor";
  svgElement("text", { class: "at-core-word", x: centerX, y: centerY + 64, "text-anchor": "middle" }, core).textContent = rivalry.text;
  svgElement("text", { class: "at-core-sub", x: centerX, y: centerY + 88, "text-anchor": "middle" }, core).textContent = "ostrość walki";
  return { core, dots };
}

function createCross(view, onSelect) {
  const svg = findOne(".at-cross", view);
  const centerX = AT_CROSS.centerX;
  const centerY = AT_CROSS.centerY;
  const forces = atData().forces.filter((force) => AT_CROSS_PLACES[force.id]).map((force) => (
    Object.assign({}, force, AT_CROSS_PLACES[force.id])
  ));
  const rivalry = atData().forces.find((force) => force.id === "sektor");
  const arms = {};
  const nodes = {};
  const flows = svgElement("g", { class: "at-flows" }, svg);
  let selected = "rys";

  // ramiona: od krawędzi węzła do krawędzi środka, z grotem
  forces.forEach((force) => {
    const deltaX = centerX - force.x;
    const deltaY = centerY - force.y;
    const length = Math.hypot(deltaX, deltaY);
    const unitX = deltaX / length;
    const unitY = deltaY / length;
    const fromX = force.x + unitX * (AT_CROSS.nodeRadius + 16);
    const fromY = force.y + unitY * (AT_CROSS.nodeRadius + 16);
    const toX = centerX - unitX * (AT_CROSS.coreRadius + 14);
    const toY = centerY - unitY * (AT_CROSS.coreRadius + 14);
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

  const coreParts = drawCore(svg, rivalry);
  nodes.sektor = coreParts.core;

  // cztery siły
  forces.forEach((force, index) => {
    const node = svgElement("g", {
      class: "at-node",
      tabindex: 0,
      role: "button",
      "aria-controls": "at-" + force.id,
      "aria-expanded": "false",
      "aria-label": force.spoken + ". Rozwiń szczegóły.",
      style: "--i:" + index,
    }, svg);
    svgElement("circle", { class: "at-node-halo", cx: force.x, cy: force.y, r: AT_CROSS.nodeRadius + 14 }, node);
    svgElement("circle", { class: "at-node-disc", cx: force.x, cy: force.y, r: AT_CROSS.nodeRadius }, node);
    drawGauge(node, force, force.x, force.y, AT_CROSS.nodeRadius + 7);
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

  // cząstki płyną od siły do sektora; wybrana siła płynie gęściej
  function spawnFlow(force) {
    if (!P.isOnScreen(svg) || flows.childElementCount > 48) {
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

  // rywalizacja w środku: od czasu do czasu jedna firma z miniatury się przepycha
  function jostle() {
    if (!P.isOnScreen(svg)) {
      return;
    }
    const dot = pickRandom(coreParts.dots);
    const offsetX = (Math.random() * 6 - 3).toFixed(1);
    const offsetY = (Math.random() * 6 - 3).toFixed(1);
    dot.style.transform = "translate(" + offsetX + "px," + offsetY + "px)";
    setTimeout(() => {
      dot.style.transform = "";
    }, 900 + Math.random() * 900);
  }

  return {
    select,
    start(ticker) {
      forces.forEach((force) => {
        const strength = force.value / force.segments; // 0–1
        ticker.every(() => spawnFlow(force), () => {
          const base = 500 + Math.random() * 1900;
          return (selected === force.id ? base / 3 : base) / (strength * 2);
        });
      });
      ticker.every(jostle, 600, 2200);
      ticker.every(jostle, 1300, 3600);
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
      requestAnimationFrame(() => panel.classList.add("at-in"));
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

/* ===== Pasek: litera otwartej siły, gdy czarny pas jest na ekranie ===== */

function markBarLetter(view, panels) {
  const band = findOne("#at-sily", view);
  const nav = findOne('.bar-sub[data-for="atrakcyjnosc"]');
  if (!nav || P.current !== "atrakcyjnosc" || !P.isOnScreen(band)) {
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
  map: null,
  cross: null,
  panels: null,
  scrollQueued: false,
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

/* Jedna klatka na zdarzenia scroll: litera w pasku i stan sceny mapy. */
function atScrollFrame() {
  atChapter.scrollQueued = false;
  if (P.current !== "atrakcyjnosc") {
    return;
  }
  markBarLetter(atChapter.view, atChapter.panels);
  atChapter.map.onScrollFrame();
}

P.chapter("atrakcyjnosc", {
  init(view) {
    atChapter.view = view;

    renderFactorTables(view);
    renderForceStrips(view);
    renderRevenues(view);
    renderMapRules(view);
    renderFirmTable(view);
    renderMarks(view);
    bindSourceLinks(view, view);

    atChapter.disc = createMarketDisc(view);
    drawSharesChart();
    atChapter.map = createMapStory(view);

    atChapter.cross = createCross(view, (id, options) => {
      atChapter.panels.open(id, Object.assign({ scroll: true }, options));
    });
    atChapter.panels = createForcePanels(view, atChapter.cross);

    // krzyż i profil sił we wniosku rysują się, gdy wejdą na ekran
    const band = findOne("#at-sily", view);
    if (REDUCED_MOTION) {
      band.classList.add("at-live");
    } else {
      P.watchVisible(band, (visible) => {
        if (visible) {
          band.classList.add("at-live");
        }
      });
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
      if (!atChapter.scrollQueued && P.current === "atrakcyjnosc") {
        atChapter.scrollQueued = true;
        requestAnimationFrame(atScrollFrame);
      }
    }, { passive: true });
  },

  show() {
    openPanelFromHash();
    atChapter.map.show();
    if (atChapter.ticker) {
      atChapter.ticker.stop();
    }
    atChapter.ticker = createTicker();
    atChapter.disc.start(atChapter.ticker);
    atChapter.map.start(atChapter.ticker);
    atChapter.cross.start(atChapter.ticker);
  },

  resize() {
    if (atChapter.map) {
      atChapter.map.resize();
    }
  },

  hide() {
    if (atChapter.ticker) {
      atChapter.ticker.stop();
    }
  },

  /* Wynik na stronie głównej: profil pięciu sił, każda na swojej skali. */
  result() {
    return (
      '<ul class="at-forces at-forces-home" aria-label="Pięć sił Portera, wyniki z rys. Z.2">' +
        forceStripHtml("#/atrakcyjnosc/") +
      "</ul>" +
      '<small class="own">pięć sił, każda na swojej skali; ocena własna</small>'
    );
  },

  /* Warstwa mapy: galerie i konkurenci, Podgorica w powiększeniu (położenie
     lokali przybliżone), różowe kółka = pierwsze Sinsay (plan 2027).
     New Yorker stoi już w dwóch miastach pierwszych Sinsay (Bijelo Polje,
     Radanovići), więc kwadrat sieci leży tuż obok różowego kółka. */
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
          (place.rival ? " Na miejscu jest już " + place.rival + " (wpis katalogu)." : "") +
        "</div>" +
        '<div class="x"><a href="#/atrakcyjnosc/at-z4">Źródło 4</a>' +
          (place.rival ? '<a href="#/atrakcyjnosc/at-z37">Źródło 37</a>' : "") +
        "</div>"
      ));
      scene.every(() => scene.pulse(ping), 3600 + index * 400, 9000 + index * 700);
    });

    // galerie i sklepy poza Podgoricą: pinezki; dwa punkty w Budvie rozsunięte o kilka jednostek
    const outside = data.mapPlaces.filter((place) => place.city !== "Podgorica");
    const labelled = new Set();
    outside.forEach((place, index) => {
      let [x, y] = P.geoToMap(place.latitude, place.longitude);
      const sameSpot = outside.filter((other) => (
        !other.nudge && other.latitude === place.latitude && other.longitude === place.longitude
      ));
      if (place.nudge) {
        x += place.nudge[0];
        y += place.nudge[1];
      } else if (sameSpot.length > 1) {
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
      // sklepy obok kółek Sinsay nie dostają podpisu miasta: nazwę miasta niesie karta
      if (!place.nudge && !labelled.has(place.city)) {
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
      "Galerie i sieci według źródeł, Podgorica w przybliżeniu (×7). " +
      "Różowe kółka: Sinsay 2027, kwadrat obok: New Yorker." +
      sourceSupHtml([4, 15, 18, 24, 26, 27, 37])
    );
  },
});
