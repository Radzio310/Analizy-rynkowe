/* =====================================================================
   Rdzeń panelu
   Pomocnicze, rejestr rozdziałów, router po hashu, dopasowanie tytułów,
   ujawnianie przy scrollu, pasek (aktywna sekcja + postęp), menu rozdziałów,
   karta podglądu. Start: P.boot() po wczytaniu całego dokumentu.
   ===================================================================== */

/* ===== Pomocnicze ===== */

const SVG_NS = "http://www.w3.org/2000/svg";
const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOUCH = matchMedia("(hover: none)").matches;
const ROOT = document.documentElement;
const PHONE_WIDTH = 820;

/* Tworzy element SVG z atrybutami i (opcjonalnie) dokłada go do rodzica. */
function svgElement(tag, attributes, parent) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const name in attributes) {
    element.setAttribute(name, attributes[name]);
  }
  if (parent) {
    parent.appendChild(element);
  }
  return element;
}

function findOne(selector, scope = document) {
  return scope.querySelector(selector);
}

function findAll(selector, scope = document) {
  return [...scope.querySelectorAll(selector)];
}

/* Przewinięcie bez płynnego scrolla z CSS (html { scroll-behavior: smooth }). */
function withInstantScroll(action) {
  ROOT.style.scrollBehavior = "auto";
  action();
  requestAnimationFrame(() => {
    ROOT.style.scrollBehavior = "";
  });
}

/* Wywołuje akcję po najbliższej klatce (żeby przejścia CSS ruszyły od stanu
   początkowego). Zapas z setTimeout: w tle karty i w Chrome headless klatki
   bywają wstrzymane. */
function afterNextPaint(action) {
  let done = false;
  const run = () => {
    if (!done) {
      done = true;
      action();
    }
  };
  requestAnimationFrame(() => requestAnimationFrame(run));
  setTimeout(run, 120);
}

/* Czcionki są w base64, ale ładują się asynchronicznie. Prosimy o nie jawnie,
   bo document.fonts.ready bywa spełnione, zanim przeglądarka zacznie ładowanie. */
let fontsPromise = null;
function fontsLoaded() {
  if (!fontsPromise) {
    fontsPromise = document.fonts
      ? Promise.all([
          document.fonts.load("400 1em Fontastique"),
          document.fonts.load("400 1em Geist"),
          document.fonts.load("500 1em Geist"),
        ]).catch(() => null)
      : Promise.resolve();
  }
  return fontsPromise;
}

/* ===== Rejestr rozdziałów ===== */

const P = {
  chapters: [],   // wpisy z registry.js
  hooks: {},      // haki dokładane przez pliki rozdziałów
  views: {},      // id -> element .view
  current: null,  // id pokazanego widoku
  selected: null, // rozdział wybrany na mapie strony głównej
};

/* Haki rozdziału:
   init(view)   raz, przy pierwszym pokazaniu (wykresy, liczniki)
   show(view)   przy każdym wejściu
   ready(view)  po załadowaniu czcionek, gdy widok dostał klasę .ready
   hide(view)   przy wyjściu
   resize(view) po zmianie rozmiaru okna
   result()     HTML wyniku na stronie głównej
   layer(scene) rysuje warstwę mapy strony głównej (patrz home.js) */
P.chapter = function (id, hooks) {
  P.hooks[id] = Object.assign(P.hooks[id] || {}, hooks);
};

P.callHook = function (id, name, ...args) {
  const hooks = P.hooks[id];
  if (hooks && hooks[name]) {
    return hooks[name](...args);
  }
  return undefined;
};

P.findChapter = function (id) {
  return P.chapters.find((chapter) => chapter.id === id);
};

/* Rozdział jest gotowy, gdy ma plik widoku (views/id.html). */
P.isReady = function (id) {
  return id !== "home" && Boolean(P.views[id]);
};

