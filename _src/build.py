"""Składa sinsay-czarnogora.html z _src/.

Uruchom z folderu projektu:  python _src/build.py

Niczego nie ściska: pliki trafiają do wyniku tak, jak są napisane.

Kolejność w wyniku:
  <style>   css/core.css, css/home.css, potem pozostałe css/*.css alfabetycznie
  <main>    views/home.html, potem pozostałe views/*.html alfabetycznie; każdy widok
            dostaje opakowanie <div class="view view-NAZWA" data-view="NAZWA" hidden>
  <script>  js/core.js, js/registry.js, js/home.js, potem pozostałe js/*.js
            alfabetycznie (bez *.dane.js); na końcu start P.boot()
  na końcu  „ciężkie zasoby”: dane wykresów (js/*.dane.js), sprite z konturem mapy
            (parts/mapa.svg) i czcionki w base64 z ../fonts/
"""
import base64
import pathlib
import sys

SRC = pathlib.Path(__file__).resolve().parent
ROOT = SRC.parent
OUT = ROOT / "sinsay-czarnogora.html"

# (rodzina, plik w ../fonts/, waga)
FONTS = [
    ("Fontastique", "Fontastique-PL.ttf", 400),
    ("Geist", "Geist-Light.ttf", 300),
    ("Geist", "Geist-Regular.ttf", 400),
    ("Geist", "Geist-Medium.ttf", 500),
    ("Geist", "Geist-Bold.ttf", 700),
]

FIRST = {
    "css": ["core.css", "home.css"],
    "js": ["core.js", "registry.js", "home.js"],
    "views": ["home.html"],
}


def read(path):
    return path.read_text(encoding="utf-8").strip("\n")


def ordered(folder, suffix, skip=""):
    names = sorted(p.name for p in (SRC / folder).glob("*" + suffix))
    if skip:
        names = [n for n in names if not n.endswith(skip)]
    head = [n for n in FIRST[folder] if n in names]
    return head + [n for n in names if n not in head]


def css_block():
    parts = []
    for name in ordered("css", ".css"):
        parts.append("/* ----------------------------------------------------------------\n"
                     "   Plik: _src/css/%s\n"
                     "   ---------------------------------------------------------------- */\n\n%s"
                     % (name, read(SRC / "css" / name)))
    return "\n\n".join(parts)


def js_block():
    parts = []
    for name in ordered("js", ".js", skip=".dane.js"):
        parts.append("/* ----------------------------------------------------------------\n"
                     "   Plik: _src/js/%s\n"
                     "   ---------------------------------------------------------------- */\n\n%s"
                     % (name, read(SRC / "js" / name)))
    parts.append("/* Start po wczytaniu całego dokumentu (dane i kontur mapy są na jego końcu). */\n"
                 'document.addEventListener("DOMContentLoaded", P.boot);')
    return "\n\n".join(parts)


def views_block():
    parts = []
    for name in ordered("views", ".html"):
        view = name[:-5]
        parts.append('<div class="view view-%s" data-view="%s" hidden>\n\n%s\n\n</div>'
                     % (view, view, read(SRC / "views" / name)))
    return "\n\n".join(parts)


def fonts_block():
    rules = []
    for family, filename, weight in FONTS:
        data = base64.b64encode((ROOT / "fonts" / filename).read_bytes()).decode("ascii")
        rules.append("/* %s %d (%s) */\n"
                     "@font-face {\n"
                     "  font-family: %s;\n"
                     "  font-weight: %d;\n"
                     "  font-display: swap;\n"
                     '  src: url(data:font/ttf;base64,%s) format("truetype");\n'
                     "}" % (family, weight, filename, family, weight, data))
    return "\n\n".join(rules)


def heavy_block():
    data_scripts = []
    for name in sorted(p.name for p in (SRC / "js").glob("*.dane.js")):
        data_scripts.append("<!-- Dane: _src/js/%s -->\n<script>\n%s\n</script>" % (name, read(SRC / "js" / name)))
    sprite = "<!-- Kontur Czarnogóry i sąsiadów: _src/parts/mapa.svg (używany przez <use href=\"#mne\">) -->\n" + read(SRC / "parts" / "mapa.svg")
    fonts = "<!-- Czcionki: ../fonts/ zakodowane w base64 -->\n<style>\n%s\n</style>" % fonts_block()
    return "\n\n".join(data_scripts + [sprite, fonts])


def main():
    shell = read(SRC / "shell.html") + "\n"
    js = js_block()
    if "</script" in js:
        sys.exit("JS zawiera '</script' - rozbij ten ciąg znaków.")
    parts = {
        "/*@css*/": css_block(),
        "<!--@views-->": views_block(),
        "/*@js*/": js,
        "<!--@heavy-->": heavy_block(),
    }
    for marker, content in parts.items():
        if shell.count(marker) != 1:
            sys.exit("Brak lub zdublowany znacznik %s w shell.html" % marker)
        shell = shell.replace(marker, content)
    OUT.write_text(shell, encoding="utf-8", newline="\n")
    lines = shell.count("\n")
    print("%s: %d B, %d linii, %d widoki" % (OUT.name, OUT.stat().st_size, lines, len(ordered("views", ".html"))))


if __name__ == "__main__":
    main()
