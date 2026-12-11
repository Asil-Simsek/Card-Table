# Card Table

**English** | [Türkçe](README.tr.md)

Four card games you play against the computer: **Pishti**, **Poker (Texas Hold'em)**, **Papaz Kaçtı (Old Maid)** and **Blackjack**.
The whole game is available in English and Turkish. Use the language buttons on the menu.

![Menu](docs/menu.png)

## Run it

Open `index.html` in a browser. No install, server or internet connection needed.

The language is picked from your browser the first time, then remembered. You can also force it with `index.html?lang=en` or `index.html?lang=tr`.

## Screenshots

| Pishti | Poker |
| --- | --- |
| ![Pishti](docs/pisti.png) | ![Poker](docs/poker.png) |

| Blackjack | Papaz Kaçtı (Old Maid) |
| --- | --- |
| ![Blackjack](docs/blackjack.png) | ![Papaz Kaçtı](docs/papaz.png) |

## House rules

- **Pishti:** 2 players, first to 101 points. A pishti (matching a single card) scores 10, a Jack on a single Jack scores 20.
- **Poker:** no-limit Texas Hold'em, blinds 10/20, everyone starts with 1000 chips, 1-3 opponents, side pots supported.
- **Papaz Kaçtı (Old Maid):** a single King stays in play, any two cards of the same rank make a pair, 1-3 opponents. Whoever is left with the King loses.
- **Blackjack:** 4 decks, the dealer stands on 17, blackjack pays 3:2, double down and one split are allowed. No insurance.

Chips and scores reset when you leave a game.

## Project structure

```
index.html
css/style.css
js/
  i18n.js         English and Turkish texts, language switch
  cards.js        deck and card images
  ui.js, app.js   shared UI helpers and the menu
  rules/          game rules and the computer player (no UI code)
  games/          the screen of each game
tests/            rule tests
docs/             screenshots
backDeck/ Background/ Clubs/ Diomands/ Hearths/ Spades/   card images
```

It is plain HTML, CSS and JavaScript with no build step. The rules in `js/rules/` know nothing about the screen or the language, so they can be tested on their own.

## Tests

With Node 18 or newer:

```
node --test tests/rules.test.js
```

## Adding a language

All texts live in `js/i18n.js`. Copy the `en` block, translate it, add the language to `LANGS`, and it shows up on the menu.
