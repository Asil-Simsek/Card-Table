// Papaz Kaçtı: three Kings are removed; whoever ends up with the last one loses. Player 0 is the human.
(function (root) {
  "use strict";
  const Cards = typeof require === "function" ? require("../cards.js") : root.Cards;

  // Removes pairs of equal rank and returns the ranks that were discarded.
  function removePairs(hand) {
    const ranks = [];
    for (let i = 0; i < hand.length; i++) {
      const j = hand.findIndex((c, k) => k > i && c.rank === hand[i].rank);
      if (j > 0) {
        ranks.push(hand[i].rank);
        hand.splice(j, 1);
        hand.splice(i, 1);
        i--;
      }
    }
    return ranks;
  }

  // Next player after `player` who still holds cards.
  function targetOf(state, player) {
    const n = state.hands.length;
    for (let step = 1; step < n; step++) {
      const i = (player + step) % n;
      if (state.hands[i].length) return i;
    }
    return null;
  }

  function checkOver(state) {
    const active = state.hands.map((h, i) => (h.length ? i : -1)).filter((i) => i >= 0);
    if (active.length === 1) {
      state.over = true;
      state.loser = active[0];
    }
  }

  function newGame(players = 4, random = Math.random) {
    const papaz = Cards.SUITS[Math.floor(random() * 4)];
    const deck = Cards.shuffle(Cards.makeDeck().filter((c) => c.rank !== "K" || c.suit === papaz), random);
    const hands = Array.from({ length: players }, () => []);
    deck.forEach((card, i) => hands[i % players].push(card));
    const state = { random, hands, turn: 0, over: false, loser: null, pairs: 0 };
    for (const hand of hands) state.pairs += removePairs(hand).length;
    if (!hands[0].length) state.turn = targetOf(state, 0);
    checkOver(state);
    return state;
  }

  // The player whose turn it is takes card `index` from the next player's hand.
  function draw(state, index) {
    const by = state.turn;
    const from = targetOf(state, by);
    if (state.over || from === null || !state.hands[from][index]) throw new Error("Illegal draw");
    const [card] = state.hands[from].splice(index, 1);
    state.hands[by].push(card);
    const paired = removePairs(state.hands[by]).length > 0;
    if (paired) state.pairs++;
    if (by !== 0) Cards.shuffle(state.hands[by], state.random);
    checkOver(state);
    if (!state.over) state.turn = state.hands[from].length ? from : targetOf(state, from);
    return { by, from, card, paired };
  }

  const api = { newGame, draw, targetOf, removePairs };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PapazRules = api;
})(this);
