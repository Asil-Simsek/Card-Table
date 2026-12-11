// Menu and navigation. The address hash (#pisti, #poker, ...) selects the game.
(function () {
  "use strict";
  const { el, card } = UI;
  const t = I18n.t;
  const root = document.getElementById("app");
  const ORDER = ["pisti", "poker", "papaz", "blackjack"];
  const SHOWCASE = {
    pisti: [["C", "2"], ["D", "10"], ["S", "J"]],
    poker: [["S", "10"], ["S", "K"], ["S", "A"]],
    papaz: [["D", "Q"], ["S", "K"], ["H", "Q"]],
    blackjack: [["H", "A"], ["C", "K"]],
  };
  let session = null;

  function languageSwitch() {
    return el("div", { class: "lang", role: "group", "aria-label": t("menu.language") },
      Object.entries(I18n.LANGS).map(([code, label]) =>
        el("button", {
          type: "button",
          class: "btn" + (I18n.lang() === code ? " selected" : ""),
          "aria-pressed": String(I18n.lang() === code),
          lang: code,
          onclick: () => { I18n.setLang(code); show(); },
        }, label)));
  }

  function menu() {
    return [
      el("header", null,
        el("h1", null, t("menu.title")),
        el("p", null, t("menu.subtitle")),
        languageSwitch()),
      el("main", { class: "menu" }, ORDER.map((id) =>
        el("a", { class: "tile", href: `#${id}` },
          el("div", { class: "tile-cards" }, SHOWCASE[id].map(([suit, rank]) => card({ suit, rank }))),
          el("h2", null, t(`${id}.title`)),
          el("p", null, t(`${id}.blurb`))))),
    ];
  }

  function show() {
    if (session) session.end();
    session = null;
    document.documentElement.lang = I18n.lang();
    const id = location.hash.slice(1);
    const game = ORDER.includes(id) ? Games[id] : null;
    document.title = game ? `${t(id + ".title")} · ${t("menu.title")}` : t("menu.title");
    if (!game) {
      root.replaceChildren(...menu());
      return;
    }
    const stage = el("main", { class: "stage" });
    root.replaceChildren(
      el("header", { class: "bar" },
        el("a", { class: "btn", href: "#" }, t("nav.menu")),
        el("h1", null, t(id + ".title")),
        el("details", null, el("summary", { class: "btn" }, t("nav.rules")),
          el("ul", null, t(id + ".rules").map((line) => el("li", null, line))))),
      stage);
    session = UI.session();
    game.start(stage, session);
  }

  window.addEventListener("hashchange", show);
  show();
})();
