(function () {
  "use strict";
  const { el, card, back, button } = UI;
  const t = I18n.t;
  const BETS = [10, 20, 50, 100];

  function start(root, session) {
    let state, bet, revealed, settled;

    function reset() {
      state = BlackjackRules.newState();
      bet = 20;
      revealed = 0;
      settled = true;
      render();
    }

    // After the round is decided, turn the hole card and show the dealer's draws one by one.
    async function reveal() {
      const game = state;
      settled = false;
      revealed = 1;
      render();
      for (let n = 2; n <= game.dealer.length; n++) {
        await session.sleep(650);
        if (game !== state) return;
        revealed = n;
        render();
      }
      settled = true;
      render();
    }

    function deal() {
      BlackjackRules.startRound(state, Math.min(bet, state.chips));
      revealed = 1;
      settled = state.phase !== "result";
      if (state.phase === "result") reveal();
      else render();
    }

    function act(action) {
      BlackjackRules.act(state, action);
      if (state.phase === "result") reveal();
      else render();
    }

    function outcome(hand) {
      const net = hand.payout - hand.bet;
      const total = BlackjackRules.value(hand.cards).total;
      if (total > 21) return t("blackjack.bust", { n: hand.bet });
      if (net > hand.bet) return t("blackjack.blackjack", { n: net });
      if (net > 0) return t("blackjack.win", { n: net });
      if (net === 0) return t("blackjack.push");
      return t("blackjack.lose", { n: hand.bet });
    }

    function dealerArea() {
      if (!state.dealer.length) return el("div", { class: "area" }, el("p", null, t("blackjack.dealer")), el("div", { class: "row" }));
      const open = state.phase === "result" && revealed >= 2;
      const visible = state.phase === "play" ? [state.dealer[0]] : state.dealer.slice(0, Math.max(1, revealed));
      const cards = visible.map((c) => card(c));
      if (!open) cards.splice(1, cards.length, back());
      const total = BlackjackRules.value(open ? visible : [state.dealer[0]]).total;
      return el("div", { class: "area" }, el("p", null, `${t("blackjack.dealer")}: ${total}`), el("div", { class: "row" }, cards));
    }

    function playerArea() {
      if (!state.hands.length) return el("div", { class: "area" }, el("p", { class: "message" }, t("blackjack.placeBet")), el("div", { class: "row" }));
      return el("div", { class: "split-row" }, state.hands.map((hand, i) => {
        const { total, soft } = BlackjackRules.value(hand.cards);
        const turn = state.phase === "play" && state.hands.length > 1 && i === state.active;
        const label = state.hands.length > 1 ? t("blackjack.hand", { n: i + 1 }) : t("name.you");
        return el("div", { class: "area" + (turn ? " turn" : "") },
          el("div", { class: "row" }, hand.cards.map((c) => card(c))),
          el("p", null, `${label}: ${soft && total < 21 ? `${total - 10}/${total}` : total} · ${t("blackjack.bet", { n: hand.bet })}`),
          state.phase === "result" && settled ? el("p", { class: "message", role: "status" }, outcome(hand)) : null);
      }));
    }

    function controls() {
      if (state.phase === "play") {
        const can = BlackjackRules.actions(state);
        return el("div", { class: "actions" },
          button(t("blackjack.hit"), () => act("hit"), { primary: true }),
          button(t("blackjack.stand"), () => act("stand"), { primary: true }),
          button(t("blackjack.double"), () => act("double"), { disabled: !can.double }),
          button(t("blackjack.split"), () => act("split"), { disabled: !can.split }));
      }
      if (!settled) return el("div", { class: "actions" });
      if (state.chips < BETS[0]) {
        return el("div", { class: "actions" }, el("span", null, t("blackjack.broke")), button(t("btn.restart"), reset, { primary: true }));
      }
      return el("div", { class: "actions" },
        BETS.map((value) => {
          const b = button(String(value), () => { bet = value; render(); }, { disabled: value > state.chips });
          if (value === Math.min(bet, state.chips)) b.classList.add("selected");
          b.setAttribute("aria-pressed", String(value === bet));
          return b;
        }),
        button(t("blackjack.deal"), deal, { primary: true }),
        button(t("btn.restart"), reset));
    }

    function render() {
      // Chips for a finished round are shown only after the dealer's cards are turned.
      const pending = settled ? 0 : state.hands.reduce((sum, h) => sum + h.payout, 0);
      root.replaceChildren(
        el("div", { class: "scorebar" },
          el("span", null, t("blackjack.chips", { n: state.chips - pending })),
          el("span", null, t("blackjack.pays")),
          el("span", null, t("blackjack.stands"))),
        dealerArea(),
        playerArea(),
        controls());
    }

    reset();
  }

  Games.blackjack = { start };
})();
