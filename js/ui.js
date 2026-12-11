// Small helpers shared by the four games.
(function () {
  "use strict";

  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === undefined || value === null) continue;
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key.includes("-") || key === "role") node.setAttribute(key, value);
      else node[key] = value;
    }
    node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
    return node;
  }

  function card(c, { onClick } = {}) {
    const img = el("img", { src: Cards.src(c), alt: "", draggable: false });
    const props = { class: "card", "aria-label": Cards.name(c) };
    if (onClick) return el("button", { ...props, type: "button", onclick: onClick }, img);
    return el("div", { ...props, role: "img" }, img);
  }

  function back({ onClick, label = I18n.t("card.back") } = {}) {
    const img = el("img", { src: Cards.BACK, alt: "", draggable: false });
    const props = { class: "card back", "aria-label": label };
    if (onClick) return el("button", { ...props, type: "button", onclick: onClick }, img);
    return el("div", { ...props, role: "img" }, img);
  }

  const button = (label, onClick, { primary = false, disabled = false } = {}) =>
    el("button", { type: "button", class: "btn" + (primary ? " primary" : ""), onclick: onClick, disabled }, label);

  // A game session. Once ended (the player left the game), pending sleeps never resume.
  function session() {
    let alive = true;
    return {
      end() { alive = false; },
      sleep: (ms) => new Promise((resolve) => setTimeout(() => { if (alive) resolve(); }, ms)),
    };
  }

  const nameOf = (i, single = false) =>
    (i === 0 ? I18n.t("name.you") : single ? I18n.t("name.computer") : I18n.t("name.cpu", { n: i }));

  window.UI = { el, card, back, button, session, nameOf };
  window.Games = {};
})();
