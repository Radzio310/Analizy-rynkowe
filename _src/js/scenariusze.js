/* =====================================================================
   Rozdział 02: Scenariusze
   Jeden stan: wybrany scenariusz. Przełącznik (w scenie i w pasku) zmienia
   go, a każda część widoku nasłuchuje zmiany i przerysowuje się sama:
   lejek w hero, scena na czarnym pasie (sfery, mapa, sklepy, online),
   macierz trendów, sygnały i reakcja, reguły doboru, wynik i warstwa mapy
   na stronie głównej. Dane: scenariusze.dane.js.
   ===================================================================== */

/* ===== Stan: wybrany scenariusz ===== */

const scenarioState = {
  id: "likely",   // na start: najbardziej prawdopodobny
  listeners: [],
};

function scenarioData() {
  return P.data && P.data.scenariusze;
}

function currentScenario() {
  return scenarioData().scenarios.find((scenario) => scenario.id === scenarioState.id);
}

function onScenarioChange(listener) {
  scenarioState.listeners.push(listener);
}

function selectScenario(id) {
  if (id === scenarioState.id || !scenarioData()) {
    return;
  }
  scenarioState.id = id;
  const scenario = currentScenario();
  scenarioState.listeners.forEach((listener) => listener(scenario));
}

/* Sąsiedni scenariusz na liście (strzałki, stuknięcie w pasek sklepów). */
function neighbourScenarioId(step) {
  const ids = scenarioData().scenarios.map((scenario) => scenario.id);
  const index = ids.indexOf(scenarioState.id);
  return ids[(index + step + ids.length) % ids.length];
}

/* ===== Formatowanie liczb ===== */

/* +1,33 / −3,25 / 0,00; brak wartości = „brak” (jak w notatce z danymi). */
function formatSigned(value, digits = 2) {
  if (value == null) {
    return "brak";
  }
  const text = Math.abs(value).toFixed(digits).replace(".", ",");
  if (value > 0) {
    return "+" + text;
  }
  if (value < 0) {
    return "−" + text;
  }
  return text;
}

function formatImpact(value) {
  return formatSigned(value, 0);
}

function formatProbability(value) {
  return value.toFixed(2).replace(".", ",");
}

/* Pozycja na osi −5…+5 w procentach szerokości. */
function impactPercent(value) {
  return (value + 5) * 10;
}

/* Przypisy do listy źródeł rozdziału (sc-z1, sc-z2, ...). */
function sourcesHtml(numbers) {
  if (!numbers || !numbers.length) {
    return "";
  }
  const links = numbers.map((number) => (
    '<a href="#sc-z' + number + '" aria-label="Źródło ' + number + '">' + number + "</a>"
  ));
  return "<sup>" + links.join(",") + "</sup>";
}

function bindSources(scope) {
  findAll("sup a", scope).forEach((link) => P.bindPreview(link));
}

/* ===== Znaki scenariuszy: cztery linie lejka w małej skali ===== */

const SCENARIO_GLYPHS = {
  optimistic: { path: "M2 12C8 12 12 5 22 4", end: [22, 4] },
  likely: { path: "M2 12C8 12 13 10.5 22 10", end: [22, 10] },
  surprise: { path: "M2 12H8L11.5 6L15 18L22 15", end: [22, 15] },
  pessimistic: { path: "M2 12C8 12 12 19 22 20", end: [22, 20] },
};

function glyphSvg(id) {
  const glyph = SCENARIO_GLYPHS[id];
  return (
    '<svg class="sc-glyph" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="' + glyph.path + '"/>' +
      '<circle cx="' + glyph.end[0] + '" cy="' + glyph.end[1] + '" r="2.4"/>' +
    "</svg>"
  );
}

/* ===== Mikroruch: powtarzanie w losowych odstępach, zatrzymywane przy wyjściu ===== */

function createTimers() {
  const timers = new Set();
  return {
    /* watched (opcjonalnie): element, którego widoczność decyduje, czy akcja
       w ogóle się wykona. Poza kadrem timer tyka dalej, ale nic nie robi. */
    every(action, minDelay, maxDelay, watched) {
      if (REDUCED_MOTION) {
        return;
      }
      const schedule = () => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          if (!watched || P.isOnScreen(watched)) {
            action();
          }
          schedule();
        }, minDelay + Math.random() * (maxDelay - minDelay));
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

const chapterLife = createTimers();

/* Jednorazowa animacja klasy .go (ping, szarpnięcie struny).
   Restart bez wymuszania układu (bez odczytu getBoundingClientRect): klasa
   schodzi teraz, a wraca w następnej klatce, po naturalnym przeliczeniu stylów. */
function replayClass(element, className = "go") {
  if (REDUCED_MOTION) {
    return;
  }
  element.classList.remove(className);
  cancelAnimationFrame(element.replayFrame);
  element.replayFrame = requestAnimationFrame(() => {
    element.classList.add(className);
  });
}

/* Krótkie wejście nowej treści (przezroczystość i przesunięcie). */
function fadeIn(element, distance = 8) {
  if (REDUCED_MOTION || !element.animate) {
    return;
  }
  element.animate(
    [
      { opacity: 0, transform: "translateY(" + distance + "px)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 520, easing: "cubic-bezier(.2,.7,.1,1)" }
  );
}

/* Karta podglądu: najechanie lub stuknięcie (jak pinezki na mapie). */
function bindCard(element, html, onActivate) {
  element.dataset.card = "1";
  element.cardHtml = html;
  P.bindPreview(element, () => {
    if (onActivate) {
      onActivate();
    }
    if (TOUCH && P.preview.isShownFor(element)) {
      P.preview.hide(0);
    } else {
      P.preview.show(element);
    }
  });
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (onActivate) {
        onActivate();
      }
      P.preview.show(element);
    }
  });
}

/* Karta tylko po kliknięciu (długie listy: najechanie migałoby przy przewijaniu). */
function bindClickCard(element, html) {
  element.dataset.card = "1";
  element.cardHtml = html;
  const toggle = () => {
    if (P.preview.isShownFor(element)) {
      P.preview.hide(0);
    } else {
      P.preview.show(element);
    }
  };
  element.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      return; // przypis w wierszu działa jak zwykły przypis
    }
    toggle();
  });
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  });
}

/* ===== Przełącznik scenariusza (radiogroup) =====
   Dwa egzemplarze: duży w scenie (z nazwą i średnią) i skrócony w pasku.
   Strzałki przesuwają wybór, Home/End skaczą na skraj. */

