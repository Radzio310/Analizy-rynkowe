/* =====================================================================
   Wykresy wspólne dla rozdziałów (SVG rysowane w JS)
   Animację wejścia robi CSS: figura z klasą .rv dostaje .in, wtedy linie
   (.ln) się rysują, a punkty (.dt) i prognoza (.fc) pojawiają się.
   ===================================================================== */

/* Kolor z tokenów CSS (np. "--accent"), żeby wykresy nie miały własnych barw. */
P.token = function (name) {
  return getComputedStyle(ROOT).getPropertyValue(name).trim();
};

/* Kolory pomocnicze wykresów, wzięte z dotychczasowego wyglądu. */
const CHART_GRID = "#ececef";
const CHART_MUTED_SERIES = "#c5c5cb";

function formatNumber(value) {
  return String(value).replace(".", ",");
}

/* Wykres liniowy.
   svgId    id elementu <svg class="chart" viewBox="0 0 W H">
   options  {
     labels: ["2016", ...],         podpisy osi X
     min, max, step: liczby osi Y,
     every: co który podpis osi X pokazać,
     unit: "%" w podpowiedzi punktu,
     series: [{
       values: [...], null = brak danych
       color: kolor linii,
       width: grubość (domyślnie 2,5),
       forecastFrom: indeks, od którego linia jest przerywana (prognoza),
       dots: true = punkty z podpowiedzią
     }]
   } */
P.lineChart = function (svgId, options) {
  const svg = document.getElementById(svgId);
  if (!svg) {
    return;
  }
  const [width, height] = svg.getAttribute("viewBox").split(" ").slice(2).map(Number);
  const padding = { left: 34, right: 10, top: 10, bottom: 26 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const lastIndex = options.labels.length - 1;

  const xAt = (index) => padding.left + index * plotWidth / lastIndex;
  const yAt = (value) => padding.top + (options.max - value) * plotHeight / (options.max - options.min);

  // siatka i oś Y
  for (let value = options.min; value <= options.max; value += options.step) {
    svgElement("line", {
      x1: padding.left,
      x2: width - padding.right,
      y1: yAt(value),
      y2: yAt(value),
      stroke: value === 0 ? P.token("--ink") : CHART_GRID,
      "stroke-width": 1,
    }, svg);
    const label = svgElement("text", { x: padding.left - 8, y: yAt(value) + 4, "text-anchor": "end" }, svg);
    label.textContent = value;
  }

  // oś X
  options.labels.forEach((text, index) => {
    if (index % options.every === 0 || index === lastIndex) {
      const label = svgElement("text", { x: xAt(index), y: height - 6, "text-anchor": "middle" }, svg);
      label.textContent = text;
    }
  });

  // serie
  options.series.forEach((series) => {
    const points = series.values.map((value, index) => (value == null ? null : [xAt(index), yAt(value)]));
    const solidEnd = series.forecastFrom ?? points.length;
    const solidPoints = points.slice(0, solidEnd).filter(Boolean);

    svgElement("polyline", {
      class: "ln",
      pathLength: 1,
      points: solidPoints.map((point) => point.join(",")).join(" "),
      fill: "none",
      stroke: series.color,
      "stroke-width": series.width || 2.5,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }, svg);

    if (series.forecastFrom != null) {
      const forecastPoints = points.slice(series.forecastFrom - 1).filter(Boolean);
      svgElement("polyline", {
        class: "fc",
        points: forecastPoints.map((point) => point.join(",")).join(" "),
        fill: "none",
        stroke: series.color,
        "stroke-width": 2.5,
        "stroke-dasharray": "5 5",
      }, svg);
    }

    if (series.dots) {
      points.forEach((point, index) => {
        if (!point) {
          return;
        }
        const isForecast = series.forecastFrom != null && index >= series.forecastFrom;
        const dot = svgElement("circle", {
          class: "dt",
          cx: point[0],
          cy: point[1],
          r: 3.6,
          fill: isForecast ? P.token("--paper") : series.color,
          stroke: series.color,
          "stroke-width": 2,
        }, svg);
        const tooltip = svgElement("title", {}, dot);
        tooltip.textContent = options.labels[index] + ": " + formatNumber(series.values[index]) + options.unit;
      });
    }
  });
};

/* Piramida wieku: mężczyźni w lewo (ink), kobiety w prawo (akcent).
   rows: [["0–4", mężczyźni, kobiety], ...] od najmłodszych, total: cała populacja. */
P.agePyramid = function (svgId, rows, total) {
  const svg = document.getElementById(svgId);
  if (!svg) {
    return;
  }
  const center = 360;
  const gap = 34;
  const rowHeight = 20;
  const scale = (center - gap - 10) / 4.2; // 4,2% populacji = pełna szerokość połowy
  const rowCount = rows.length;
  const ink = P.token("--ink");
  const accent = P.token("--accent");

  rows.forEach(([group, men, women], index) => {
    const y = 6 + (rowCount - 1 - index) * rowHeight;
    const menShare = men / total * 100;
    const womenShare = women / total * 100;
    const delay = "transition-delay:" + (rowCount - index) * 40 + "ms";

    const menBar = svgElement("rect", {
      class: "pm",
      style: delay,
      x: center - gap - menShare * scale,
      y,
      width: menShare * scale,
      height: rowHeight - 5,
      rx: 3,
      fill: ink,
    }, svg);
    svgElement("title", {}, menBar).textContent = "Mężczyźni " + group + ": " + formatNumber(menShare.toFixed(1)) + "%";

    const womenBar = svgElement("rect", {
      class: "pf",
      style: delay,
      x: center + gap,
      y,
      width: womenShare * scale,
      height: rowHeight - 5,
      rx: 3,
      fill: accent,
    }, svg);
    svgElement("title", {}, womenBar).textContent = "Kobiety " + group + ": " + formatNumber(womenShare.toFixed(1)) + "%";

    svgElement("text", { x: center, y: y + 12, "text-anchor": "middle" }, svg).textContent = group;
  });

  const axisY = 6 + rowCount * rowHeight + 12;
  [0, 1, 2, 3, 4].forEach((percent) => {
    svgElement("text", { x: center - gap - percent * scale, y: axisY, "text-anchor": "middle" }, svg).textContent = percent + "%";
    svgElement("text", { x: center + gap + percent * scale, y: axisY, "text-anchor": "middle" }, svg).textContent = percent + "%";
  });
  svgElement("text", { x: center - gap, y: axisY + 20, "text-anchor": "end", style: "font-weight:500;fill:" + ink }, svg).textContent = "Mężczyźni";
  svgElement("text", { x: center + gap, y: axisY + 20, style: "font-weight:500;fill:" + accent }, svg).textContent = "Kobiety";
};
