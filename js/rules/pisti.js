// Pişti rules for two players: 0 = human, 1 = computer.
(function (root) {
  "use strict";
  const Cards = typeof require === "function" ? require("../cards.js") : root.Cards;

  function deal(state) {
    for (let i = 0; i < 4; i++) {
      state.hands[state.starter].push(state.deck.shift());
      state.hands[1 - state.starter].push(state.deck.shift());
    }
  }

  function newHand(starter = 0, random = Math.random) {
    const deck = Cards.shuffle(Cards.makeDeck(), random);
    const table = deck.splice(0, 4);
    // The open card may not be a Jack.
    if (table[3].rank === "J") {
      const jack = table[3];
      table[3] = deck.splice(deck.findIndex((c) => c.rank !== "J"), 1)[0];
      deck.splice(Math.floor(random() * (deck.length + 1)), 0, jack);
    }
    const state = {
      deck, table,
      hidden: 3, // face-down cards at the bottom of the pile
      hands: [[], []],
      captured: [[], []],
      pistiPoints: [0, 0],
      seen: [table[3]], // cards everybody has seen
      lastCapturer: null,
      starter, turn: starter, over: false,
    };
    deal(state);
    return state;
  }

  function play(state, player, index) {
    if (state.over || state.turn !== player || !state.hands[player][index]) {
      throw new Error("Illegal move");
    }
    const [card] = state.hands[player].splice(index, 1);
    const top = state.table[state.table.length - 1];
    const captured = Boolean(top) && (card.rank === top.rank || card.rank === "J");
    state.table.push(card);
    state.seen.push(card);

    const result = { player, card, captured, pisti: 0, cards: [] };
    if (captured) {
      // Pişti: the pile held exactly one card and it was matched by rank.
      if (state.table.length === 2 && card.rank === top.rank) result.pisti = card.rank === "J" ? 20 : 10;
      result.cards = state.table;
      state.captured[player].push(...state.table);
      state.pistiPoints[player] += result.pisti;
      state.lastCapturer = player;
      state.table = [];
      state.hidden = 0;
    }
    state.turn = 1 - player;

    if (!state.hands[0].length && !state.hands[1].length) {
      if (state.deck.length) {
        deal(state);
      } else {
        if (state.lastCapturer !== null) state.captured[state.lastCapturer].push(...state.table);
        state.table = [];
        state.hidden = 0;
        state.over = true;
      }
    }
    return result;
  }

  function cardPoints(card) {
    if (card.rank === "A" || card.rank === "J") return 1;
    if (card.suit === "C" && card.rank === "2") return 2;
    if (card.suit === "D" && card.rank === "10") return 3;
    return 0;
  }

  function score(state) {
    return [0, 1].map((p) => {
      const points = state.captured[p].reduce((sum, c) => sum + cardPoints(c), 0);
      const majority = state.captured[p].length > state.captured[1 - p].length ? 3 : 0;
      const pisti = state.pistiPoints[p];
      return { points, majority, pisti, count: state.captured[p].length, total: points + majority + pisti };
    });
  }

  // Computer move. Uses only its own hand and the cards that were played face up.
  function choose(state, player) {
    const hand = state.hands[player];
    const top = state.table[state.table.length - 1];
    if (top) {
      const match = hand.findIndex((c) => c.rank === top.rank);
      if (match >= 0 && (top.rank !== "J" || state.table.length === 1)) return match;
      const jack = hand.findIndex((c) => c.rank === "J");
      const worth = state.table.reduce((sum, c) => sum + cardPoints(c), 0);
      if (jack >= 0 && (worth > 0 || state.table.length >= 3)) return jack;
    }
    // Discard the card the opponent is least likely to be able to match.
    const risk = (card) => {
      const known = state.seen.concat(hand).filter((c) => c.rank === card.rank).length;
      let value = Math.max(0, 4 - known) * (top ? 1 : 2);
      if (card.rank === "J") value += 20;
      return value + cardPoints(card) * 2;
    };
    let best = 0;
    hand.forEach((card, i) => { if (risk(card) < risk(hand[best])) best = i; });
    return best;
  }

  const api = { newHand, play, score, choose, cardPoints };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PistiRules = api;
})(this);
