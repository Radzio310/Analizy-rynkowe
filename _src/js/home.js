/* =====================================================================
   Strona główna: Mapa-scena
   Lista rozdziałów z rejestru, panel wybranego rozdziału i warstwy mapy.
   Warstwę rysuje hak layer(scene) rozdziału; rozdział bez widoku dostaje
   warstwę „w przygotowaniu”.
   ===================================================================== */

const MAP_WIDTH = 520;
const MAP_HEIGHT = 592;

const home = {
  view: null,
  list: null,
  panel: null,
  layers: null,
  caption: null,
  svg: null,
  layerId: null, // rozdział, którego warstwa jest teraz na mapie
  scene: null,   // obiekt sceny tej warstwy (timery, podpis)
};

/* ===== Scena: to, co dostaje hak layer(scene) rozdziału =====
   scene.add(tag, atrybuty, rodzic?)  element SVG w grupie warstwy
   scene.every(akcja, min ms, max ms) powtarzanie w losowych odstępach (mikroruch);
                                      wyłączone przy reduce motion, kasowane przy zmianie warstwy
   scene.pulse(element)               jednorazowa animacja klasy .go (np. .ping, .spark)
   scene.card(element, () => HTML)    karta podglądu po najechaniu / stuknięciu
   scene.caption(HTML)                podpis mapy (źródło danych warstwy)
   Współrzędne: viewBox 520 x 592, P.geoToMap(szerokość, długość) przelicza stopnie. */
function createScene(group) {
  const timers = new Set();

  return {
    group,

    add(tag, attributes, parent) {
      return svgElement(tag, attributes, parent || group);
    },

    every(action, minDelay, maxDelay) {
      if (REDUCED_MOTION) {
        return;
      }
      const schedule = () => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          // poza kadrem (przewinięta mapa) mikroruch nie odpala
          if (P.isOnScreen(home.svg)) {
            action();
          }
          schedule();
        }, minDelay + Math.random() * (maxDelay - minDelay));
        timers.add(timer);
      };
      schedule();
    },

    pulse(element) {
      if (REDUCED_MOTION) {
        return;
      }
      // restart bez wymuszania układu: klasa wraca w następnej klatce
      element.classList.remove("go");
      cancelAnimationFrame(element.pulseFrame);
      element.pulseFrame = requestAnimationFrame(() => {
        element.classList.add("go");
      });
    },

    card(element, html) {
      element.dataset.card = "1";
      element.cardHtml = html;
      P.bindPreview(element, () => {
        if (TOUCH && P.preview.isShownFor(element)) {
          P.preview.hide(0);
        } else {
          P.preview.show(element);
        }
      });
      element.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          P.preview.show(element);
        }
      });
    },

    caption(html) {
      home.caption.innerHTML = html;
      findAll("sup a", home.caption).forEach((link) => P.bindPreview(link));
    },

    stop() {
      timers.forEach(clearTimeout);
      timers.clear();
    },
  };
}

/* ===== Warstwa „w przygotowaniu” ===== */

/* Losowy punkt wewnątrz konturu kraju (do iskier). */
function randomPointInCountry() {
  const country = document.getElementById("mne");
  for (let attempt = 0; attempt < 40; attempt++) {
    const x = 30 + Math.random() * (MAP_WIDTH - 60);
    const y = 30 + Math.random() * (MAP_HEIGHT - 60);
    try {
      if (country.isPointInFill(new DOMPoint(x, y))) {
        return [x, y];
      }
    } catch (error) {
      return [x, y];
    }
  }
  return [260, 320];
}

function drawSoonLayer(scene, chapter) {
  scene.add("rect", {
    class: "grain",
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    fill: "url(#scene-grain)",
    "clip-path": "url(#scene-country)",
  });

  const number = scene.add("text", { class: "ghost", x: 250, y: 360, "text-anchor": "middle" });
  number.textContent = chapter.n;

  // iskry: każda we własnym rytmie i za każdym razem w innym miejscu
  for (let index = 0; index < 7; index++) {
    const spark = scene.add("circle", { class: "spark", r: 2.8 });
    const move = () => {
      const [x, y] = randomPointInCountry();
      spark.setAttribute("cx", x.toFixed(1));
      spark.setAttribute("cy", y.toFixed(1));
    };
    move();
    scene.every(() => {
      move();
      scene.pulse(spark);
    }, 1600 + index * 300, 6200 + index * 500);
  }

  scene.caption("");
}