function buildSwitch(container, withValues) {
  const data = scenarioData();
  const buttons = data.scenarios.map((scenario) => (
    '<button type="button" role="radio" class="sc-opt" data-id="' + scenario.id + '"' +
      ' aria-label="' + scenario.name + ", średnia " + formatSigned(scenario.total) + '">' +
      glyphSvg(scenario.id) +
      '<span class="sc-opt-name">' +
        '<span class="sc-opt-long">' + scenario.name + "</span>" +
        '<span class="sc-opt-short">' + scenario.short + "</span>" +
      "</span>" +
      (withValues ? '<span class="sc-opt-value">' + formatSigned(scenario.total) + "</span>" : "") +
    "</button>"
  ));
  container.innerHTML = '<i class="sc-switch-mark" aria-hidden="true"></i>' + buttons.join("");

  container.addEventListener("click", (event) => {
    const option = event.target.closest(".sc-opt");
    if (option) {
      selectScenario(option.dataset.id);
    }
  });

  container.addEventListener("keydown", (event) => {
    const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const ids = data.scenarios.map((scenario) => scenario.id);
    let nextId = null;
    if (event.key in steps) {
      nextId = neighbourScenarioId(steps[event.key]);
    } else if (event.key === "Home") {
      nextId = ids[0];
    } else if (event.key === "End") {
      nextId = ids[ids.length - 1];
    }
    if (!nextId) {
      return;
    }
    event.preventDefault();
    selectScenario(nextId);
    findOne('.sc-opt[data-id="' + nextId + '"]', container).focus();
  });

  updateSwitch(container);
}

function updateSwitch(container) {
  findAll(".sc-opt", container).forEach((option) => {
    const selected = option.dataset.id === scenarioState.id;
    option.setAttribute("aria-checked", String(selected));
    option.tabIndex = selected ? 0 : -1;
  });
  placeSwitchMark(container);
}

/* Znacznik pod wybraną opcją jedzie do niej (transform: przesunięcie i skala).
   Na telefonie opcje stoją w dwóch rzędach, więc liczy się też pionowo. */
function placeSwitchMark(container) {
  const mark = findOne(".sc-switch-mark", container);
  const option = findOne('.sc-opt[aria-checked="true"]', container);
  if (!mark || !option || !container.offsetWidth) {
    return;
  }
  const containerBox = container.getBoundingClientRect();
  const optionBox = option.getBoundingClientRect();
  const left = optionBox.left - containerBox.left;
  const top = optionBox.bottom - containerBox.top - 2;
  mark.style.transform =
    "translate(" + left.toFixed(1) + "px," + top.toFixed(1) + "px) scaleX(" + (optionBox.width / 100).toFixed(3) + ")";
  mark.classList.add("on");
}

/* ===== Lejek scenariuszy w hero =====
   Cztery linie od „dziś” do stanu otoczenia 2027–2029. Koniec linii to średnia
   siła wpływu scenariusza. Linia jest przyciskiem: wybiera scenariusz. */

const cone = {
  svg: null,
  lines: [],      // { group, hit, spark, ping, scenario }
  narrow: null,   // układ, dla którego narysowano lejek
};

function coneLayout(narrow) {
  if (narrow) {
    return { width: 400, height: 392, x0: 20, x1: 250, zero: 186, unit: 33, gap: 14, valueSize: 23 };
  }
  return { width: 640, height: 470, x0: 44, x1: 430, zero: 226, unit: 40, gap: 18, valueSize: 30 };
}

function conePath(layout, scenario) {
  const startX = layout.x0;
  const startY = layout.zero;
  const endX = layout.x1;
  const endY = layout.zero - scenario.total * layout.unit;
  const span = endX - startX;

  // niespodziankowy: biegnie jak spokojny, potem nagły skok w dół i odbicie
  if (scenario.id === "surprise") {
    const kinkX = startX + span * 0.46;
    return (
      "M" + startX + " " + startY +
      " C" + (startX + span * 0.22) + " " + startY + " " + (kinkX - span * 0.12) + " " + (startY - 14) + " " + kinkX + " " + (startY - 16) +
      " L" + (kinkX + span * 0.08) + " " + (endY + 46) +
      " L" + (kinkX + span * 0.17) + " " + (endY - 8) +
      " C" + (kinkX + span * 0.3) + " " + (endY - 4) + " " + (endX - span * 0.1) + " " + endY + " " + endX + " " + endY
    );
  }
  return (
    "M" + startX + " " + startY +
    " C" + (startX + span * 0.45) + " " + startY + " " + (startX + span * 0.6) + " " + endY + " " + endX + " " + endY
  );
}

