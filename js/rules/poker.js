// No-limit Texas Hold'em: blinds, all-in and side pots. Player 0 is the human.
(function (root) {
  "use strict";
  const Cards = typeof require === "function" ? require("../cards.js") : root.Cards;

  const VALUE = { A: 14, K: 13, Q: 12, J: 11 };
  const rankValue = (card) => VALUE[card.rank] || Number(card.rank);
  const HAND_NAMES = ["High Card", "Pair", "Two Pair", "Three of a Kind", "Straight", "Flush", "Full House", "Four of a Kind", "Straight Flush"];

  // ---------- hand evaluation (5 to 7 cards) ----------
  function straightHigh(present) {
    for (let high = 14; high >= 5; high--) {
      let k = 0;
      while (k < 5 && (present[high - k] || (high - k === 1 && present[14]))) k++;
      if (k === 5) return high;
    }
    return 0;
  }

  function result(category, ranks) {
    let score = category;
    for (let i = 0; i < 5; i++) score = score * 15 + (ranks[i] || 0);
    const royal = category === 8 && ranks[0] === 14;
    return { score, category, royal, name: royal ? "Royal Flush" : HAND_NAMES[category] };
  }

  function evaluate(cards) {
    const counts = new Array(15).fill(0);
    const suits = { C: [], D: [], H: [], S: [] };
    for (const card of cards) {
      const v = rankValue(card);
      counts[v]++;
      suits[card.suit].push(v);
    }
    const flush = Object.values(suits).find((list) => list.length >= 5);
    if (flush) {
      const present = [];
      flush.forEach((v) => { present[v] = true; });
      const high = straightHigh(present);
      if (high) return result(8, [high]);
    }
    const quads = [], trips = [], pairs = [], singles = [];
    for (let v = 14; v >= 2; v--) {
      if (counts[v] === 4) quads.push(v);
      else if (counts[v] === 3) trips.push(v);
      else if (counts[v] === 2) pairs.push(v);
      else if (counts[v] === 1) singles.push(v);
    }
    const best = (list) => list.slice().sort((a, b) => b - a);
    if (quads.length) return result(7, [quads[0], best([...trips, ...pairs, ...singles])[0]]);
    if (trips.length && (trips.length > 1 || pairs.length)) {
      return result(6, [trips[0], Math.max(trips[1] || 0, pairs[0] || 0)]);
    }
    if (flush) return result(5, best(flush).slice(0, 5));
    const straight = straightHigh(counts);
    if (straight) return result(4, [straight]);
    if (trips.length) return result(3, [trips[0], ...singles.slice(0, 2)]);
    if (pairs.length > 1) return result(2, [pairs[0], pairs[1], best([...pairs.slice(2), ...singles])[0]]);
    if (pairs.length) return result(1, [pairs[0], ...singles.slice(0, 3)]);
    return result(0, singles.slice(0, 5));
  }

  // ---------- table ----------
  function createTable({ players = 4, chips = 1000, smallBlind = 10, random = Math.random } = {}) {
    return {
      random, smallBlind, bigBlind: smallBlind * 2,
      players: Array.from({ length: players }, () => ({
        chips, hole: [], bet: 0, committed: 0, folded: true, allIn: false, acted: false, out: false, last: null,
      })),
      dealer: -1, deck: [], community: [], street: "idle",
      currentBet: 0, minRaise: smallBlind * 2, toAct: null, done: true, result: null,
    };
  }

  const inHand = (table) => table.players.filter((p) => !p.folded);
  const canAct = (p) => !p.folded && !p.allIn;
  const potSize = (table) => table.players.reduce((sum, p) => sum + p.committed, 0);

  function seatAfter(table, from) {
    const n = table.players.length;
    for (let step = 1; step <= n; step++) {
      const i = (from + step) % n;
      if (!table.players[i].out) return i;
    }
    return from;
  }

  // The bet a player has to match. With nobody else left to act it is capped at what the others put in.
  function betToMatch(table, i) {
    const others = table.players.filter((p, k) => k !== i && !p.folded);
    if (others.some((p) => !p.allIn)) return table.currentBet;
    return Math.max(0, ...others.map((p) => p.bet));
  }

  function needsAction(table, i) {
    const p = table.players[i];
    if (!canAct(p)) return false;
    if (table.players.filter(canAct).length === 1) return p.bet < betToMatch(table, i);
    return !p.acted || p.bet < table.currentBet;
  }

  function nextToAct(table, from) {
    if (inHand(table).length < 2) return null;
    const n = table.players.length;
    for (let step = 1; step <= n; step++) {
      const i = (from + step) % n;
      if (needsAction(table, i)) return i;
    }
    return null;
  }

  function put(player, amount) {
    const paid = Math.min(amount, player.chips);
    player.chips -= paid;
    player.bet += paid;
    player.committed += paid;
    if (player.chips === 0) player.allIn = true;
    return paid;
  }

  function startHand(table) {
    for (const p of table.players) {
      p.out = p.chips <= 0;
      Object.assign(p, { hole: [], bet: 0, committed: 0, folded: p.out, allIn: false, acted: false, last: null });
    }
    const seated = table.players.filter((p) => !p.out).length;
    if (seated < 2) return false;
    table.deck = Cards.shuffle(Cards.makeDeck(), table.random);
    table.community = [];
    table.street = "preflop";
    table.done = false;
    table.result = null;
    table.dealer = seatAfter(table, table.dealer);
    const small = seated === 2 ? table.dealer : seatAfter(table, table.dealer);
    const big = seatAfter(table, small);
    put(table.players[small], table.smallBlind);
    put(table.players[big], table.bigBlind);
    table.players[small].last = { kind: "sb" };
    table.players[big].last = { kind: "bb" };
    table.currentBet = table.bigBlind;
    table.minRaise = table.bigBlind;
    for (const p of table.players) if (!p.out) p.hole = [table.deck.pop(), table.deck.pop()];
    table.toAct = nextToAct(table, big);
    return true;
  }

  function legalActions(table) {
    const i = table.toAct;
    if (i === null || table.done) return null;
    const p = table.players[i];
    const toCall = Math.max(0, betToMatch(table, i) - p.bet);
    const max = p.bet + p.chips;
    return {
      player: i,
      toCall: Math.min(toCall, p.chips),
      canCheck: toCall === 0,
      // A short all-in does not reopen the betting for players who already acted.
      canRaise: !p.acted && p.chips > toCall && table.players.filter(canAct).length > 1,
      minRaiseTo: Math.min(table.currentBet + table.minRaise, max),
      maxRaiseTo: max,
    };
  }

  // action: { type: "fold" | "check" | "call" | "raise", to?: total bet for this street }
  function act(table, action) {
    const legal = legalActions(table);
    if (!legal) throw new Error("No one to act");
    const p = table.players[legal.player];
    if (action.type === "fold") {
      p.folded = true;
      p.last = { kind: "fold" };
    } else if (action.type === "check") {
      if (!legal.canCheck) throw new Error("Cannot check");
      p.last = { kind: "check" };
    } else if (action.type === "call") {
      const paid = put(p, legal.toCall);
      p.last = p.allIn ? { kind: "allin", amount: p.bet } : paid ? { kind: "call", amount: paid } : { kind: "check" };
    } else if (action.type === "raise") {
      const to = Math.round(action.to);
      if (!legal.canRaise || !(to >= legal.minRaiseTo && to <= legal.maxRaiseTo)) throw new Error("Illegal raise");
      const size = to - table.currentBet;
      put(p, to - p.bet);
      if (size >= table.minRaise) {
        table.minRaise = size;
        for (const other of table.players) if (other !== p) other.acted = false;
      }
      table.currentBet = Math.max(table.currentBet, to);
      p.last = p.allIn ? { kind: "allin", amount: to } : { kind: "raise", amount: to };
    } else {
      throw new Error("Unknown action");
    }
    p.acted = true;
    table.toAct = nextToAct(table, legal.player);
  }

  function settle(table) {
    const contenders = inHand(table);
    const showdown = contenders.length > 1;
    const won = table.players.map(() => 0);
    const paid = table.players.map((p) => p.committed);
    // The part of the biggest bet that nobody matched goes back to its owner.
    const [top, second] = [...paid].sort((a, b) => b - a);
    if (top > second) {
      const i = paid.indexOf(top);
      won[i] += top - second;
      paid[i] = second;
    }
    // Split the money into a main pot and side pots.
    const pots = [];
    let previous = 0;
    let carried = 0;
    for (const level of [...new Set(paid.filter((c) => c > 0))].sort((a, b) => a - b)) {
      const amount = carried + paid.reduce((sum, c) => sum + Math.max(0, Math.min(c, level) - previous), 0);
      previous = level;
      const eligible = table.players.map((p, i) => (!p.folded && paid[i] >= level ? i : -1)).filter((i) => i >= 0);
      if (!eligible.length) { carried = amount; continue; }
      carried = 0;
      const last = pots[pots.length - 1];
      if (last && last.eligible.join() === eligible.join()) last.amount += amount;
      else pots.push({ amount, eligible });
    }
    const n = table.players.length;
    const seatOrder = (i) => (i - table.dealer - 1 + n) % n;
    for (const pot of pots) {
      let winners = pot.eligible;
      pot.handName = "";
      pot.hand = null;
      if (showdown && winners.length > 1) {
        const ranked = winners.map((i) => ({ i, hand: evaluate(table.players[i].hole.concat(table.community)) }));
        const best = Math.max(...ranked.map((r) => r.hand.score));
        winners = ranked.filter((r) => r.hand.score === best).map((r) => r.i);
        pot.hand = ranked.find((r) => r.hand.score === best).hand;
        pot.handName = pot.hand.name;
      }
      // Odd chips go to the first winners left of the dealer.
      pot.winners = winners.slice().sort((a, b) => seatOrder(a) - seatOrder(b));
      pot.winners.forEach((i, k) => {
        won[i] += Math.floor(pot.amount / winners.length) + (k < pot.amount % winners.length ? 1 : 0);
      });
    }
    table.players.forEach((p, i) => { p.chips += won[i]; });
    table.result = { won, pots, showdown };
    table.done = true;
    table.street = "done";
    table.toAct = null;
  }

  // Call when nobody has to act: deals the next street or settles the hand.
  function advance(table) {
    if (table.done || table.toAct !== null) throw new Error("Betting is not finished");
    if (inHand(table).length < 2 || table.street === "river") return settle(table);
    const next = { preflop: ["flop", 3], flop: ["turn", 1], turn: ["river", 1] }[table.street];
    table.street = next[0];
    for (let k = 0; k < next[1]; k++) table.community.push(table.deck.pop());
    for (const p of table.players) {
      p.bet = 0;
      p.acted = false;
      if (!p.folded && !p.allIn) p.last = null;
    }
    table.currentBet = 0;
    table.minRaise = table.bigBlind;
    table.toAct = nextToAct(table, table.dealer);
  }

  // ---------- computer player ----------
  // Share of pots won against random hands, estimated by dealing the unknown cards many times.
  function equity(hole, community, opponents, iterations, random) {
    const known = new Set(hole.concat(community).map((c) => c.suit + c.rank));
    const rest = Cards.makeDeck().filter((c) => !known.has(c.suit + c.rank));
    let share = 0;
    for (let it = 0; it < iterations; it++) {
      const needed = opponents * 2 + 5 - community.length;
      for (let k = 0; k < needed; k++) {
        const j = k + Math.floor(random() * (rest.length - k));
        [rest[k], rest[j]] = [rest[j], rest[k]];
      }
      let next = 0;
      const board = community.slice();
      while (board.length < 5) board.push(rest[next++]);
      const mine = evaluate(hole.concat(board)).score;
      let ties = 1;
      let lost = false;
      for (let o = 0; o < opponents && !lost; o++) {
        const theirs = evaluate([rest[next++], rest[next++], ...board]).score;
        if (theirs > mine) lost = true;
        else if (theirs === mine) ties++;
      }
      if (!lost) share += 1 / ties;
    }
    return share / iterations;
  }

  // Sees only its own two cards and the board.
  function decide(table, iterations = 400) {
    const legal = legalActions(table);
    const p = table.players[legal.player];
    const players = inHand(table).length;
    const win = equity(p.hole, table.community, players - 1, iterations, table.random);
    const edge = (win - 1 / players) / (1 - 1 / players); // 0 = average hand
    const pot = potSize(table);
    const roll = table.random();
    const raise = (fraction) => ({
      type: "raise",
      to: Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo,
        table.currentBet + Math.round(((pot + legal.toCall) * fraction) / 10) * 10)),
    });
    if (legal.canCheck) {
      if (legal.canRaise && ((edge > 0.2 && roll < 0.7) || roll < 0.07)) return raise(0.5 + table.random() * 0.4);
      return { type: "check" };
    }
    if (legal.canRaise && edge > 0.4 && roll < 0.6) return raise(0.6 + table.random() * 0.4);
    const odds = legal.toCall / (pot + legal.toCall);
    const bigBet = legal.toCall > pot * 0.5 && legal.toCall > table.bigBlind * 3;
    const risksStack = legal.toCall > p.chips * 0.5;
    let call = win > odds + (bigBet ? 0.1 : 0);
    if (risksStack) call = call && edge > 0.25;
    if (!call && legal.toCall <= table.bigBlind && edge > -0.15) call = true;
    return { type: call ? "call" : "fold" };
  }

  const api = { evaluate, createTable, startHand, legalActions, act, advance, decide, equity, potSize };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PokerRules = api;
})(this);