/* Stuknięcie w kraj na warstwie „w przygotowaniu” zostawia iskrę. */
function sparkAtPointer(event) {
  if (!home.scene || P.isReady(home.layerId)) {
    return;
  }
  const matrix = home.svg.getScreenCTM();
  if (!matrix) {
    return;
  }
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  const country = document.getElementById("mne");
  let inside = true;
  try {
    inside = country.isPointInFill(point);
  } catch (error) {
    /* starsze przeglądarki: bez sprawdzania */
  }
  if (!inside) {
    return;
  }
  const spark = home.scene.add("circle", { class: "spark", cx: point.x.toFixed(1), cy: point.y.toFixed(1), r: 4 });
  home.scene.pulse(spark);
  setTimeout(() => spark.remove(), 2600);
}

/* ===== Zmiana warstwy ===== */

function drawLayer(id) {
  if (id === home.layerId && home.scene) {
    return;
  }
  const chapter = P.findChapter(id);
  if (!chapter) {
    return;
  }

  // stara warstwa gaśnie i znika
  if (home.scene) {
    home.scene.stop();
    const oldGroup = home.scene.group;
    oldGroup.classList.remove("on");
    setTimeout(() => oldGroup.remove(), 500);
  }
  P.preview.hide(0);

  const group = svgElement("g", { class: "layer", "data-for": id }, home.layers);
  const scene = createScene(group);
  home.scene = scene;
  home.layerId = id;

  if (P.isReady(id) && P.hooks[id] && P.hooks[id].layer) {
    P.hooks[id].layer(scene);
  } else {
    drawSoonLayer(scene, chapter);
  }

  afterNextPaint(() => group.classList.add("on"));
}

function stopLayer() {
  if (home.scene) {
    home.scene.stop();
    home.scene.group.remove();
  }
  home.scene = null;
  home.layerId = null;
}

/* ===== Lista i panel ===== */

function buildChapterList() {
  home.list.innerHTML = P.chapters.map((chapter, index) => {
    const soonLabel = P.isReady(chapter.id) ? "" : "<small>w przygotowaniu</small>";
    return (
      '<li style="--i:' + index + '">' +
        '<button class="chl-item" type="button" aria-pressed="false" data-id="' + chapter.id + '">' +
          chapterNumberHtml(chapter) +
          '<span class="chl-name">' + chapter.name + "</span>" +
          soonLabel +
          '<i class="cdot" aria-hidden="true"></i>' +
        "</button>" +
      "</li>"
    );
  }).join("");
}

const GO_ARROW_SVG =
  '<svg viewBox="0 0 46 46" aria-hidden="true">' +
    '<circle class="go-ring" cx="23" cy="23" r="23"/>' +
    '<path class="go-arrow" d="M16 23h14M24.5 17.5L30 23l-5.5 5.5"/>' +
  "</svg>";

function panelHtml(chapter) {
  const line = '<p class="home-line">' + chapter.line + "</p>";
  if (!P.isReady(chapter.id)) {
    return line + '<p class="home-soon"><i aria-hidden="true"></i>W przygotowaniu</p>';
  }
  const result = P.callHook(chapter.id, "result");
  return (
    line +
    (result ? '<div class="home-result">' + result + "</div>" : "") +
    '<a class="home-go" href="#/' + chapter.id + '"><span>Otwórz rozdział</span>' + GO_ARROW_SVG + "</a>"
  );
}

/* Na telefonie lista jest paskiem w poziomie: wybrany rozdział na środek. */
function centerInStrip(button) {
  const strip = home.list;
  if (strip.scrollWidth <= strip.clientWidth) {
    return;
  }
  const item = button.parentElement;
  const left = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2;
  strip.scrollTo({ left, behavior: REDUCED_MOTION ? "auto" : "smooth" });
}