function buildCone() {
  const svg = cone.svg;
  const narrow = innerWidth <= PHONE_WIDTH;
  const layout = coneLayout(narrow);
  const data = scenarioData();
  const yOf = (value) => layout.zero - value * layout.unit;
  const top = yOf(5);
  const bottom = yOf(-5);

  cone.narrow = narrow;
  cone.lines = [];
  svg.textContent = "";
  svg.setAttribute("viewBox", "0 0 " + layout.width + " " + layout.height);

  // wachlarz między optymistycznym a pesymistycznym
  const optimistic = data.scenarios[0];
  const pessimistic = data.scenarios[data.scenarios.length - 1];
  const span = layout.x1 - layout.x0;
  const control1 = layout.x0 + span * 0.45;
  const control2 = layout.x0 + span * 0.6;
  svgElement("path", {
    class: "sc-cone-fan",
    d: "M" + layout.x0 + " " + layout.zero +
      " C" + control1 + " " + layout.zero + " " + control2 + " " + yOf(optimistic.total) + " " + layout.x1 + " " + yOf(optimistic.total) +
      " L" + layout.x1 + " " + yOf(pessimistic.total) +
      " C" + control2 + " " + yOf(pessimistic.total) + " " + control1 + " " + layout.zero + " " + layout.x0 + " " + layout.zero + "Z",
  }, svg);

  // osie: dziś, horyzont, zero
  svgElement("line", { class: "sc-cone-axis", x1: layout.x0, x2: layout.x0, y1: top, y2: bottom }, svg);
  svgElement("line", { class: "sc-cone-axis", x1: layout.x1, x2: layout.x1, y1: top, y2: bottom }, svg);
  svgElement("line", { class: "sc-cone-zero", x1: layout.x0, x2: layout.x1, y1: layout.zero, y2: layout.zero }, svg);
  const axisLabels = [
    [layout.x1 - 8, top + 4, "end", "+5"],
    [layout.x1 - 8, bottom + 4, "end", "−5"],
    [layout.x0 + 8, top + 4, "start", "średnia siła wpływu"],
    [layout.x0, bottom + 28, "start", "2026, dziś"],
    [layout.x1, bottom + 28, "middle", "2027–2029"],
  ];
  axisLabels.forEach(([x, y, anchor, text]) => {
    svgElement("text", { class: "sc-cone-label", x, y, "text-anchor": anchor }, svg).textContent = text;
  });

  // linie scenariuszy
  data.scenarios.forEach((scenario, index) => {
    const endY = yOf(scenario.total);
    const group = svgElement("g", {
      class: "sc-cone-line",
      "data-id": scenario.id,
      role: "button",
      tabindex: 0,
      "aria-label": "Pokaż scenariusz: " + scenario.name + ", średnia " + formatSigned(scenario.total),
      style: "--d:" + (0.35 + index * 0.16 + Math.random() * 0.08).toFixed(2) + "s",
    }, svg);
    const path = conePath(layout, scenario);
    const hit = svgElement("path", { class: "sc-cone-hit", d: path }, group);
    svgElement("path", { class: "sc-cone-draw", d: path, pathLength: 1 }, group);
    const ping = svgElement("circle", { class: "sc-ping", cx: layout.x1, cy: endY, r: 6 }, group);
    svgElement("circle", { class: "sc-cone-end", cx: layout.x1, cy: endY, r: 6 }, group);
    const valueY = endY + layout.valueSize * 0.34;
    svgElement("text", {
      class: "sc-cone-value",
      x: layout.x1 + layout.gap,
      y: valueY,
      style: "font-size:" + layout.valueSize + "px",
    }, group).textContent = formatSigned(scenario.total);
    svgElement("text", {
      class: "sc-cone-name",
      x: layout.x1 + layout.gap,
      y: valueY + 16,
    }, group).textContent = narrow ? scenario.short : scenario.name;

    const spark = svgElement("circle", { class: "sc-spark", r: 3.2, cx: 0, cy: 0 }, group);
    cone.lines.push({ group, hit, spark, ping, scenario });

    group.addEventListener("click", () => chooseFromCone(scenario.id));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        chooseFromCone(scenario.id);
      }
    });
  });

  updateCone();
}

/* Wybór w lejku: scenariusz i przejście do sceny, gdzie widać skutki. */
function chooseFromCone(id) {
  selectScenario(id);
  P.jumpTo("#sc-scena");
}

function updateCone() {
  cone.lines.forEach((line) => {
    const selected = line.scenario.id === scenarioState.id;
    line.group.classList.toggle("on", selected);
    line.group.setAttribute("aria-pressed", String(selected));
  });
}

/* Iskra biegnie wzdłuż linii (punkty próbkowane z jej kształtu, ruch = transform). */
function runSpark(line) {
  if (!line.group.isConnected || !line.spark.animate) {
    return;
  }
  const length = line.hit.getTotalLength();
  const frames = [];
  const steps = 18;
  for (let step = 0; step <= steps; step++) {
    const point = line.hit.getPointAtLength(length * step / steps);
    let opacity = 1;
    if (step === 0 || step === steps) {
      opacity = 0;
    }
    frames.push({ transform: "translate(" + point.x.toFixed(1) + "px," + point.y.toFixed(1) + "px)", opacity });
  }
  line.spark.animate(frames, { duration: 1700 + Math.random() * 900, easing: "ease-in-out" });
}

function startConeLife() {
  cone.lines.forEach((line, index) => {
    const watched = line.group.ownerSVGElement;
    chapterLife.every(() => runSpark(line), 2400 + index * 500, 7600 + index * 900, watched);
    chapterLife.every(() => replayClass(line.ping), 3800 + index * 300, 10500, watched);
  });
}

/* ===== Scena: sfery na osi −5…+5 =====
   Każda sfera to struna rozpięta od wyniku pesymistycznego do optymistycznego:
   im dłuższa, tym bardziej burzliwa sfera i tym mocniej drga. Koralik na strunie
   to wybrany scenariusz. */

const STRING_PATH = "M0 12 Q6.25 0 12.5 12 T25 12 T37.5 12 T50 12 T62.5 12 T75 12 T87.5 12 T100 12";

const stage = {
  root: null,
  rows: [],       // { element, sphere, rider, output, extra, string, spread }
  pins: [],
  slots: [],
  online: null,
  totalShown: null,
};

function sphereRowHtml(label, values, spread, isTotal) {
  const data = scenarioData();
  const optimistic = values.optimistic;
  const pessimistic = values.pessimistic;
  const ticks = data.scenarios.map((scenario) => (
    '<i class="sc-tick" data-id="' + scenario.id + '" style="left:' + impactPercent(values[scenario.id]) + '%"></i>'
  ));
  return (
    '<div class="sc-row-name"><b>' + label + '</b><small class="sc-row-extra"></small></div>' +
    '<div class="sc-track">' +
      '<span class="sc-band" style="left:' + impactPercent(pessimistic) + "%;width:" + (optimistic - pessimistic) * 10 + '%">' +
        '<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">' +
          '<path class="sc-string" d="' + STRING_PATH + '" vector-effect="non-scaling-stroke"' +
            ' style="--amp:' + Math.min(1, spread / 6).toFixed(2) + '"/>' +
        "</svg>" +
      "</span>" +
      ticks.join("") +
      '<span class="sc-rider"><i class="sc-bead"></i><output></output></span>' +
    "</div>" +
    '<div class="sc-row-spread"><b>' + formatSigned(spread).replace("+", "") + "</b><small>" + (isTotal ? "średnio" : "rozpiętość") + "</small></div>"
  );
}

function sphereCardHtml(label, values, spread, count) {
  const data = scenarioData();
  const lines = data.scenarios.map((scenario) => (
    scenario.name + ": " + formatSigned(values[scenario.id])
  ));
  return (
    '<div class="o">Sfera · ' + count + " · ocena własna</div>" +
    '<div class="t">' + label + "</div>" +
    '<div class="d txt">' + lines.join("<br>") + "<br>Rozpiętość: " + formatSigned(spread).replace("+", "") + "</div>" +
    '<div class="x"><a href="#sc-trendy">Trendy tej sfery →</a></div>'
  );
}

