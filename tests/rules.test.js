"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Cards = require("../js/cards.js");
const Pisti = require("../js/rules/pisti.js");
const Blackjack = require("../js/rules/blackjack.js");
const Papaz = require("../js/rules/papaz.js");
const Poker = require("../js/rules/poker.js");

// Repeatable random numbers.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const c = (text) => ({ suit: text.slice(-1), rank: text.slice(0, -1) });
const hand = (text) => text.split(" ").map(c);

test("deck has 52 different cards and every image exists", () => {
  const deck = Cards.makeDeck();
  assert.equal(new Set(deck.map(Cards.src)).size, 52);
  for (const card of deck) assert.ok(fs.existsSync(path.join(__dirname, "..", Cards.src(card))), Cards.src(card));
  assert.ok(fs.existsSync(path.join(__dirname, "..", decodeURI(Cards.BACK))));
});

test("pisti: whole games keep all 52 cards and the right points", () => {
  for (let seed = 1; seed <= 500; seed++) {
    const random = seeded(seed);
    const game = Pisti.newHand(seed % 2, random);
    assert.notEqual(game.table[3].rank, "J");
    while (!game.over) {
      const p = game.turn;
      Pisti.play(game, p, p ? Pisti.choose(game, p) : Math.floor(random() * game.hands[p].length));
    }
    const [a, b] = Pisti.score(game);
    assert.equal(a.count + b.count, 52);
    assert.equal(a.points + b.points, 13);
    assert.equal(a.majority + b.majority, a.count === b.count ? 0 : 3);
  }
});

test("pisti: single card is 10, jack on jack is 20, jack on another card is not a pisti", () => {
  const play = (top, mine, extra = []) => {
    const game = Pisti.newHand(0, seeded(1));
    game.table = [...extra.map(c), c(top)];
    game.hidden = 0;
    game.hands[0] = [c(mine), c("3C")];
    return Pisti.play(game, 0, 0);
  };
  assert.equal(play("5H", "5S").pisti, 10);
  assert.equal(play("JH", "JS").pisti, 20);
  assert.deepEqual([play("5H", "JS").captured, play("5H", "JS").pisti], [true, 0]);
  assert.equal(play("5H", "5S", ["9D"]).pisti, 0);
  assert.equal(play("5H", "6S").captured, false);
});

test("blackjack: hand values and payouts", () => {
  assert.equal(Blackjack.value(hand("AS AH 9C")).total, 21);
  assert.equal(Blackjack.value(hand("AS KH 5C")).total, 16);
  const pay = (mine, dealer, fromSplit = false) => Blackjack.payout({ cards: hand(mine), bet: 20, fromSplit }, hand(dealer));
  assert.equal(pay("AS KH", "9C 8D"), 50);
  assert.equal(pay("AS KH", "AC QD"), 20);
  assert.equal(pay("AS KH", "9C 8D", true), 40);
  assert.equal(pay("10S 9H", "AC QD"), 0);
  assert.equal(pay("10S 9H", "10C 6D 9D"), 40);
  assert.equal(pay("10S 7H", "10C 7D"), 20);
  assert.equal(pay("10S 7H 9C", "10C 6D 9D"), 0);
});

test("blackjack: random rounds never create or lose chips by mistake", () => {
  const random = seeded(7);
  const state = Blackjack.newState(random, 100000);
  for (let round = 0; round < 3000; round++) {
    const before = state.chips;
    Blackjack.startRound(state, 20);
    while (state.phase === "play") {
      const can = Object.entries(Blackjack.actions(state)).filter(([, ok]) => ok).map(([name]) => name);
      Blackjack.act(state, can[Math.floor(random() * can.length)]);
    }
    const staked = state.hands.reduce((sum, h) => sum + h.bet, 0);
    const paid = state.hands.reduce((sum, h) => sum + h.payout, 0);
    assert.equal(state.chips, before - staked + paid);
  }
});

test("papaz kacti: every game ends with exactly one king left", () => {
  for (let seed = 1; seed <= 600; seed++) {
    const random = seeded(seed);
    const game = Papaz.newGame(2 + (seed % 3), random);
    let turns = 0;
    while (!game.over) {
      const from = Papaz.targetOf(game, game.turn);
      assert.ok(game.hands[game.turn].length, "a player without cards got the turn");
      Papaz.draw(game, Math.floor(random() * game.hands[from].length));
      assert.ok(++turns < 5000);
    }
    const left = game.hands.flat();
    assert.deepEqual(left.map((card) => card.rank), ["K"]);
    assert.equal(game.hands[game.loser].length, 1);
  }
});

