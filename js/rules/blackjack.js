// Blackjack: dealer stands on all 17, blackjack pays 3:2, double on two cards, one split.
(function (root) {
  "use strict";
  const Cards = typeof require === "function" ? require("../cards.js") : root.Cards;
  const DECKS = 4;

  function newShoe(random) {
    const shoe = [];
    for (let i = 0; i < DECKS; i++) shoe.push(...Cards.makeDeck());
    return Cards.shuffle(shoe, random);
  }

  const cardValue = (card) => (card.rank === "A" ? 11 : ["J", "Q", "K"].includes(card.rank) ? 10 : Number(card.rank));

  function value(cards) {
    let total = cards.reduce((sum, c) => sum + cardValue(c), 0);
    let aces = cards.filter((c) => c.rank === "A").length;
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return { total, soft: aces > 0 };
  }

  const isBlackjack = (cards) => cards.length === 2 && value(cards).total === 21;

  // Amount returned to the player, stake included.
  function payout(hand, dealer) {
    const player = value(hand.cards).total;
    const natural = !hand.fromSplit && isBlackjack(hand.cards);
    if (player > 21) return 0;
    if (isBlackjack(dealer)) return natural ? hand.bet : 0;
    if (natural) return hand.bet * 2.5;
    const house = value(dealer).total;
    if (house > 21 || player > house) return hand.bet * 2;
    return player === house ? hand.bet : 0;
  }

  function newState(random = Math.random, chips = 1000) {
    return { random, chips, shoe: newShoe(random), hands: [], dealer: [], active: 0, phase: "bet" };
  }

  const draw = (state) => state.shoe.pop();

  function finish(state) {
    const live = state.hands.some((h) => value(h.cards).total <= 21);
    const natural = state.hands.length === 1 && isBlackjack(state.hands[0].cards);
    if (live && !natural) {
      while (value(state.dealer).total < 17) state.dealer.push(draw(state));
    }
    for (const hand of state.hands) {
      hand.payout = payout(hand, state.dealer);
      state.chips += hand.payout;
    }
    state.phase = "result";
  }

  function advance(state) {
    state.active++;
    while (state.active < state.hands.length && value(state.hands[state.active].cards).total >= 21) state.active++;
    if (state.active >= state.hands.length) finish(state);
  }

  function startRound(state, bet) {
    if (state.phase === "play" || bet <= 0 || bet > state.chips) throw new Error("Illegal bet");
    if (state.shoe.length < 52) state.shoe = newShoe(state.random);
    state.chips -= bet;
    state.hands = [{ cards: [draw(state), draw(state)], bet, fromSplit: false }];
    state.dealer = [draw(state), draw(state)];
    state.active = 0;
    state.phase = "play";
    // The dealer peeks: a dealer blackjack ends the round before any decision.
    if (isBlackjack(state.dealer) || isBlackjack(state.hands[0].cards)) finish(state);
  }

  const current = (state) => state.hands[state.active];

  function actions(state) {
    if (state.phase !== "play") return { hit: false, stand: false, double: false, split: false };
    const hand = current(state);
    const pair = hand.cards.length === 2 && state.chips >= hand.bet;
    return {
      hit: true,
      stand: true,
      double: pair,
      split: pair && state.hands.length === 1 && hand.cards[0].rank === hand.cards[1].rank,
    };
  }

  function act(state, action) {
    if (!actions(state)[action]) throw new Error("Illegal action: " + action);
    const hand = current(state);
    if (action === "stand") return advance(state);
    if (action === "hit") {
      hand.cards.push(draw(state));
      if (value(hand.cards).total >= 21) advance(state);
      return;
    }
    if (action === "double") {
      state.chips -= hand.bet;
      hand.bet *= 2;
      hand.cards.push(draw(state));
      return advance(state);
    }
    // split
    state.chips -= hand.bet;
    const aces = hand.cards[0].rank === "A";
    state.hands = hand.cards.map((card) => ({ cards: [card, draw(state)], bet: hand.bet, fromSplit: true }));
    if (aces) return finish(state); // split aces get one card each
    state.active = -1;
    advance(state);
  }

  const api = { newState, startRound, actions, act, value, isBlackjack, payout };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BlackjackRules = api;
})(this);