function buildSpheres(container) {
  const data = scenarioData();
  const valuesFor = (key) => {
    const values = {};
    data.scenarios.forEach((scenario) => {
      values[scenario.id] = key === "all" ? scenario.total : scenario.spheres[key];
    });
    return values;
  };

  container.innerHTML =
    '<div class="sc-axis" aria-hidden="true">' +
      '<span style="left:0%">−5</span>' +
      '<span style="left:50%">0</span>' +
      '<span style="left:100%">+5</span>' +
    "</div>";

  const entries = data.spheres.map((sphere) => {
    const trendCount = data.trends.filter((trend) => trend.sphere === sphere.id).length;
    return { key: sphere.id, label: sphere.name, count: trendCount + " trendy" };
  });
  entries.push({ key: "all", label: "Razem", count: "20 trendów" });

  stage.rows = entries.map((entry, index) => {
    const values = valuesFor(entry.key);
    const spread = data.spread[entry.key];
    const row = document.createElement("div");
    row.className = "sc-row" + (entry.key === "all" ? " sc-row-total" : "");
    row.tabIndex = 0;
    row.setAttribute("role", "button");
    row.style.setProperty("--d", (index * 45 + Math.random() * 40).toFixed(0) + "ms");
    row.innerHTML = sphereRowHtml(entry.label, values, spread, entry.key === "all");
    container.appendChild(row);

    const string = findOne(".sc-string", row);
    bindCard(row, () => sphereCardHtml(entry.label, values, spread, entry.count), () => replayClass(string, "pluck"));
    return {
      element: row,
      key: entry.key,
      label: entry.label,
      values,
      spread,
      string,
      rider: findOne(".sc-rider", row),
      output: findOne(".sc-rider output", row),
      extra: findOne(".sc-row-extra", row),
    };
  });
}

function updateSpheres(scenario) {
  stage.rows.forEach((row) => {
    const value = row.values[scenario.id];
    row.rider.style.transform = "translateX(" + impactPercent(value) + "%)";
    row.output.textContent = formatSigned(value);
    row.element.setAttribute("aria-label", row.label + ": " + formatSigned(value) + ", rozpiętość " + formatSigned(row.spread).replace("+", ""));
    findAll(".sc-tick", row.element).forEach((tick) => {
      tick.classList.toggle("on", tick.dataset.id === scenario.id);
    });

    // scenariusz najbardziej prawdopodobny: osobno średnie dodatnich i ujemnych wpływów
    if (scenario.positive) {
      const [positive, positiveCount] = scenario.positive[row.key];
      const [negative, negativeCount] = scenario.negative[row.key];
      row.extra.textContent =
        "dodatnie " + formatSigned(positive) + " (" + positiveCount + ") · " +
        "ujemne " + formatSigned(negative) + " (" + negativeCount + ")";
    } else {
      row.extra.textContent = "";
    }
  });
}

/* Struny drgają same, w losowych odstępach; burzliwsze częściej. */
function startStringLife() {
  stage.rows.forEach((row) => {
    const calm = 1 - Math.min(1, row.spread / 6);
    chapterLife.every(() => replayClass(row.string, "pluck"), 5200 + calm * 9000, 12000 + calm * 14000, row.element);
  });
}

/* ===== Scena: liczba, nazwa, opis ===== */

function fitStageName() {
  const name = findOne(".sc-name", stage.root);
  if (!name || !name.offsetParent) {
    return;
  }
  // rozmiar dobrany do najdłuższej nazwy, żeby nie skakał przy przełączaniu
  const longest = scenarioData().scenarios
    .map((scenario) => scenario.name)
    .sort((first, second) => second.length - first.length)[0];
  const shown = name.textContent;
  name.textContent = longest;
  const size = fitTitle(name);
  name.textContent = shown;
  name.style.fontSize = size + "px";
}

