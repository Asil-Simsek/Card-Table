(function () {
  "use strict";
  const { el, card, back, button, nameOf } = UI;
  const t = I18n.t;

  function start(root, session) {
    let state, message, drawn, busy;
    let opponents = 3;

    function newGame() {
      state = PapazRules.newGame(opponents + 1);
      drawn = null;
      busy = false;
      message = t("papaz.start");
      if (state.over) finish();
      render();
      if (!state.over && state.turn !== 0) runBots(state);
    }

    function finish() {
      message = state.loser === 0 ? t("papaz.lost") : t("papaz.safe", { i: state.loser });
    }

    async function runBots(game) {
      busy = true;
      render();
      while (!game.over && game.turn !== 0) {
        await session.sleep(1100);
        if (game !== state) return;
        const from = PapazRules.targetOf(game, game.turn);
        const move = PapazRules.draw(game, Math.floor(Math.random() * game.hands[from].length));
        drawn = null;
        const vars = { by: move.by, from: move.from, card: Cards.name(move.card), rank: Cards.rankName(move.card.rank), paired: move.paired };
        message = t(move.from === 0 ? "papaz.botTookYours" : "papaz.botTookBot", vars);
        if (game.over) finish();
        render();
      }
      busy = false;
      render();
    }

    async function humanDraw(index) {
      if (busy || state.over || state.turn !== 0) return;
      const game = state;
      const move = PapazRules.draw(game, index);
      drawn = move.paired ? null : move.card;
      message = t("papaz.youDrew", { card: Cards.name(move.card), paired: move.paired });
      if (game.over) finish();
      render();
      if (!game.over && game.turn !== 0) await runBots(game);
    }

    function shuffleHand() {
      Cards.shuffle(state.hands[0]);
      drawn = null;
      render();
    }

    function opponent(i) {
      const hand = state.hands[i];
      const target = !state.over && !busy && state.turn === 0 && PapazRules.targetOf(state, 0) === i;
      const loser = state.over && state.loser === i;
      return el("div", { class: "area seat" + (target ? " turn" : "") },
        el("p", null, `${nameOf(i)} · ${hand.length ? t("cards.count", { n: hand.length }) : t("papaz.safeShort")}`),
        el("div", { class: "row fan" + (target ? " pick" : "") },
          hand.map((c, k) => (loser ? card(c)
            : back(target ? { onClick: () => humanDraw(k), label: t("papaz.drawAria", { i, k: k + 1 }) } : {})))));
    }

    function render() {
      const select = el("select", {
        "aria-label": t("opponents.aria"),
        onchange: (e) => { opponents = Number(e.target.value); newGame(); },
      }, [1, 2, 3].map((n) => el("option", { value: String(n), selected: n === opponents }, t("opponents", { n }))));
      const yourTurn = !state.over && !busy && state.turn === 0;
      root.replaceChildren(
        el("div", { class: "scorebar" }, el("span", null, t("papaz.pairs", { n: state.pairs })), select),
        el("div", { class: "split-row" }, state.hands.slice(1).map((_, k) => opponent(k + 1))),
        el("div", { class: "center" },
          el("p", { class: "message", role: "status" }, message),
          yourTurn ? el("p", null, t("papaz.pickFrom", { i: PapazRules.targetOf(state, 0) })) : null),
        el("div", { class: "area" },
          el("div", { class: "row hand fan-loose" }, state.hands[0].map((c) => {
            const node = card(c);
            if (c === drawn) node.classList.add("fresh");
            return node;
          })),
          el("p", null, state.hands[0].length
            ? `${nameOf(0)} · ${t("cards.count", { n: state.hands[0].length })}` : t("papaz.youSafe"))),
        el("div", { class: "actions" },
          button(t("papaz.shuffle"), shuffleHand, { disabled: state.over || state.hands[0].length < 2 }),
          button(t("btn.newGame"), newGame, { primary: state.over })));
    }

    newGame();
  }

  Games.papaz = { start };
})();