function selectChapter(id, options = {}) {
  const chapter = P.findChapter(id);
  if (!chapter) {
    return;
  }
  const changed = home.panel.dataset.for !== id;
  P.selected = id;

  findAll(".chl-item", home.list).forEach((button) => {
    const isSelected = button.dataset.id === id;
    button.setAttribute("aria-pressed", String(isSelected));
    if (isSelected) {
      centerInStrip(button);
    }
  });

  if (changed) {
    home.panel.dataset.for = id;
    home.panel.innerHTML = panelHtml(chapter);
    findAll(".sigs a", home.panel).forEach((link) => {
      link.addEventListener("click", () => P.preview.hide(0));
    });
  }
  if (options.withLayer !== false) {
    drawLayer(id);
  }
}

function firstReadyChapter() {
  const ready = P.chapters.find((chapter) => P.isReady(chapter.id));
  return (ready || P.chapters[0]).id;
}

function onChapterListClick(event) {
  const button = event.target.closest(".chl-item");
  if (!button) {
    return;
  }
  const id = button.dataset.id;
  // drugie kliknięcie w wybrany, gotowy rozdział = wejście do niego
  if (id === P.selected && P.isReady(id) && home.layerId === id) {
    location.hash = "#/" + id;
    return;
  }
  selectChapter(id);
}

/* Strzałki przesuwają wybór po liście. */
function onChapterListKey(event) {
  const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  if (!(event.key in keys)) {
    return;
  }
  event.preventDefault();
  const ids = P.chapters.map((chapter) => chapter.id);
  const index = ids.indexOf(P.selected);
  const nextId = ids[(index + keys[event.key] + ids.length) % ids.length];
  selectChapter(nextId);
  findOne('.chl-item[data-id="' + nextId + '"]', home.list).focus();
}

/* ===== Paralaksa: sąsiedzi i kraj przesuwają się o różne odległości ===== */

function startParallax() {
  if (TOUCH || REDUCED_MOTION) {
    return;
  }
  const far = findOne(".scene-far", home.view);
  const near = findOne(".scene-near", home.view);
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;

  function step() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    far.style.transform = "translate(" + (currentX * -16).toFixed(2) + "px," + (currentY * -12).toFixed(2) + "px)";
    near.style.transform = "translate(" + (currentX * 7).toFixed(2) + "px," + (currentY * 5).toFixed(2) + "px)";
    const settled = Math.abs(targetX - currentX) + Math.abs(targetY - currentY) < 0.001;
    frame = settled ? 0 : requestAnimationFrame(step);
  }

  home.view.addEventListener("pointermove", (event) => {
    targetX = event.clientX / innerWidth - 0.5;
    targetY = event.clientY / innerHeight - 0.5;
    if (!frame) {
      frame = requestAnimationFrame(step);
    }
  });
}

/* ===== Haki strony głównej ===== */

P.chapter("home", {
  init(view) {
    home.view = view;
    home.list = findOne(".chl", view);
    home.panel = findOne(".home-panel", view);
    home.layers = findOne(".layers", view);
    home.caption = findOne(".scene-caption", view);
    home.svg = findOne(".scene-map", view);

    buildChapterList();
    home.list.addEventListener("click", onChapterListClick);
    home.list.addEventListener("keydown", onChapterListKey);
    home.svg.addEventListener("click", sparkAtPointer);
    home.svg.addEventListener("animationend", (event) => event.target.classList.remove("go"));
    startParallax();
  },

  // lista i panel od razu, warstwa dopiero gdy kontur się rysuje (hak ready)
  show(view) {
    const id = P.selected || firstReadyChapter();
    selectChapter(id, { withLayer: view.classList.contains("ready") });
  },

  ready() {
    drawLayer(P.selected || firstReadyChapter());
  },

  hide() {
    stopLayer();
    P.preview.hide(0);
  },
});