test("poker: hand ranking", () => {
  const rank = (text) => Poker.evaluate(hand(text));
  const ladder = [
    "2S 5H 7D 9C JS", "2S 2H 7D 9C JS", "2S 2H 7D 7C JS", "2S 2H 2D 9C JS", "AS 2H 3D 4C 5S",
    "2S 5S 7S 9S JS", "2S 2H 2D 9C 9S", "2S 2H 2D 2C JS", "AS 2S 3S 4S 5S", "10S JS QS KS AS",
  ].map(rank);
  ladder.reduce((low, high) => { assert.ok(high.score > low.score, `${high.name} > ${low.name}`); return high; });
  assert.equal(ladder[9].name, "Royal Flush");
  assert.ok(rank("2S 3H 4D 5C 6S").score > rank("AS 2H 3D 4C 5S").score);
  assert.equal(rank("KS KH KD QC QS QD 2C").name, "Full House");
  assert.ok(rank("AS AH KD KC QS QD JC").score > rank("AS AH KD KC JS 3D 2C").score);
});

test("poker: seven card result equals the best of its 21 five card hands", () => {
  const random = seeded(11);
  for (let n = 0; n < 3000; n++) {
    const seven = Cards.shuffle(Cards.makeDeck(), random).slice(0, 7);
    let best = 0;
    for (let i = 0; i < 7; i++) {
      for (let j = i + 1; j < 7; j++) {
        best = Math.max(best, Poker.evaluate(seven.filter((_, k) => k !== i && k !== j)).score);
      }
    }
    assert.equal(Poker.evaluate(seven).score, best, seven.map(Cards.name).join(", "));
  }
});

test("poker: random play keeps every chip and always finishes", () => {
  const random = seeded(23);
  for (let game = 0; game < 600; game++) {
    const players = 2 + (game % 3);
    const table = Poker.createTable({ players, random });
    table.players.forEach((p) => { p.chips = 15 + Math.floor(random() * 600); });
    const total = table.players.reduce((sum, p) => sum + p.chips, 0);
    for (let handNo = 0; handNo < 30 && Poker.startHand(table); handNo++) {
      let steps = 0;
      while (!table.done) {
        assert.ok(++steps < 200, "hand did not finish");
        if (table.toAct === null) { Poker.advance(table); continue; }
        const legal = Poker.legalActions(table);
        const choices = [{ type: "fold" }, { type: legal.canCheck ? "check" : "call" }];
        if (legal.canRaise) {
          const span = legal.maxRaiseTo - legal.minRaiseTo;
          choices.push({ type: "raise", to: legal.minRaiseTo + Math.floor(random() * (span + 1)) });
          choices.push({ type: "raise", to: legal.maxRaiseTo });
        }
        Poker.act(table, choices[Math.floor(random() * choices.length)]);
      }
      assert.equal(table.players.reduce((sum, p) => sum + p.chips, 0), total);
      assert.ok(table.players.every((p) => p.chips >= 0));
    }
  }
});

test("poker: side pot goes to the best hand that paid into it", () => {
  const table = Poker.createTable({ players: 3, random: seeded(1) });
  table.players[0].chips = 100;
  Poker.startHand(table);
  // Fixed cards: the short stack wins the main pot, player 1 wins the side pot.
  table.players[0].hole = hand("AS AH");
  table.players[1].hole = hand("KS KH");
  table.players[2].hole = hand("2C 7D");
  table.deck = hand("3H 5C 9D JS QH").reverse();
  while (!table.done) {
    if (table.toAct === null) { Poker.advance(table); continue; }
    const legal = Poker.legalActions(table);
    if (legal.canRaise) Poker.act(table, { type: "raise", to: legal.maxRaiseTo });
    else Poker.act(table, { type: legal.canCheck ? "check" : "call" });
  }
  assert.deepEqual(table.players.map((p) => p.chips), [300, 1800, 0]);
});

test("poker: computer raises with aces and folds trash against a shove", () => {
  const setup = (cards) => {
    const table = Poker.createTable({ players: 2, random: seeded(5) });
    Poker.startHand(table);
    table.players[table.toAct].hole = hand(cards);
    return table;
  };
  const kinds = new Set();
  for (let i = 0; i < 20; i++) kinds.add(Poker.decide(setup("AS AH")).type);
  assert.ok(!kinds.has("fold"));
  const table = setup("AS AH");
  Poker.act(table, { type: "raise", to: Poker.legalActions(table).maxRaiseTo });
  table.players[table.toAct].hole = hand("2C 7D");
  assert.equal(Poker.decide(table).type, "fold");
});