/* Rzut mapy z hero (viewBox 520 x 592): stopnie geograficzne -> współrzędne SVG.
   Sprawdzony na Podgoricy, Bijelo Polju, Ulcinju i Tuzi (błąd < 0,5 jednostki). */
P.geoToMap = function (latitude, longitude) {
  return [
    227.6 + (longitude - 19.263) * 236.9,
    379.2 - (latitude - 42.441) * 321.7,
  ];
};

/* ===== Tytuły w jednej linii ===== */

/* Zmniejsza font tytułu, aż zmieści się w szerokości rodzica. Działa tylko
   w widocznym widoku: w ukrytym szerokość wynosi 0. */
function fitTitle(title) {
  title.style.fontSize = "";
  const maxSize = parseFloat(getComputedStyle(title).fontSize);
  const parentStyle = getComputedStyle(title.parentElement);
  const available = title.parentElement.clientWidth
    - parseFloat(parentStyle.paddingLeft)
    - parseFloat(parentStyle.paddingRight);
  if (available <= 0) {
    return maxSize;
  }
  let size = maxSize;
  for (let attempt = 0; attempt < 4; attempt++) {
    title.style.fontSize = size + "px";
    const width = title.getBoundingClientRect().width;
    if (width <= available) {
      break;
    }
    size = Math.floor((size * available / width) * 100) / 100 - 0.2;
  }
  return size;
}

/* Dopasowuje tytuły spoza sekcji (hero, wniosek-cytat). Tytuły sekcji (h2) mają
   jeden rozmiar z CSS (--sec-title-size) i tu ich nie ruszamy. */
P.fitTitles = function (view) {
  if (!view || view.hidden) {
    return;
  }
  findAll(".fit", view)
    .filter((title) => !title.closest(".sec, .at-band-head"))
    .forEach(fitTitle);
};

/* ===== Router ===== */

/* Adresy:
   #/                     strona główna
   #/pestel               rozdział
   #/pestel/z12           rozdział i kotwica w nim
   #e, #z12               stare kotwice z jednej strony: szukamy widoku z tym id */