function animateTotal(element, target) {
  const start = stage.totalShown == null ? target : stage.totalShown;
  stage.totalShown = target;
  if (REDUCED_MOTION || start === target) {
    element.textContent = formatSigned(target);
    return;
  }
  const began = performance.now();
  const duration = 650;
  const step = (now) => {
    const progress = Math.min(1, (now - began) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = formatSigned(start + (target - start) * eased);
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };
  requestAnimationFrame(step);
}

function storyHtml(scenario) {
  return (
    '<p class="sc-desc">' + scenario.description + "</p>" +
    (scenario.note ? '<p class="sc-warn">' + scenario.note + "</p>" : "") +
    '<p class="sc-meta">' +
      "Skład: " + scenario.pickRule + ". " +
      "Średnie prawdopodobieństwo wybranych wariantów " + formatProbability(scenario.meanProbability) + ". " +
      "Ocena własna." +
    "</p>"
  );
}

/* ===== Mapa: pięć lokalizacji w stanie scenariusza ===== */

/* Podpisy jak na mapie w rozdziale 01 (te same współrzędne). */
const SC_LABELS = {
  "Podgorica": { x: 227.6, y: 334.2, anchor: "middle" },
  "Bijelo Polje": { x: 362.3, y: 192.2, anchor: "start" },
  "Tuzi": { x: 272.7, y: 415.3, anchor: "start" },
  "Radanovići": { x: 108.2, y: 440.1, anchor: "end" },
  "Ulcinj": { x: 196.4, y: 556.9, anchor: "end" },
};

const PLACE_STATE_TAGS = {
  open: "2027",
  careful: "2027 · ostrożnie",
  deferred: "2028 · odroczone",
};

/* Rysuje pinezki w grupie. make(tag, atrybuty, rodzic) to svgElement albo scene.add. */
function buildPlacePins(group, make) {
  const data = scenarioData();
  return data.places.map((place, index) => {
    const label = SC_LABELS[place.name];
    const pin = make("g", {
      class: "sc-pin" + (index === 0 ? " cap" : ""),
      tabindex: 0,
      role: "button",
      style: "--d:" + (0.2 + index * 0.12 + Math.random() * 0.06).toFixed(2) + "s",
    }, group);
    make("circle", { class: "sc-pin-ring", cx: place.x, cy: place.y, r: 13 }, pin);
    const ping = make("circle", { class: "sc-ping", cx: place.x, cy: place.y, r: 6 }, pin);
    make("circle", { class: "sc-pin-dot", cx: place.x, cy: place.y, r: 6 }, pin);
    make("text", {
      class: "cn",
      x: label.x,
      y: label.y,
      "text-anchor": label.anchor,
    }, pin).textContent = place.name;
    const tag = make("text", {
      class: "sc-pin-tag",
      x: label.x,
      y: label.y + 17,
      "text-anchor": label.anchor,
    }, pin);
    return { pin, ping, tag, place, index };
  });
}

function placeCardHtml(entry) {
  const scenario = currentScenario();
  const [, text] = scenario.places[entry.index];
  const place = entry.place;
  const population = place.population.toLocaleString("pl-PL").replace(/\s/g, " ");
  const where = place.municipality ? "cała " + place.municipality : "gmina";
  return (
    '<div class="o">' + scenario.name + " · ocena własna</div>" +
    '<div class="t">' + place.name + "</div>" +
    '<div class="d txt">' + text.charAt(0).toUpperCase() + text.slice(1) + ". " +
      population + " mieszkańców (" + where + ", spis 2023).</div>"
  );
}

function updatePlacePins(pins, scenario) {
  pins.forEach((entry) => {
    const [state] = scenario.places[entry.index];
    entry.state = state;
    entry.pin.classList.remove("is-open", "is-careful", "is-deferred");
    entry.pin.classList.add("is-" + state);
    entry.tag.textContent = PLACE_STATE_TAGS[state];
    entry.pin.setAttribute("aria-label", entry.place.name + ": " + scenario.places[entry.index][1]);
  });
}

/* Pinezka „oddycha” we własnym rytmie; odroczona śpi. */
function pingPlaces(pins, every) {
  pins.forEach((entry) => {
    const [minDelay, maxDelay] = entry.index === 0 ? [2400, 5600] : [4200, 11000];
    every(() => {
      if (entry.state !== "deferred") {
        replayClass(entry.ping);
      }
    }, minDelay, maxDelay, entry.ping.ownerSVGElement);
  });
}

/* ===== Dziesięć miejsc sklepów i start online ===== */

/* Domek: obrys, wypełnienie, akcent, kreska (przyszłe) i przekreślenie (wstrzymane).
   Stan zmienia przezroczystość warstw, nie kształt. */
const HOUSE_PATH = "M2 15L15 3L28 15V38H2Z";

function buildSlots(svg, slotWidth, gap) {
  svg.textContent = "";
  const slots = [];
  for (let index = 0; index < 10; index++) {
    const group = svgElement("g", {
      class: "sc-slot",
      transform: "translate(" + index * (slotWidth + gap) + " 0)",
      style: "--d:" + (index * 45 + Math.random() * 60).toFixed(0) + "ms",
    }, svg);
    svgElement("path", { class: "sc-slot-base", d: HOUSE_PATH }, group);
    svgElement("path", { class: "sc-slot-fill", d: HOUSE_PATH }, group);
    svgElement("path", { class: "sc-slot-accent", d: HOUSE_PATH }, group);
    svgElement("path", { class: "sc-slot-dash", d: HOUSE_PATH }, group);
    svgElement("path", { class: "sc-slot-x", d: "M4 36L26 6" }, group);
    slots.push(group);
  }
  return slots;
}

const SLOT_STATES = ["open", "fast", "planned", "careful", "deferred", "later", "out", "held"];

function updateSlots(slots, scenario) {
  slots.forEach((slot, index) => {
    SLOT_STATES.forEach((state) => slot.classList.remove("is-" + state));
    slot.classList.add("is-" + scenario.slots[index]);
  });
}

function openedIn2027(scenario) {
  return scenario.places.filter(([state]) => state !== "deferred").length;
}

/* Oś miesięcy od debiutu; znacznik jedzie do terminu startu online. */
const ONLINE_AXIS = { left: 10, width: 370, months: 27 };

function buildOnline(svg) {
  svg.textContent = "";
  const axis = svgElement("g", { transform: "translate(" + ONLINE_AXIS.left + " 18)" }, svg);
  svgElement("line", { class: "sc-online-axis", x1: 0, x2: ONLINE_AXIS.width, y1: 0, y2: 0 }, axis);
  const progress = svgElement("line", { class: "sc-online-fill", x1: 0, x2: ONLINE_AXIS.width, y1: 0, y2: 0 }, axis);
  [0, 6, 12, 18, 24].forEach((month) => {
    const x = month / ONLINE_AXIS.months * ONLINE_AXIS.width;
    svgElement("line", { class: "sc-online-tick", x1: x, x2: x, y1: -4, y2: 4 }, axis);
    svgElement("text", {
      class: "sc-online-label",
      x,
      y: 24,
      "text-anchor": month === 0 ? "start" : "middle",
    }, axis).textContent = month === 0 ? "debiut" : month + " mies.";
  });
  const marker = svgElement("g", { class: "sc-online-marker" }, axis);
  svgElement("path", { class: "sc-online-more", d: "M8 0H34M29 -4L34 0L29 4" }, marker);
  svgElement("circle", { class: "sc-online-ring", r: 9 }, marker);
  svgElement("circle", { class: "sc-online-dot", r: 4.5 }, marker);
  return { progress, marker };
}

function updateOnline(online, scenario) {
  const fraction = scenario.online.months / ONLINE_AXIS.months;
  online.marker.style.transform = "translateX(" + (fraction * ONLINE_AXIS.width).toFixed(1) + "px)";
  online.progress.style.transform = "scaleX(" + fraction.toFixed(3) + ")";
  online.marker.classList.toggle("at-least", scenario.online.atLeast);
}

/* ===== Scena: składanie i odświeżanie ===== */

function buildStage(view) {
  stage.root = findOne(".sc-stage", view);
  buildSwitch(findOne(".sc-switch-stage", stage.root), true);
  buildSpheres(findOne(".sc-spheres", stage.root));

  const pinsGroup = findOne(".sc-pins", stage.root);
  stage.pins = buildPlacePins(pinsGroup, svgElement);
  stage.pins.forEach((entry) => bindCard(entry.pin, () => placeCardHtml(entry)));

  const slotsSvg = findOne(".sc-slots", stage.root);
  stage.slots = buildSlots(slotsSvg, 30, 10);
  slotsSvg.addEventListener("click", () => selectScenario(neighbourScenarioId(1)));
  stage.online = buildOnline(findOne(".sc-online", stage.root));
}

function updateStage(scenario, animate) {
  const name = findOne(".sc-name", stage.root);
  name.textContent = scenario.name;
  animateTotal(findOne(".sc-total-value", stage.root), scenario.total);
  stage.root.dataset.scenario = scenario.id;

  const story = findOne(".sc-story", stage.root);
  story.innerHTML = storyHtml(scenario);

  updateSwitch(findOne(".sc-switch-stage", stage.root));
  updateSpheres(scenario);
  updatePlacePins(stage.pins, scenario);
  updateSlots(stage.slots, scenario);
  updateOnline(stage.online, scenario);

  findOne(".sc-slots-count", stage.root).textContent =
    openedIn2027(scenario) + " w 2027 r. · docelowo " + (scenario.id === "pessimistic" ? "ok. 7" : "ok. 10");
  findOne(".sc-slots-note", stage.root).textContent = "Sklepy 6–10 (lokalizacje bd.): " + scenario.later + ".";
  findOne(".sc-online-text", stage.root).textContent = scenario.online.text;

  if (animate) {
    fadeIn(name, 10);
    fadeIn(story, 6);
  }
}

/* ===== Macierz trendów: siła wpływu × prawdopodobieństwo ===== */

const MATRIX_PLOT = { width: 300, height: 46, left: 15, unit: 27, axisY: 20 };

function matrixX(value) {
  return MATRIX_PLOT.left + (value + 5) * MATRIX_PLOT.unit;
}

function bubbleRadius(probability) {
  return 3.5 + 12 * Math.sqrt(probability);
}

function trendShortName(trend) {
  return trend.name.split(" (")[0];
}

function variantLine(variant) {
  const [direction, impact, probability] = variant;
  return direction + " · " + formatImpact(impact) + " · p = " + formatProbability(probability);
}

function trendCardHtml(trend) {
  const rows = trend.variants.map((variant) => (
    "<b>" + variantLine(variant) + "</b><br>" + variant[3]
  ));
  return (
    '<div class="o">' + trend.id + " · ocena własna</div>" +
    '<div class="t">' + trend.name + "</div>" +
    '<div class="d txt">' + rows.join("<br><br>") +
      "<br><br>Wartość oczekiwana: " + formatSigned(trend.expected) + "</div>"
  );
}

function buildMatrixPlot(svg, trend) {
  svgElement("line", {
    class: "sc-mx-axis",
    x1: matrixX(-5),
    x2: matrixX(5),
    y1: MATRIX_PLOT.axisY,
    y2: MATRIX_PLOT.axisY,
  }, svg);
  for (let value = -5; value <= 5; value++) {
    svgElement("line", {
      class: value === 0 ? "sc-mx-zero" : "sc-mx-grid",
      x1: matrixX(value),
      x2: matrixX(value),
      y1: MATRIX_PLOT.axisY - (value === 0 ? 16 : 3),
      y2: MATRIX_PLOT.axisY + (value === 0 ? 16 : 3),
    }, svg);
  }

  // wartość oczekiwana: romb na osi
  svgElement("path", {
    class: "sc-mx-ev",
    d: "M0 -4.5L4.5 0L0 4.5L-4.5 0Z",
    transform: "translate(" + matrixX(trend.expected).toFixed(1) + " " + MATRIX_PLOT.axisY + ")",
  }, svg);

  const fills = trend.variants.map((variant) => {
    const [, impact, probability] = variant;
    const x = matrixX(impact);
    const radius = bubbleRadius(probability);
    svgElement("circle", { class: "sc-mx-var", cx: x, cy: MATRIX_PLOT.axisY, r: radius }, svg);
    const fill = svgElement("circle", { class: "sc-mx-fill", cx: x, cy: MATRIX_PLOT.axisY, r: radius }, svg);
    svgElement("text", {
      class: "sc-mx-num",
      x,
      y: MATRIX_PLOT.height - 1,
      "text-anchor": "middle",
    }, svg).textContent = formatImpact(impact);
    return fill;
  });

  // pierścień wybranego wariantu: przesuwa się między kołami (transform)
  const ring = svgElement("circle", { class: "sc-mx-ring", cx: 0, cy: 0, r: 10 }, svg);
  return { fills, ring };
}

function buildMatrix(container) {
  const data = scenarioData();
  const rows = [];
  data.spheres.forEach((sphere) => {
    const trends = data.trends.filter((trend) => trend.sphere === sphere.id);
    const head = document.createElement("div");
    head.className = "sc-mx-sphere rv";
    head.innerHTML = "<b>" + sphere.name + "</b><small>" + trends.length + " trendy</small>";
    container.appendChild(head);

    trends.forEach((trend) => {
      const trendIndex = data.trends.indexOf(trend);
      const row = document.createElement("div");
      row.className = "sc-mx-row rv";
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute("aria-label", trend.id + " " + trend.name + ": pokaż trzy warianty");
      row.style.setProperty("--d", (rows.length * 22).toFixed(0) + "ms");
      row.innerHTML =
        '<span class="sc-mx-id">' + trend.id + "</span>" +
        '<div class="sc-mx-text">' +
          "<b>" + trendShortName(trend) + sourcesHtml(trend.sources) + "</b>" +
          '<p class="sc-mx-why"></p>' +
        "</div>" +
        '<svg class="sc-mx-plot" viewBox="0 0 ' + MATRIX_PLOT.width + " " + MATRIX_PLOT.height + '" aria-hidden="true"></svg>';
      container.appendChild(row);
      const plot = buildMatrixPlot(findOne(".sc-mx-plot", row), trend);
      bindClickCard(row, () => trendCardHtml(trend));
      rows.push({ row, trend, trendIndex, why: findOne(".sc-mx-why", row), ...plot });
    });
  });
  bindSources(container);
  return rows;
}

function updateMatrix(rows, scenario, animate) {
  rows.forEach((entry) => {
    const pick = scenario.picks[entry.trendIndex];
    const variant = entry.trend.variants[pick];
    const [, impact, probability, reason] = variant;
    entry.fills.forEach((fill, index) => fill.classList.toggle("on", index === pick));
    const scale = (bubbleRadius(probability) + 4) / 10;
    entry.ring.style.transform =
      "translate(" + matrixX(impact).toFixed(1) + "px," + MATRIX_PLOT.axisY + "px) scale(" + scale.toFixed(3) + ")";
    entry.why.innerHTML = '<span class="sc-mx-kind">' + variantLine(variant) + "</span> " + reason;
    if (animate) {
      fadeIn(entry.why, 4);
    }
  });
}

/* Pełna tabela w <details>: wiersz = trend, kolumny = trzy warianty. */
function buildFullTable(container) {
  const data = scenarioData();
  const headers = ["Trend", "Wzrost", "Stabilizacja", "Regres"];
  const body = data.trends.map((trend) => {
    const cells = trend.variants.map((variant, index) => (
      '<td data-l="' + headers[index + 1] + '">' +
        '<span class="sc-cell-num">' + formatImpact(variant[1]) + " · p = " + formatProbability(variant[2]) + "</span> " +
        variant[3] +
      "</td>"
    ));
    return "<tr><th>" + trend.id + " " + trend.name + sourcesHtml(trend.sources) + "</th>" + cells.join("") + "</tr>";
  });
  container.innerHTML =
    '<table class="stk sc-table">' +
      "<thead><tr>" + headers.map((header) => "<th>" + header + "</th>").join("") + "</tr></thead>" +
      "<tbody>" + body.join("") + "</tbody>" +
    "</table>" +
    '<p class="note">Wpływ (−5…+5) i prawdopodobieństwo: ocena własna. Uzasadnienia z danymi z rozdziału 01 PESTEL.</p>';
  bindSources(container);
}

/* ===== Sygnały i reakcja ===== */

function watchHtml(scenario) {
  // treść w <span>, żeby przypis nie stał się osobną komórką siatki wiersza
  const item = ([text, sources]) => "<li><span>" + text + sourcesHtml(sources) + "</span></li>";
  const signals = scenario.signals.map(item);
  const reactions = scenario.reaction.map(item);
  return (
    '<p class="sc-watch-now">' + glyphSvg(scenario.id) + "<b>" + scenario.name + "</b>" +
      "<span>średnia " + formatSigned(scenario.total) + "</span></p>" +
    '<div class="sc-two">' +
      "<div><h4>Sygnały</h4><ol class=\"sc-signals\">" + signals.join("") + "</ol></div>" +
      "<div><h4>Reakcja Sinsay</h4><ol class=\"sc-reaction\">" + reactions.join("") + "</ol></div>" +
    "</div>" +
    '<p class="note">Sygnały, progi i reakcja: ocena własna. Plan wyjściowy: 5 sklepów w 2027 r., docelowo ok. 10, sklep online ok. rok po debiucie.' +
      sourcesHtml([4]) + "</p>"
  );
}

function updateWatch(container, scenario, animate) {
  container.innerHTML = watchHtml(scenario);
  bindSources(container);
  if (animate) {
    fadeIn(container, 8);
  }
}

/* ===== Metoda: reguły doboru (klikalne, wybierają scenariusz) ===== */

function buildRules(list) {
  const data = scenarioData();
  list.innerHTML = data.scenarios.map((scenario) => (
    '<li><button type="button" class="sc-rule" data-sc-pick="' + scenario.id + '">' +
      glyphSvg(scenario.id) +
      "<b>" + scenario.name + "</b>" +
      "<span>Typ: " + scenario.rule + ". Wybór wariantu: " + scenario.pickRule + ".</span>" +
    "</button></li>"
  )).join("");
}

function updatePressed(scope, scenario) {
  findAll("[data-sc-pick]", scope).forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.scPick === scenario.id));
  });
}

