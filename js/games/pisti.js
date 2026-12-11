(function () {
  "use strict";
  const { el, card, back, button } = UI;
  const t = I18n.t;
  const TARGET = 101;

  function start(root, session) {
    let state, match, hands, busy, message, shown, summary;
    const who = (player) => UI.nameOf(player, true);

    function newMatch() {
      match = [0, 0];
      hands = 0;
      newHand();
    }

    async function newHand() {
      state = PistiRules.newHand(hands % 2);
      hands++;
      summary = null;
      shown = null;
      message = state.turn === 0 ? t("pisti.yourTurn") : t("pisti.botStarts");
      busy = state.turn === 1;
      render();
      if (state.turn === 1) await botTurn(state);
    }

    async function apply(game, player, index) {
      const result = PistiRules.play(game, player, index);
      if (result.captured) {
        const label = result.pisti ? (result.pisti === 20 ? t("pisti.jackPisti") : t("pisti.pisti")) : t("pisti.took");
        message = t("pisti.captured", { who: who(player), label });
        shown = result.cards;
        render();
        await session.sleep(result.pisti ? 1600 : 1000);
        if (game !== state) return;
        shown = null;
      } else {
        message = t("pisti.played", { who: who(player), card: Cards.name(result.card) });
      }
      if (game.over) finishHand();
      render();
    }

    async function botTurn(game) {
      busy = true;
      render();
      await session.sleep(800);
      if (game !== state) return;
      await apply(game, 1, PistiRules.choose(game, 1));
      if (game !== state) return;
      busy = false;
      render();
    }

    async function humanPlay(index) {
      if (busy || state.over || state.turn !== 0) return;
      const game = state;
      busy = true;
      await apply(game, 0, index);
      if (game !== state) return;
      busy = false;
      if (!game.over && game.turn === 1) await botTurn(game);
      else render();
    }

    function finishHand() {
      const scores = PistiRules.score(state);
      match[0] += scores[0].total;
      match[1] += scores[1].total;
      const done = Math.max(...match) >= TARGET && match[0] !== match[1];
      summary = { scores, done };
      message = done ? (match[0] > match[1] ? t("pisti.youWon") : t("pisti.botWon")) : t("pisti.handOver");
    }

    function summaryPanel() {
      const [me, bot] = summary.scores;
      const row = (label, a, b) => el("tr", null, el("th", null, label), el("td", null, String(a)), el("td", null, String(b)));
      return el("div", { class: "panel summary" },
        el("table", null,
          el("tr", null, el("th"), el("th", null, who(0)), el("th", null, who(1))),
          row(t("pisti.sum.cards"), me.count, bot.count),
          row(t("pisti.sum.points"), me.points, bot.points),
          row(t("pisti.sum.majority"), me.majority, bot.majority),
          row(t("pisti.sum.pisti"), me.pisti, bot.pisti),
          row(t("pisti.sum.hand"), me.total, bot.total),
          row(t("pisti.sum.total"), match[0], match[1])),
        button(summary.done ? t("btn.newMatch") : t("btn.nextHand"), summary.done ? newMatch : newHand, { primary: true }));
    }

    function pile() {
      const cards = shown || state.table;
      const hidden = shown ? 0 : state.hidden;
      const first = Math.max(0, cards.length - 6);
      return el("div", { class: "pile" + (shown ? " taken" : "") },
        cards.slice(first).map((c, i) => {
          const node = first + i < hidden ? back() : card(c);
          node.style.transform = `translateX(${i * 16}px) rotate(${((first + i) % 5 - 2) * 3}deg)`;
          return node;
        }),
        cards.length ? null : el("div", { class: "slot" }, t("pisti.empty")));
    }

    function render() {
      root.replaceChildren(
        el("div", { class: "scorebar" },
          el("span", null, `${who(0)}: ${match[0]}`),
          el("span", null, `${who(1)}: ${match[1]}`),
          el("span", null, t("pisti.deck", { n: state.deck.length })),
          el("span", null, t("pisti.table", { n: state.table.length })),
          el("span", null, t("pisti.target", { n: TARGET }))),
        el("div", { class: "row fan" }, state.hands[1].map(() => back())),
        el("div", { class: "center" }, pile(), el("p", { class: "message", role: "status" }, message)),
        summary
          ? summaryPanel()
          : el("div", { class: "row hand" }, state.hands[0].map((c, i) =>
            card(c, { onClick: busy ? undefined : () => humanPlay(i) }))),
        el("div", { class: "actions" }, button(t("btn.newMatch"), newMatch)));
    }

    newMatch();
  }

  Games.pisti = { start };
})();
