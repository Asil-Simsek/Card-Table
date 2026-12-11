(function (root) {
  "use strict";
  const I18n = typeof require === "function" ? require("./i18n.js") : root.I18n;

  const SUITS = ["C", "D", "H", "S"];
  const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  // Folder and file prefix of each suit, matching the SVG assets as they are named on disk.
  const FILES = {
    C: ["Clubs", "Clubs"],
    D: ["Diomands", "Diaomand"],
    H: ["Hearths", "Hearth"],
    S: ["Spades", "Spades"],
  };
  const BACK = "backDeck/Group%2041.svg";

  function makeDeck() {
    return SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank })));
  }

  function shuffle(cards, random = Math.random) {
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }

  function src(card) {
    const [folder, prefix] = FILES[card.suit];
    return `${folder}/${prefix}${card.rank}.svg`;
  }

  const rankName = (rank) => (["A", "J", "Q", "K"].includes(rank) ? I18n.t("rank." + rank) : rank);
  const name = (card) => I18n.t("card.name", { suit: I18n.t("suit." + card.suit), rank: rankName(card.rank) });

  const api = { SUITS, RANKS, BACK, makeDeck, shuffle, src, name, rankName };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Cards = api;
})(this);