/* ===== Wnioski: burzliwość i wartość oczekiwana ===== */

function buildTurbulence(list) {
  const data = scenarioData();
  const ranked = data.spheres
    .map((sphere) => ({ name: sphere.name, spread: data.spread[sphere.id] }))
    .sort((first, second) => second.spread - first.spread);
  list.innerHTML = ranked.map((entry, index) => (
    '<li class="' + (index === 0 ? "hl" : "") + '">' +
      "<span>" + entry.name + "</span>" +
      '<div class="t"><i style="--w:' + entry.spread * 10 + '%"></i></div>' +
      "<output>" + formatSigned(entry.spread).replace("+", "") + "</output>" +
    "</li>"
  )).join("");
}

/* Słupki od zera: dodatnie w prawo (czerń), ujemne w lewo (akcent).
   Telefon: nazwa nad słupkiem, komputer: nazwa po lewej. */
function buildExpectedChart(svg) {
  const data = scenarioData();
  const narrow = innerWidth <= PHONE_WIDTH;
  const sorted = [...data.trends].sort((first, second) => second.expected - first.expected);
  const layout = narrow
    ? { width: 360, rowHeight: 34, labelWidth: 0, zero: 180, unit: 74, top: 16 }
    : { width: 720, rowHeight: 25, labelWidth: 290, zero: 500, unit: 100, top: 8 };
  const height = layout.top + sorted.length * layout.rowHeight + 10;
  svg.textContent = "";
  svg.setAttribute("viewBox", "0 0 " + layout.width + " " + height);
  svg.dataset.narrow = narrow ? "1" : "";

  svgElement("line", {
    class: "sc-ev-zero",
    x1: layout.zero,
    x2: layout.zero,
    y1: 0,
    y2: height - 6,
  }, svg);

  sorted.forEach((trend, index) => {
    const rowTop = layout.top + index * layout.rowHeight;
    const barY = narrow ? rowTop + 14 : rowTop + 6;
    const barHeight = narrow ? 11 : 12;
    const width = Math.abs(trend.expected) * layout.unit;
    const x = trend.expected >= 0 ? layout.zero : layout.zero - width;
    const label = svgElement("text", {
      class: "sc-ev-label",
      x: narrow ? 0 : 0,
      y: narrow ? rowTop + 8 : barY + 10,
    }, svg);
    label.textContent = trend.id + "  " + trendShortName(trend);
    svgElement("rect", {
      class: "sc-ev-bar " + (trend.expected >= 0 ? "pos" : "neg"),
      x: x.toFixed(1),
      y: barY,
      width: Math.max(1, width).toFixed(1),
      height: barHeight,
      rx: 2,
      style: "transform-origin:" + layout.zero + "px 0;transition-delay:" + (index * 35) + "ms",
    }, svg);
    const valueX = trend.expected >= 0 ? layout.zero + width + 6 : layout.zero - width - 6;
    svgElement("text", {
      class: "sc-ev-value",
      x: valueX.toFixed(1),
      y: barY + 10,
      "text-anchor": trend.expected >= 0 ? "start" : "end",
    }, svg).textContent = formatSigned(trend.expected);
  });
}