P.parseHash = function (hash) {
  let path = (hash || "").replace(/^#/, "");
  try {
    path = decodeURIComponent(path);
  } catch (error) {
    /* zostaje surowy */
  }
  if (!path || path === "/") {
    return { view: "home", anchor: null };
  }
  if (path[0] === "/") {
    const [view, anchor] = path.slice(1).split("/");
    return { view: view || "home", anchor: anchor || null };
  }
  const target = document.getElementById(path);
  const targetView = target && target.closest(".view");
  if (targetView) {
    return { view: targetView.dataset.view, anchor: path };
  }
  return { view: P.current || "home", anchor: target ? path : null };
};

P.route = function () {
  let route = P.parseHash(location.hash);

  // Rozdział bez widoku („w przygotowaniu”): strona główna z jego warstwą.
  if (route.view !== "home" && !P.views[route.view]) {
    if (P.findChapter(route.view)) {
      P.selected = route.view;
    }
    history.replaceState(null, "", "#/");
    route = { view: "home", anchor: null };
  }

  closeChapterMenu();

  if (route.view === P.current) {
    if (route.anchor) {
      P.jumpTo("#" + route.anchor);
    } else if (route.view === "home") {
      P.callHook("home", "show", P.views.home);
    } else {
      scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
    }
    return;
  }

  P.switchView(route.view, () => {
    if (route.anchor) {
      P.jumpTo("#" + route.anchor, true);
    }
  });
};

/* Zmiana widoku: stary znika (opacity + transform), nowy wjeżdża od góry strony. */
const LEAVE_DURATION = 280;
let leaveTimer = 0;

P.switchView = function (id, afterShow) {
  const oldView = P.current && P.views[P.current];
  const newView = P.views[id];
  clearTimeout(leaveTimer);

  function showNewView() {
    if (oldView && oldView !== newView) {
      oldView.hidden = true;
      oldView.classList.remove("leave", "ready", "enter");
      P.callHook(oldView.dataset.view, "hide", oldView);
    }

    P.current = id;
    ROOT.dataset.view = id;
    if (id !== "home") {
      P.selected = id; // po powrocie na mapę widać warstwę ostatniego rozdziału
    }
    newView.hidden = false;
    withInstantScroll(() => scrollTo(0, 0));

    if (!newView.dataset.initialized) {
      newView.dataset.initialized = "1";
      P.callHook(id, "init", newView);
    }
    P.fitTitles(newView);
    P.callHook(id, "show", newView);
    showBarNavFor(id);
    syncChapterMenu();
    updateBar();
    updateDocumentTitle(id);

    if (!REDUCED_MOTION) {
      newView.classList.remove("enter");
      void newView.offsetWidth; // restart animacji wejścia
      newView.classList.add("enter");
    }

    // Klasa .ready odpala animacje hero (tytuł, mapa, ikony). Po czcionkach,
    // bo dopiero wtedy szerokości tytułów są prawdziwe.
    fontsLoaded().then(() => {
      if (P.current !== id) {
        return;
      }
      P.fitTitles(newView);
      afterNextPaint(() => {
        newView.classList.add("ready");
        P.callHook(id, "ready", newView);
        if (afterShow) {
          afterShow();
        }
      });
    });
  }

  if (oldView && oldView !== newView && !REDUCED_MOTION) {
    oldView.classList.add("leave");
    leaveTimer = setTimeout(showNewView, LEAVE_DURATION);
  } else {
    showNewView();
  }
};

function updateDocumentTitle(id) {
  const chapter = P.findChapter(id);
  document.title = chapter
    ? chapter.title + " · Sinsay w Czarnogórze"
    : "Sinsay w Czarnogórze";
}

/* Kotwica wewnątrz rozdziału: przewija i zapisuje adres przez replaceState,
   więc nie dokłada wpisów do historii (wstecz wraca do poprzedniego widoku). */
P.jumpTo = function (href, instant) {
  const id = href.replace(/^#/, "");
  if (!id) {
    return;
  }
  const view = P.views[P.current];
  let target = view && view.querySelector('[id="' + id.replace(/"/g, "") + '"]');
  if (!target) {
    target = document.getElementById(id);
  }
  if (!target) {
    return;
  }

  const targetView = target.closest(".view");
  if (targetView && targetView.dataset.view !== P.current) {
    location.hash = "#/" + targetView.dataset.view + "/" + id;
    return;
  }

  const isSource = Boolean(target.closest(".sources"));
  const block = isSource ? "center" : "start";
  if (REDUCED_MOTION || instant) {
    withInstantScroll(() => target.scrollIntoView({ block }));
  } else {
    target.scrollIntoView({ behavior: "smooth", block });
  }

  if (P.current && P.current !== "home") {
    history.replaceState(null, "", "#/" + P.current + "/" + id);
  }
  if (target.tabIndex === -1) {
    target.focus({ preventScroll: true });
  }
  if (isSource) {
    target.classList.add("flash");
    setTimeout(() => target.classList.remove("flash"), 900);
  }
};

/* ===== Pasek: nawigacja rozdziału, aktywna sekcja, postęp ===== */

const bar = findOne(".bar");
const progressLine = findOne(".progress");
const barNavs = findOne(".bar-subs");

function showBarNavFor(id) {
  findAll(".bar-sub", barNavs).forEach((nav) => {
    nav.hidden = nav.dataset.for !== id;
  });
}

/* Liczone tylko dla pokazanego widoku: ukryte mają display: none. */
function updateBar() {
  barUpdateQueued = false;
  const scrolled = ROOT.scrollTop;
  const scrollable = ROOT.scrollHeight - ROOT.clientHeight;
  const progress = scrollable > 0 ? Math.min(1, scrolled / scrollable) : 0;
  progressLine.style.transform = "scaleX(" + progress + ")";
  bar.classList.toggle("sc", scrolled > 8);

  const view = P.views[P.current];
  if (!view || P.current === "home") {
    return;
  }
  if (!view.sections) {
    view.sections = findAll(".sec", view);
  }

  let active = null;
  view.sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= innerHeight * 0.4) {
      active = section;
    }
  });
  view.sections.forEach((section) => {
    section.classList.toggle("on", section === active);
  });

  const nav = findOne('.bar-sub[data-for="' + P.current + '"]', barNavs);
  if (!nav) {
    return;
  }
  findAll("a", nav).forEach((link) => {
    if (active && link.getAttribute("href") === "#" + active.id) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

let barUpdateQueued = false;
addEventListener("scroll", () => {
  if (!barUpdateQueued) {
    barUpdateQueued = true;
    requestAnimationFrame(updateBar);
  }
}, { passive: true });

/* ===== Menu rozdziałów w pasku ===== */

const chapterButton = findOne(".chb");
const chapterMenu = findOne(".chm");
const chapterMenuBackdrop = findOne(".chm-bg");

function chapterNumberHtml(chapter) {
  const soon = P.isReady(chapter.id) ? "" : " soon";
  return '<span class="chn' + soon + '">' + chapter.n + "</span>";
}

function buildChapterMenu() {
  const items = P.chapters.map((chapter) => {
    const description = P.isReady(chapter.id) ? chapter.line : "W przygotowaniu";
    return (
      "<li>" +
        '<a class="chi" href="#/' + chapter.id + '" data-id="' + chapter.id + '">' +
          chapterNumberHtml(chapter) +
          '<span class="chx"><b>' + chapter.name + "</b><small>" + description + "</small></span>" +
          '<i class="cdot" aria-hidden="true"></i>' +
        "</a>" +
      "</li>"
    );
  });
  findOne("ol", chapterMenu).innerHTML = items.join("");
}

function syncChapterMenu() {
  const chapter = P.findChapter(P.current);
  if (chapter) {
    findOne(".chn", chapterButton).textContent = chapter.n;
    findOne(".chname", chapterButton).textContent = chapter.name;
    chapterButton.setAttribute("aria-label", "Rozdział " + chapter.n + " " + chapter.name + ", zmień rozdział");
  }
  findAll(".chi", chapterMenu).forEach((link) => {
    if (link.dataset.id === P.current) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function isChapterMenuOpen() {
  return chapterMenu.classList.contains("open");
}

function openChapterMenu() {
  if (innerWidth > PHONE_WIDTH) {
    const buttonBox = chapterButton.getBoundingClientRect();
    chapterMenu.style.left = Math.max(12, buttonBox.left - 14) + "px";
  } else {
    chapterMenu.style.left = "";
  }
  chapterMenu.classList.add("open");
  chapterMenuBackdrop.classList.add("open");
  chapterButton.setAttribute("aria-expanded", "true");
  const focusTarget = findOne(".chi[aria-current]", chapterMenu) || findOne(".chi", chapterMenu);
  if (focusTarget) {
    focusTarget.focus({ preventScroll: true });
  }
}

function closeChapterMenu() {
  if (!isChapterMenuOpen()) {
    return;
  }
  chapterMenu.classList.remove("open");
  chapterMenuBackdrop.classList.remove("open");
  chapterButton.setAttribute("aria-expanded", "false");
}

chapterButton.addEventListener("click", () => {
  if (isChapterMenuOpen()) {
    closeChapterMenu();
  } else {
    openChapterMenu();
  }
});
chapterMenuBackdrop.addEventListener("click", closeChapterMenu);

/* ===== Pozostałe rozdziały na końcu rozdziału (.chnext) ===== */

function nextChapterRowHtml(chapter) {
  const ready = P.isReady(chapter.id);
  const soonNote = ready ? "" : ' <em class="soon-t">W przygotowaniu.</em>';
  return (
    '<a class="row rv" href="#/' + chapter.id + '">' +
      '<span class="l' + (ready ? "" : " soon") + '">' + chapter.n + "</span>" +
      '<span class="n">' + chapter.name + "</span>" +
      "<p>" + chapter.line + soonNote + "</p>" +
      '<span class="m" aria-hidden="true">→</span>' +
    "</a>"
  );
}

function renderNextChapters() {
  findAll(".chnext").forEach((container) => {
    const ownId = container.closest(".view").dataset.view;
    const rows = P.chapters
      .filter((chapter) => chapter.id !== ownId)
      .map(nextChapterRowHtml);
    rows.push(
      '<a class="row rv" href="#/">' +
        '<span class="l home-l" aria-hidden="true">·</span>' +
        '<span class="n">Mapa</span>' +
        "<p>Wszystkie rozdziały na mapie Czarnogóry.</p>" +
        '<span class="m" aria-hidden="true">↑</span>' +
      "</a>"
    );
    container.innerHTML = rows.join("");
  });
}

/* ===== Widoczność: czy element jest teraz w kadrze =====
   Jeden wspólny IntersectionObserver zamiast odczytów układu. Ukryty widok
   (display: none) też daje „poza kadrem”, więc osobno nie trzeba go sprawdzać.
   P.watchVisible(element, onChange?)  zaczyna śledzenie; onChange(visible) przy każdej
                                       zmianie, także pierwszej (po klatce od startu)
   P.isOnScreen(element)               true/false z ostatniej obserwacji; element
                                       dotąd nieśledzony zaczyna być śledzony,
                                       a do pierwszej obserwacji jest „poza kadrem”
   Mikroruch (iskry, pingi, struny) odpalaj tylko, gdy P.isOnScreen(...) === true. */

const visibilityState = new Map();   // element -> { visible, listeners }
let visibilityObserver = null;

function onVisibilityChange(entries) {
  entries.forEach((entry) => {
    const state = visibilityState.get(entry.target);
    if (!state) {
      return;
    }
    const wasVisible = state.visible;
    state.visible = entry.isIntersecting;
    if (state.visible !== wasVisible || !state.reported) {
      state.reported = true;
      state.listeners.forEach((listener) => listener(state.visible));
    }
  });
}

P.watchVisible = function (element, onChange) {
  if (!("IntersectionObserver" in window)) {
    visibilityState.set(element, { visible: true, listeners: [], reported: true });
    if (onChange) {
      onChange(true);
    }
    return;
  }
  let state = visibilityState.get(element);
  if (!state) {
    state = { visible: false, listeners: [], reported: false };
    visibilityState.set(element, state);
    if (!visibilityObserver) {
      visibilityObserver = new IntersectionObserver(onVisibilityChange);
    }
    visibilityObserver.observe(element);
  }
  if (onChange) {
    state.listeners.push(onChange);
  }
};

P.isOnScreen = function (element) {
  if (!visibilityState.has(element)) {
    P.watchVisible(element);
  }
  return visibilityState.get(element).visible;
};

/* Nieskończone animacje hero (orbita, puls) stoją, gdy hero jest poza kadrem. */
function pauseHeroesOffScreen() {
  findAll(".hero").forEach((hero) => {
    P.watchVisible(hero, (visible) => {
      hero.classList.toggle("off-screen", !visible);
    });
  });
}

/* ===== Ujawnianie przy scrollu (.rv -> .in) ===== */

let revealObserver = null;

P.reveal = function (scope) {
  const elements = findAll(".rv", scope).filter((element) => !element.dataset.reveal);

  elements.forEach((element) => {
    element.dataset.reveal = "1";
    const parent = element.parentElement;
    const staggered = parent.classList.contains("facts")
      || parent.classList.contains("places")
      || parent.tagName === "NAV";
    if (staggered) {
      const siblings = [...parent.children].filter((child) => child.classList.contains("rv"));
      element.style.transitionDelay = Math.min(siblings.indexOf(element), 6) * 70 + "ms";
    }
  });

  if (REDUCED_MOTION || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("in"));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  }
  elements.forEach((element) => revealObserver.observe(element));
};

/* ===== Karta podglądu: przypisy, litery paska, elementy z własną treścią ===== */

const previewCard = findOne("#pv");
let previewOwner = null;
let previewHideTimer = 0;

function hostName(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch (error) {
    return "";
  }
}

function fillPreview(owner) {
  if (owner.cardHtml) {
    previewCard.innerHTML = owner.cardHtml();
    return;
  }
  const href = owner.getAttribute("href");

  if (owner.dataset.pv) {
    const [title, text] = owner.dataset.pv.split("|");
    previewCard.innerHTML =
      '<div class="o">Sekcja</div>' +
      '<div class="t">' + title + "</div>" +
      '<div class="d txt">' + text + "</div>";
    return;
  }

  const id = href.slice(1);
  const view = P.views[P.current];
  const source = (view && view.querySelector('[id="' + id + '"]')) || document.getElementById(id);
  if (!source) {
    return;
  }
  const publisher = source.querySelector("b").textContent;
  const link = source.querySelector("a");
  previewCard.innerHTML =
    '<div class="o">Źródło ' + id.replace(/^\D+/, "") + " · " + publisher + "</div>" +
    '<div class="t">' + link.textContent + "</div>" +
    '<div class="d">' + hostName(link.href) + "</div>" +
    '<div class="x">' +
      '<a href="' + link.href + '" target="_blank" rel="noopener">Otwórz stronę ↗</a>' +
      '<a href="' + href + '" data-go>Przejdź do listy</a>' +
    "</div>";
}

/* Na telefonie karta jest arkuszem u dołu (CSS), więc nie liczymy pozycji. */
function placePreview(owner) {
  if (innerWidth <= PHONE_WIDTH) {
    previewCard.style.left = "";
    previewCard.style.top = "";
    return;
  }
  const box = owner.getBoundingClientRect();
  const width = previewCard.offsetWidth;
  const height = previewCard.offsetHeight;
  const left = Math.min(Math.max(12, box.left + box.width / 2 - width / 2), innerWidth - width - 12);
  let top = box.bottom + 10;
  if (top + height > innerHeight - 12) {
    top = box.top - height - 10;
  }
  previewCard.style.left = left + "px";
  previewCard.style.top = top + "px";
}

function showPreview(owner) {
  clearTimeout(previewHideTimer);
  if (previewOwner && previewOwner !== owner) {
    previewOwner.classList.remove("on");
  }
  previewOwner = owner;
  owner.classList.add("on");
  fillPreview(owner);
  previewCard.classList.add("show");
  placePreview(owner);
}

function hidePreview(delay = 120) {
  clearTimeout(previewHideTimer);
  previewHideTimer = setTimeout(() => {
    previewCard.classList.remove("show");
    if (previewOwner) {
      previewOwner.classList.remove("on");
    }
    previewOwner = null;
  }, delay);
}

P.preview = {
  show: showPreview,
  hide: hidePreview,
  isShownFor: (owner) => previewOwner === owner,
};

/* Najechanie pokazuje kartę, kliknięcie przewija. Na dotyku pierwsze dotknięcie
   przypisu otwiera kartę, drugie przewija. onClick zastępuje przewijanie. */
P.bindPreview = function (owner, onClick) {
  if (owner.dataset.previewBound) {
    return;
  }
  owner.dataset.previewBound = "1";
  if (!TOUCH) {
    owner.addEventListener("mouseenter", () => showPreview(owner));
    owner.addEventListener("mouseleave", () => hidePreview());
    owner.addEventListener("focus", () => showPreview(owner));
    owner.addEventListener("blur", () => hidePreview(200));
  }
  owner.addEventListener("click", (event) => {
    event.preventDefault();
    if (onClick) {
      onClick(event);
      return;
    }
    if (TOUCH && owner.closest("sup") && previewOwner !== owner) {
      showPreview(owner);
      return;
    }
    hidePreview(0);
    P.jumpTo(owner.getAttribute("href"));
  });
};

previewCard.addEventListener("mouseenter", () => clearTimeout(previewHideTimer));
previewCard.addEventListener("mouseleave", () => hidePreview());
previewCard.addEventListener("click", (event) => {
  const goToList = event.target.closest("[data-go]");
  if (goToList) {
    event.preventDefault();
    hidePreview(0);
    P.jumpTo(goToList.getAttribute("href"));
  } else if (event.target.closest('a[href^="#/"]')) {
    hidePreview(0);
  }
});
addEventListener("scroll", () => {
  if (previewOwner && !TOUCH) {
    placePreview(previewOwner);
  }
}, { passive: true });

/* ===== Kliknięcia i klawisze w całym dokumencie ===== */

document.addEventListener("click", (event) => {
  // zamykanie karty i menu kliknięciem obok
  if (!event.target.closest(".pv, sup a, [data-card]")) {
    hidePreview(0);
  }
  if (isChapterMenuOpen() && !event.target.closest(".chm, .chb")) {
    closeChapterMenu();
  }

  // kotwice: #/... zmienia widok (zwykły hashchange), #id przewija w rozdziale
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  const link = event.target.closest('a[href^="#"]');
  if (!link) {
    return;
  }
  const href = link.getAttribute("href");
  closeChapterMenu();
  if (href.startsWith("#/")) {
    if (href === location.hash) {
      event.preventDefault();
      P.route(); // ten sam adres: hashchange nie przyjdzie, a chcemy wrócić na górę
    }
    return;
  }
  if (href.length > 1) {
    event.preventDefault();
    P.jumpTo(href);
  }
});

addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hidePreview(0);
    closeChapterMenu();
  }
});

/* ===== Start ===== */

/* Rejestruje widoki. Nawigację rozdziału trzymamy w widoku jako <template class="bar-nav">,
   a przy starcie przenosimy ją do paska. */
function moveBarNavs() {
  findAll(".view").forEach((view) => {
    P.views[view.dataset.view] = view;
    view.addEventListener("animationend", (event) => {
      if (event.target === view) {
        view.classList.remove("enter");
      }
    });
    const template = findOne("template.bar-nav", view);
    if (!template) {
      return;
    }
    const nav = document.createElement("div");
    nav.className = "bar-sub";
    nav.dataset.for = view.dataset.view;
    nav.hidden = true;
    nav.append(template.content);
    barNavs.append(nav);
    template.remove();
  });
}

/* Na telefonie tabela .stk zamienia się w wiersze; podpis kolumny bierzemy z nagłówka. */
function labelStackedTables() {
  findAll("table.stk").forEach((table) => {
    const headers = findAll("thead th", table).map((header) => header.textContent);
    findAll("tbody tr", table).forEach((row) => {
      [...row.children].forEach((cell, index) => {
        if (cell.tagName === "TD" && headers[index]) {
          cell.dataset.l = headers[index];
        }
      });
    });
  });
}

let resizeTimer = 0;
function onResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const view = P.views[P.current];
    P.fitTitles(view);
    P.callHook(P.current, "resize", view);
    updateBar();
  }, 80);
}

P.boot = function () {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  moveBarNavs();
  P.chapters.forEach((chapter) => {
    chapter.title = chapter.title || chapter.name;
  });
  buildChapterMenu();
  renderNextChapters();
  labelStackedTables();
  P.reveal(document);
  pauseHeroesOffScreen();
  findAll("sup a, .bar-sub .letters a").forEach((link) => P.bindPreview(link));
  addEventListener("hashchange", P.route);
  addEventListener("resize", onResize);
  P.route();
};
