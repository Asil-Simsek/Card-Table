// Turkish and English texts. A value is a string with {name} slots, a function of the variables, or a list.
(function (root) {
  "use strict";

  const tr = {
    "menu.title": "Kart Masası",
    "menu.subtitle": "Bir oyun seç. Rakibin bilgisayar.",
    "menu.language": "Dil",
    "nav.menu": "← Menü",
    "nav.rules": "Kurallar",
    "noscript": "Bu oyun için JavaScript gerekli.",

    "suit.C": "Sinek", "suit.D": "Karo", "suit.H": "Kupa", "suit.S": "Maça",
    "rank.A": "As", "rank.J": "Vale", "rank.Q": "Kız", "rank.K": "Papaz",
    "card.name": (v) => `${v.suit} ${v.rank}`,
    "card.back": "Kapalı kart",
    "cards.count": (v) => `${v.n} kart`,

    "name.you": "Sen",
    "name.computer": "Bilgisayar",
    "name.cpu": (v) => `Bilgisayar ${v.n}`,
    "opponents": (v) => `${v.n} rakip`,
    "opponents.aria": "Rakip sayısı",
    "btn.newGame": "Yeni oyun",
    "btn.newMatch": "Yeni maç",
    "btn.nextHand": "Sonraki el",
    "btn.restart": "Yeniden başla",

    // Pişti
    "pisti.title": "Pişti",
    "pisti.blurb": "Yerdeki kartı eşle, pişti yap, 101'e ulaş.",
    "pisti.rules": [
      "Sırayla bir kart atılır. Üstteki kartla aynı sayıyı atan ya da vale oynayan yerdeki tüm kartları alır.",
      "Yerde tek kart varken aynısını atmak pişti: 10 puan. Valenin üstüne vale: 20 puan.",
      "As ve vale 1, sinek 2'li 2, karo 10'lu 3 puan. En çok kart toplayan 3 puan alır.",
      "101 puana ilk ulaşan maçı kazanır.",
    ],
    "pisti.yourTurn": "Sıra sende. Bir kart seç.",
    "pisti.botStarts": "Bilgisayar başlıyor.",
    "pisti.jackPisti": "VALE PİŞTİSİ! +20",
    "pisti.pisti": "PİŞTİ! +10",
    "pisti.took": "yeri aldı",
    "pisti.captured": (v) => `${v.who}: ${v.label}`,
    "pisti.played": (v) => `${v.who}: ${v.card} attı`,
    "pisti.youWon": "Maçı kazandın!",
    "pisti.botWon": "Maçı bilgisayar kazandı.",
    "pisti.handOver": "El bitti.",
    "pisti.deck": (v) => `Deste: ${v.n}`,
    "pisti.table": (v) => `Yerde: ${v.n}`,
    "pisti.target": (v) => `Hedef: ${v.n}`,
    "pisti.empty": "Yer boş",
    "pisti.sum.cards": "Toplanan kart",
    "pisti.sum.points": "As, vale, sinek 2, karo 10",
    "pisti.sum.majority": "Kart çoğunluğu",
    "pisti.sum.pisti": "Pişti",
    "pisti.sum.hand": "Bu el",
    "pisti.sum.total": "Toplam",

    // Blackjack
    "blackjack.title": "Blackjack",
    "blackjack.blurb": "21'i geçmeden krupiyeyi yen.",
    "blackjack.rules": [
      "Eli 21'e krupiyeden daha yakın olan kazanır; 21'i geçen kaybeder.",
      "As 1 ya da 11, resimli kartlar 10 sayılır.",
      "Krupiye 17 ve üzerinde kart çekmez. İlk iki kartla 21 (Blackjack) 3:2 öder.",
      "İlk iki kartta bahsi ikiye katlayıp tek kart alabilirsin. Aynı iki kartı bir kez bölebilirsin.",
    ],
    "blackjack.dealer": "Krupiye",
    "blackjack.chips": (v) => `Fiş: ${v.n}`,
    "blackjack.pays": "Blackjack 3:2 öder",
    "blackjack.stands": "Krupiye 17'de kalır",
    "blackjack.placeBet": "Bahsini seç ve kartları dağıt.",
    "blackjack.hand": (v) => `El ${v.n}`,
    "blackjack.bet": (v) => `Bahis ${v.n}`,
    "blackjack.hit": "Kart çek",
    "blackjack.stand": "Kal",
    "blackjack.double": "İkiye katla",
    "blackjack.split": "Böl",
    "blackjack.deal": "Dağıt",
    "blackjack.broke": "Fişin bitti.",
    "blackjack.bust": (v) => `Battın, -${v.n}`,
    "blackjack.blackjack": (v) => `Blackjack! +${v.n}`,
    "blackjack.win": (v) => `Kazandın, +${v.n}`,
    "blackjack.push": "Berabere",
    "blackjack.lose": (v) => `Kaybettin, -${v.n}`,

    // Papaz Kaçtı
    "papaz.title": "Papaz Kaçtı",
    "papaz.blurb": "Çiftleri at, papaz elinde kalmasın.",
    "papaz.rules": [
      "Desteden üç papaz çıkarılır, oyunda tek papaz kalır. Aynı sayıdaki çiftler hemen atılır.",
      "Sıran gelince sonraki oyuncunun kapalı kartlarından birini çekersin. Çift olursa atılır.",
      "Kartları biten kurtulur. Papaz en son kimde kalırsa o kaybeder.",
    ],
    "papaz.start": "Çiftler atıldı. Papaz elinde kalmasın!",
    "papaz.lost": "Papaz sende kaldı, kaybettin!",
    "papaz.safe": (v) => `Papaz Bilgisayar ${v.i}'${["de", "de", "te"][v.i - 1]} kaldı. Kurtuldun!`,
    "papaz.botTookYours": (v) => `Bilgisayar ${v.by}, senden ${v.card} kartını çekti` +
      (v.paired ? ` ve ${v.rank} çiftini attı.` : "."),
    "papaz.botTookBot": (v) => `Bilgisayar ${v.by}, Bilgisayar ${v.from}'${["den", "den", "ten"][v.from - 1]} bir kart çekti` +
      (v.paired ? ` ve ${v.rank} çiftini attı.` : "."),
    "papaz.youDrew": (v) => `${v.card} çektin` + (v.paired ? " ve çift yaptın." : "."),
    "papaz.pickFrom": (v) => `Sıra sende: Bilgisayar ${v.i}'${["in", "nin", "ün"][v.i - 1]} elinden bir kart seç.`,
    "papaz.drawAria": (v) => `Bilgisayar ${v.i}: ${v.k}. kartı çek`,
    "papaz.pairs": (v) => `Atılan çift: ${v.n}`,
    "papaz.safeShort": "kurtuldu",
    "papaz.youSafe": "Elin bitti, kurtuldun.",
    "papaz.shuffle": "Elimi karıştır",

    // Poker
    "poker.title": "Poker",
    "poker.blurb": "Texas Hold'em, 1-3 bilgisayar rakibe karşı.",
    "poker.rules": [
      "Herkese 2 kapalı kart dağıtılır, ortaya sırayla 3 (flop), 1 (turn) ve 1 (river) kart açılır.",
      "7 karttan en iyi 5'li el kazanır. Her turda çekilebilir, görebilir ya da artırabilirsin.",
      "Eller güçlüden zayıfa: Royal Flush, Sıralı Floş, Kare, Full, Floş, Kent, Üçlü, Döper, Per, Yüksek Kart.",
    ],
    "poker.blinds": (v) => `Körler ${v.a}/${v.b}`,
    "street.preflop": "Flop öncesi", "street.flop": "Flop", "street.turn": "Turn", "street.river": "River", "street.done": "El bitti",
    "hand.0": "Yüksek Kart", "hand.1": "Per", "hand.2": "Döper", "hand.3": "Üçlü", "hand.4": "Kent",
    "hand.5": "Floş", "hand.6": "Full", "hand.7": "Kare", "hand.8": "Sıralı Floş", "hand.royal": "Royal Flush",
    "poker.sb": "Küçük kör", "poker.bb": "Büyük kör",
    "poker.folded": "Çekildi", "poker.checked": "Check",
    "poker.called": (v) => `Gördü ${v.n}`,
    "poker.allIn": (v) => `All-in ${v.n}`,
    "poker.raised": (v) => `Artırdı ${v.n}`,
    "poker.dealer": "Dağıtıcı",
    "poker.out": "Masadan ayrıldı",
    "poker.chips": (v) => `Fiş ${v.n}`,
    "poker.betAmount": (v) => `Bahis ${v.n}`,
    "poker.pot": (v) => `Pot: ${v.n}`,
    "poker.potLabel": "Pot",
    "poker.potN": (v) => `Pot ${v.n}`,
    "poker.won": (v) => {
      const verb = v.names.length > 1 ? "paylaştı" : v.you ? "kazandın" : "kazandı";
      return `${v.names.join(" ve ")} ${verb}: ${v.label} ${v.amount}${v.hand ? ` (${v.hand})` : ""}`;
    },
    "poker.fold": "Çekil",
    "poker.check": "Check",
    "poker.call": (v) => `Gör ${v.n}`,
    "poker.raiseTo": (v) => `Artır: ${v.n}`,
    "poker.halfPot": "½ Pot",
    "poker.potBtn": "Pot",
    "poker.raiseAria": "Artırma miktarı",
    "poker.thinking": "Rakipler düşünüyor...",
    "poker.broke": "Fişin bitti.",
    "poker.cleared": "Tüm rakipleri eledin!",
    "poker.newTable": "Yeni masa",
  };

  const en = {
    "menu.title": "Card Table",
    "menu.subtitle": "Pick a game. Your opponent is the computer.",
    "menu.language": "Language",
    "nav.menu": "← Menu",
    "nav.rules": "Rules",
    "noscript": "This game needs JavaScript.",

    "suit.C": "Clubs", "suit.D": "Diamonds", "suit.H": "Hearts", "suit.S": "Spades",
    "rank.A": "Ace", "rank.J": "Jack", "rank.Q": "Queen", "rank.K": "King",
    "card.name": (v) => `${v.rank} of ${v.suit}`,
    "card.back": "Face-down card",
    "cards.count": (v) => `${v.n} ${v.n === 1 ? "card" : "cards"}`,

    "name.you": "You",
    "name.computer": "Computer",
    "name.cpu": (v) => `Computer ${v.n}`,
    "opponents": (v) => `${v.n} ${v.n === 1 ? "opponent" : "opponents"}`,
    "opponents.aria": "Number of opponents",
    "btn.newGame": "New game",
    "btn.newMatch": "New match",
    "btn.nextHand": "Next hand",
    "btn.restart": "Restart",

    // Pişti
    "pisti.title": "Pişti",
    "pisti.blurb": "Match the top card, score a pişti, race to 101.",
    "pisti.rules": [
      "Players take turns playing one card. Playing the same rank as the top card, or a Jack, takes the whole pile.",
      "Matching a single card on the table is a pişti: 10 points. A Jack on a single Jack scores 20.",
      "Aces and Jacks are worth 1, the 2 of clubs 2, the 10 of diamonds 3. Whoever takes the most cards gets 3.",
      "The first player to reach 101 points wins the match.",
    ],
    "pisti.yourTurn": "Your turn. Pick a card.",
    "pisti.botStarts": "The computer starts.",
    "pisti.jackPisti": "JACK PİŞTİ! +20",
    "pisti.pisti": "PİŞTİ! +10",
    "pisti.took": "took the pile",
    "pisti.captured": (v) => `${v.who}: ${v.label}`,
    "pisti.played": (v) => `${v.who} played ${v.card}`,
    "pisti.youWon": "You won the match!",
    "pisti.botWon": "The computer won the match.",
    "pisti.handOver": "Hand over.",
    "pisti.deck": (v) => `Deck: ${v.n}`,
    "pisti.table": (v) => `On table: ${v.n}`,
    "pisti.target": (v) => `Target: ${v.n}`,
    "pisti.empty": "Empty",
    "pisti.sum.cards": "Cards taken",
    "pisti.sum.points": "Aces, Jacks, 2 of clubs, 10 of diamonds",
    "pisti.sum.majority": "Most cards",
    "pisti.sum.pisti": "Pişti",
    "pisti.sum.hand": "This hand",
    "pisti.sum.total": "Total",

    // Blackjack
    "blackjack.title": "Blackjack",
    "blackjack.blurb": "Beat the dealer without going over 21.",
    "blackjack.rules": [
      "The hand closest to 21 wins; going over 21 loses.",
      "Aces count 1 or 11, face cards count 10.",
      "The dealer stands on 17 and above. A natural 21 on two cards (blackjack) pays 3:2.",
      "On your first two cards you can double your bet and take one card. A pair can be split once.",
    ],
    "blackjack.dealer": "Dealer",
    "blackjack.chips": (v) => `Chips: ${v.n}`,
    "blackjack.pays": "Blackjack pays 3:2",
    "blackjack.stands": "Dealer stands on 17",
    "blackjack.placeBet": "Place your bet and deal.",
    "blackjack.hand": (v) => `Hand ${v.n}`,
    "blackjack.bet": (v) => `Bet ${v.n}`,
    "blackjack.hit": "Hit",
    "blackjack.stand": "Stand",
    "blackjack.double": "Double",
    "blackjack.split": "Split",
    "blackjack.deal": "Deal",
    "blackjack.broke": "You're out of chips.",
    "blackjack.bust": (v) => `Bust, -${v.n}`,
    "blackjack.blackjack": (v) => `Blackjack! +${v.n}`,
    "blackjack.win": (v) => `You win, +${v.n}`,
    "blackjack.push": "Push",
    "blackjack.lose": (v) => `You lose, -${v.n}`,

    // Papaz Kaçtı
    "papaz.title": "Papaz Kaçtı (Old Maid)",
    "papaz.blurb": "Discard pairs and don't get stuck with the King.",
    "papaz.rules": [
      "Three Kings are removed, so one King is left in play. Pairs of the same rank are discarded right away.",
      "On your turn you draw one face-down card from the next player. If it makes a pair, discard it.",
      "Players who run out of cards are safe. Whoever is left holding the King loses.",
    ],
    "papaz.start": "Pairs discarded. Don't get stuck with the King!",
    "papaz.lost": "You're stuck with the King. You lose!",
    "papaz.safe": (v) => `Computer ${v.i} is stuck with the King. You're safe!`,
    "papaz.botTookYours": (v) => `Computer ${v.by} took your ${v.card}` +
      (v.paired ? ` and discarded a pair of ${v.rank}s.` : "."),
    "papaz.botTookBot": (v) => `Computer ${v.by} drew a card from Computer ${v.from}` +
      (v.paired ? ` and discarded a pair of ${v.rank}s.` : "."),
    "papaz.youDrew": (v) => `You drew ${v.card}` + (v.paired ? " and made a pair." : "."),
    "papaz.pickFrom": (v) => `Your turn: pick a card from Computer ${v.i}'s hand.`,
    "papaz.drawAria": (v) => `Draw card ${v.k} from Computer ${v.i}`,
    "papaz.pairs": (v) => `Pairs discarded: ${v.n}`,
    "papaz.safeShort": "safe",
    "papaz.youSafe": "You're out of cards. Safe!",
    "papaz.shuffle": "Shuffle my hand",

    // Poker
    "poker.title": "Poker",
    "poker.blurb": "Texas Hold'em against 1-3 computer opponents.",
    "poker.rules": [
      "Everyone gets 2 private cards. Five community cards follow: 3 (flop), 1 (turn) and 1 (river).",
      "The best 5-card hand out of 7 wins. In each round you can fold, call or raise.",
      "Hands from strongest to weakest: Royal Flush, Straight Flush, Four of a Kind, Full House, Flush, Straight, Three of a Kind, Two Pair, Pair, High Card.",
    ],
    "poker.blinds": (v) => `Blinds ${v.a}/${v.b}`,
    "street.preflop": "Preflop", "street.flop": "Flop", "street.turn": "Turn", "street.river": "River", "street.done": "Hand over",
    "hand.0": "High Card", "hand.1": "Pair", "hand.2": "Two Pair", "hand.3": "Three of a Kind", "hand.4": "Straight",
    "hand.5": "Flush", "hand.6": "Full House", "hand.7": "Four of a Kind", "hand.8": "Straight Flush", "hand.royal": "Royal Flush",
    "poker.sb": "Small blind", "poker.bb": "Big blind",
    "poker.folded": "Folded", "poker.checked": "Check",
    "poker.called": (v) => `Called ${v.n}`,
    "poker.allIn": (v) => `All-in ${v.n}`,
    "poker.raised": (v) => `Raised to ${v.n}`,
    "poker.dealer": "Dealer",
    "poker.out": "Out of the game",
    "poker.chips": (v) => `Chips ${v.n}`,
    "poker.betAmount": (v) => `Bet ${v.n}`,
    "poker.pot": (v) => `Pot: ${v.n}`,
    "poker.potLabel": "Pot",
    "poker.potN": (v) => `Pot ${v.n}`,
    "poker.won": (v) => {
      const verb = v.names.length > 1 ? "split" : v.you ? "win" : "wins";
      return `${v.names.join(" and ")} ${verb} ${v.label} ${v.amount}${v.hand ? ` (${v.hand})` : ""}`;
    },
    "poker.fold": "Fold",
    "poker.check": "Check",
    "poker.call": (v) => `Call ${v.n}`,
    "poker.raiseTo": (v) => `Raise to ${v.n}`,
    "poker.halfPot": "½ Pot",
    "poker.potBtn": "Pot",
    "poker.raiseAria": "Raise amount",
    "poker.thinking": "Opponents are thinking...",
    "poker.broke": "You're out of chips.",
    "poker.cleared": "You knocked out everyone!",
    "poker.newTable": "New table",
  };

  const DICT = { tr, en };
  const LANGS = { tr: "Türkçe", en: "English" };

  // ?lang=en in the address wins, then the saved choice, then the browser language.
  function detect() {
    try {
      const asked = new URLSearchParams(root.location.search).get("lang");
      if (DICT[asked]) return asked;
    } catch (e) { /* not in a browser */ }
    try {
      const saved = root.localStorage.getItem("lang");
      if (DICT[saved]) return saved;
    } catch (e) { /* storage can be blocked */ }
    try {
      return /^tr/i.test(root.navigator.language) ? "tr" : "en";
    } catch (e) {
      return "en";
    }
  }

  let current = detect();

  function t(key, vars) {
    const value = key in DICT[current] ? DICT[current][key] : en[key];
    if (value === undefined) return key;
    if (typeof value === "function") return value(vars || {});
    if (typeof value === "string") return value.replace(/\{(\w+)\}/g, (_, name) => (vars || {})[name]);
    return value;
  }

  function setLang(code) {
    if (!DICT[code]) return;
    current = code;
    try { root.localStorage.setItem("lang", code); } catch (e) { /* ignore */ }
    if (root.document) root.document.documentElement.lang = code;
  }

  const api = { t, setLang, lang: () => current, LANGS, DICT };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.I18n = api;
})(this);