/* ===== Haki rozdziału ===== */

const scenarioView = {
  view: null,
  matrixRows: [],
  barSwitch: null,
  watch: null,
};

/* Wynik i warstwa mapy strony głównej słuchają tego samego stanu. */
const homeScenarioLayer = {
  scene: null,
  pins: [],
  slots: [],
  onlineText: null,
};

function updateHomeLayer(scenario) {
  const layer = homeScenarioLayer;
  if (!layer.scene || !layer.scene.group.isConnected) {
    return;
  }
  updatePlacePins(layer.pins, scenario);
  updateSlots(layer.slots, scenario);
  setHomeOnlineText(layer.onlineText, scenario);
  layer.scene.caption(homeCaptionHtml(scenario));
}

/* Termin sklepu online pod paskiem sklepów. Długi opis łamiemy przed nawiasem,
   żeby napis nie wychodził za prawą krawędź mapy. */
function setHomeOnlineText(textElement, scenario) {
  const [mainText, bracketText] = scenario.online.text.split(" (");
  textElement.textContent = "";
  const firstLine = svgElement("tspan", { x: 0 }, textElement);
  firstLine.textContent = "Online: " + mainText;
  if (bracketText) {
    const secondLine = svgElement("tspan", { x: 0, dy: 14 }, textElement);
    secondLine.textContent = "(" + bracketText;
  }
}

