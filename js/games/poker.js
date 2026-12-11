(function () {
  "use strict";
  const { el, card, back, button, nameOf } = UI;
  const t = I18n.t;

  const handLabel = (hand) => t(hand.royal ? "hand.royal" : "hand." + hand.category);

  function lastText(p) {
    const last = p.last;
    if (!last) return "";
    const n = last.amount;
    return {
      sb: () => t("poker.sb"), bb: () => t("poker.bb"), fold: () => t("poker.folded"), check: () => t("poker.checked"),
      call: () => t("poker.called", { n }), allin: () => t("poker.allIn", { n }), raise: () => t("poker.raised", { n }),
    }[last.kind]();
  }

  function start(root, session) {
    let table, message, raiseTo, log;
    let opponents = 3;

    function newTable() {
      table = PokerRules.createTable({ players: opponents + 1 });
      newHand();
    }

    function newHand() {
      if (!PokerRules.startHand(table)) return;
      raiseTo = null;
      log = [];
      message = "";
      run(table);
    }

    function note(index) {
      log.unshift(`${nameOf(index)}: ${lastText(table.players[index])}`);
      log.length = Math.min(log.length, 6);
    }

    // Plays computer turns and deals streets until the human has to decide or the hand ends.
    async function run(game) {
      render();
      while (!game.done) {
        if (game.toAct === 0) return;
        await session.sleep(game.toAct === null ? 900 : 800);
        if (game !== table) return;
        if (game.toAct === null) {
          PokerRules.advance(game);
          if (game.done) finish();
        } else {
          const index = game.toAct;
          PokerRules.act(game, PokerRules.decide(game));
          note(index);
        }
        render();
      }
    }

    function finish() {
      const pots = table.result.pots;
      message = pots.map((pot, i) => t("poker.won", {
        names: pot.winners.map((w) => nameOf(w)),
        you: pot.winners.includes(0),
        label: pots.length > 1 ? t("poker.potN", { n: i + 1 }) : t("poker.potLabel"),
        amount: pot.amount,
        hand: pot.hand ? handLabel(pot.hand) : "",
      })).join(" · ");
    }

    function humanAct(action) {
      if (table.toAct !== 0) return;
      PokerRules.act(table, action);
      note(0);
      raiseTo = null;
      run(table);
    }

    function seat(i) {
      const p = table.players[i];
      const reveal = i === 0 || (table.done && table.result.showdown && !p.folded);
      const winner = table.done && table.result.pots.some((pot) => pot.winners.includes(i));
      const classes = "area seat" + (table.toAct === i ? " turn" : "") + (p.folded ? " folded" : "") + (winner ? " winner" : "");
      const made = reveal && !p.folded && table.community.length >= 3
        ? handLabel(PokerRules.evaluate(p.hole.concat(table.community))) : "";
      return el("div", { class: classes },
        el("p", null, el("strong", null, nameOf(i)),
          table.dealer === i ? el("span", { class: "dealer", title: t("poker.dealer") }, "D") : null),
        el("div", { class: "row" }, p.hole.map((c) => (reveal ? card(c) : back()))),
        el("p", null, p.out ? t("poker.out") : [t("poker.chips", { n: p.chips }), p.bet ? t("poker.betAmount", { n: p.bet }) : ""].filter(Boolean).join(" · ")),
        el("p", { class: "last" }, [lastText(p), made].filter(Boolean).join(" · ") || " "));
    }

    function controls() {
      const me = table.players[0];
      if (table.done) {
        const rest = table.players.slice(1).some((p) => p.chips > 0);
        if (me.chips <= 0 || !rest) {
          return el("div", { class: "actions" },
            el("span", null, me.chips <= 0 ? t("poker.broke") : t("poker.cleared")),
            button(t("poker.newTable"), newTable, { primary: true }));
        }
        return el("div", { class: "actions" }, button(t("btn.nextHand"), newHand, { primary: true }), button(t("poker.newTable"), newTable));
      }
      if (table.toAct !== 0) return el("div", { class: "actions" }, el("span", null, t("poker.thinking")));

      const legal = PokerRules.legalActions(table);
      const children = [
        button(t("poker.fold"), () => humanAct({ type: "fold" })),
        legal.canCheck
          ? button(t("poker.check"), () => humanAct({ type: "check" }), { primary: true })
          : button(legal.toCall >= me.chips ? t("poker.allIn", { n: legal.toCall }) : t("poker.call", { n: legal.toCall }),
            () => humanAct({ type: "call" }), { primary: true }),
      ];
      if (legal.canRaise) {
        const clamp = (v) => Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, Math.round(v)));
        raiseTo = clamp(raiseTo || legal.minRaiseTo);
        const go = button("", () => humanAct({ type: "raise", to: raiseTo }));
        const slider = el("input", {
          type: "range", "aria-label": t("poker.raiseAria"),
          min: legal.minRaiseTo, max: legal.maxRaiseTo, step: 1,
        });
        const set = (value) => {
          raiseTo = clamp(value);
          slider.value = raiseTo;
          go.textContent = raiseTo === legal.maxRaiseTo ? t("poker.allIn", { n: raiseTo }) : t("poker.raiseTo", { n: raiseTo });
        };
        slider.addEventListener("input", () => set(Number(slider.value)));
        set(raiseTo);
        const pot = PokerRules.potSize(table) + legal.toCall;
        children.push(el("div", { class: "raise" },
          slider,
          button(t("poker.halfPot"), () => set(table.currentBet + pot / 2)),
          button(t("poker.potBtn"), () => set(table.currentBet + pot)),
          button(t("poker.allIn", { n: legal.maxRaiseTo }), () => set(legal.maxRaiseTo)),
          go));
      }
      return el("div", { class: "actions" }, children);
    }

    function render() {
      const select = el("select", {
        "aria-label": t("opponents.aria"),
        onchange: (e) => { opponents = Number(e.target.value); newTable(); },
      }, [1, 2, 3].map((n) => el("option", { value: String(n), selected: n === opponents }, t("opponents", { n }))));
      const board = Array.from({ length: 5 }, (_, i) =>
        (table.community[i] ? card(table.community[i]) : el("div", { class: "slot" })));
      root.replaceChildren(
        el("div", { class: "scorebar" },
          el("span", null, t("poker.blinds", { a: table.smallBlind, b: table.bigBlind })),
          el("span", null, t("street." + table.street)),
          select),
        el("div", { class: "split-row" }, table.players.slice(1).map((_, k) => seat(k + 1))),
        el("div", { class: "center" },
          el("p", { class: "pot" }, t("poker.pot", { n: PokerRules.potSize(table) })),
          el("div", { class: "row board" }, board),
          el("p", { class: "message", role: "status" }, message || log[0] || " ")),
        seat(0),
        controls());
    }

    newTable();
  }

  Games.poker = { start };
})();