function homeCaptionHtml(scenario) {
  return (
    "Scenariusz " + scenario.name.toLowerCase() + ". Stan sklepów: ocena własna, lokalizacje 6–10: bd." +
    sourcesHtml([4, 5])
  );
}

onScenarioChange((scenario) => {
  const chapter = scenarioView;
  if (chapter.view) {
    updateCone();
    updateStage(scenario, true);
    updateMatrix(chapter.matrixRows, scenario, true);
    updateWatch(chapter.watch, scenario, true);
    updatePressed(chapter.view, scenario);
    if (chapter.barSwitch) {
      updateSwitch(chapter.barSwitch);
    }
  }
  updatePressed(document.querySelector(".home-panel") || document, scenario);
  updateHomeLayer(scenario);
});

/* Przyciski z data-sc-pick (wynik na stronie głównej, reguły w Metodzie). */
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-sc-pick]");
  if (button) {
    selectScenario(button.dataset.scPick);
  }
});

P.chapter("scenariusze", {
  init(view) {
    if (!scenarioData()) {
      findOne(".sc-stage .wrap", view).innerHTML =
        '<p class="sc-empty">Brak danych scenariuszy: plik scenariusze.dane.js nie został wczytany.</p>';
      return;
    }
    scenarioView.view = view;
    const scenario = currentScenario();

    cone.svg = findOne(".sc-cone", view);
    buildCone();
    buildStage(view);
    scenarioView.matrixRows = buildMatrix(findOne(".sc-matrix", view));
    buildFullTable(findOne(".sc-full-table", view));
    scenarioView.watch = findOne(".sc-watch", view);
    buildRules(findOne(".sc-rules", view));
    buildTurbulence(findOne(".sc-turbulence", view));
    buildExpectedChart(findOne(".sc-ev", view));

    scenarioView.barSwitch = findOne('.bar-sub[data-for="scenariusze"] .sc-switch-bar');
    if (scenarioView.barSwitch) {
      buildSwitch(scenarioView.barSwitch, false);
    }

    updateStage(scenario, false);
    updateMatrix(scenarioView.matrixRows, scenario, false);
    updateWatch(scenarioView.watch, scenario, false);
    updatePressed(view, scenario);
    P.reveal(view);
  },

  show(view) {
    if (!scenarioView.view) {
      return;
    }
    // scena mogła się zmienić na stronie głównej
    const scenario = currentScenario();
    updateCone();
    updateStage(scenario, false);
    updateMatrix(scenarioView.matrixRows, scenario, false);
    updateWatch(scenarioView.watch, scenario, false);
    updatePressed(view, scenario);
    fitStageName();

    chapterLife.stop();
    startConeLife();
    startStringLife();
    pingPlaces(stage.pins, chapterLife.every);
  },

  // po czcionkach i po pokazaniu paska: znaczniki przełączników i nazwa
  ready() {
    if (!scenarioView.view) {
      return;
    }
    fitStageName();
    placeSwitchMark(findOne(".sc-switch-stage", stage.root));
    if (scenarioView.barSwitch) {
      placeSwitchMark(scenarioView.barSwitch);
    }
  },

  hide() {
    chapterLife.stop();
    P.preview.hide(0);
  },

  resize(view) {
    if (!scenarioView.view) {
      return;
    }
    fitStageName();
    placeSwitchMark(findOne(".sc-switch-stage", stage.root));
    if (scenarioView.barSwitch) {
      placeSwitchMark(scenarioView.barSwitch);
    }
    const narrow = innerWidth <= PHONE_WIDTH;
    if (narrow !== cone.narrow) {
      buildCone();
      chapterLife.stop();
      startConeLife();
      startStringLife();
      pingPlaces(stage.pins, chapterLife.every);
    }
    const chart = findOne(".sc-ev", view);
    if (Boolean(chart.dataset.narrow) !== narrow) {
      buildExpectedChart(chart);
    }
  },

  /* Wynik na stronie głównej: cztery średnie, stuknięcie zmienia warstwę mapy. */
  result() {
    if (!scenarioData()) {
      return "";
    }
    const items = scenarioData().scenarios.map((scenario) => (
      "<li>" +
        '<button type="button" class="sc-res-item" data-sc-pick="' + scenario.id + '"' +
          ' aria-pressed="' + String(scenario.id === scenarioState.id) + '"' +
          ' aria-label="' + scenario.name + ", średnia " + formatSigned(scenario.total) + '">' +
          glyphSvg(scenario.id) +
          "<b>" + formatSigned(scenario.total) + "</b>" +
          '<span class="sc-res-name">' + scenario.short + "</span>" +
        "</button>" +
      "</li>"
    ));
    return (
      '<ul class="sc-res" aria-label="Średnia siła wpływu w scenariuszach, ocena własna">' + items.join("") + "</ul>" +
      '<small class="own">średnia siła wpływu 20 trendów, ocena własna</small>'
    );
  },

  /* Warstwa mapy: pięć lokalizacji w stanie wybranego scenariusza,
     dziesięć miejsc sklepów i termin startu online w rogu mapy. */
  layer(scene) {
    if (!scenarioData()) {
      return;
    }
    const scenario = currentScenario();
    const layer = homeScenarioLayer;
    layer.scene = scene;
    layer.pins = buildPlacePins(scene.group, (tag, attributes, parent) => scene.add(tag, attributes, parent));
    layer.pins.forEach((entry) => scene.card(entry.pin, () => placeCardHtml(entry)));

    // pasek sklepów: stuknięcie przechodzi do następnego scenariusza
    const plan = scene.add("g", {
      class: "sc-layer-plan",
      transform: "translate(318 34)",
      role: "button",
      tabindex: 0,
      "aria-label": "Następny scenariusz",
    });
    const title = scene.add("text", { class: "sc-layer-title", x: 0, y: 0 }, plan);
    title.textContent = "Sklepy 1–10";
    const slotsGroup = scene.add("g", { transform: "translate(0 10) scale(.5)" }, plan);
    layer.slots = buildSlots(slotsGroup, 30, 10);
    layer.onlineText = scene.add("text", { class: "sc-layer-online", x: 0, y: 46 }, plan);
    const next = () => selectScenario(neighbourScenarioId(1));
    plan.addEventListener("click", next);
    plan.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        next();
      }
    });

    updatePlacePins(layer.pins, scenario);
    updateSlots(layer.slots, scenario);
    setHomeOnlineText(layer.onlineText, scenario);
    pingPlaces(layer.pins, scene.every);
    scene.caption(homeCaptionHtml(scenario));
  },
});
