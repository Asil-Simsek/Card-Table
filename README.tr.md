# Kart Masası

[English](README.md) | **Türkçe**

Bilgisayara karşı oynanan dört kart oyunu: **Pişti**, **Poker (Texas Hold'em)**, **Papaz Kaçtı (Old Maid)** ve **Blackjack**.
Oyun baştan sona Türkçe ve İngilizce kullanılabilir. Menüdeki dil düğmelerini kullan.

![Menü](docs/menu.png)

## Çalıştırma

`index.html` dosyasını tarayıcıda aç. Kurulum, sunucu ya da internet gerekmez.

Dil ilk açılışta tarayıcından seçilir, sonra hatırlanır. `index.html?lang=tr` ya da `index.html?lang=en` ile zorlayabilirsin.

## Ekran görüntüleri

Ekran görüntüleri İngilizce arayüzle alındı. Oyunlar:

| Pişti | Poker |
| --- | --- |
| ![Pişti](docs/pisti.png) | ![Poker](docs/poker.png) |

| Blackjack | Papaz Kaçtı |
| --- | --- |
| ![Blackjack](docs/blackjack.png) | ![Papaz Kaçtı](docs/papaz.png) |

## Kural tercihleri

- **Pişti:** 2 kişi, 101 puana. Pişti 10, vale üstüne vale 20.
- **Poker:** limitsiz Texas Hold'em, körler 10/20, herkes 1000 fişle başlar, 1-3 rakip, yan potlar var.
- **Papaz Kaçtı:** tek papaz kalır, aynı sayıdaki iki kart çift sayılır, 1-3 rakip. Papaz elinde kalan kaybeder.
- **Blackjack:** 4 deste, krupiye 17'de kalır, Blackjack 3:2, ikiye katlama ve bir kez bölme. Sigorta yok.

Fişler ve puanlar oyundan çıkınca sıfırlanır.

## Yapı

```
index.html
css/style.css
js/
  i18n.js         Türkçe ve İngilizce metinler, dil değiştirme
  cards.js        deste ve kart görselleri
  ui.js, app.js   ortak arayüz ve menü
  rules/          oyun kuralları ve bilgisayar oyuncu (arayüzden bağımsız)
  games/          her oyunun ekranı
tests/            kural testleri
docs/             ekran görüntüleri
backDeck/ Background/ Clubs/ Diomands/ Hearths/ Spades/   kart görselleri
```

Saf HTML, CSS ve JavaScript; derleme adımı yok. `js/rules/` içindeki kurallar ekranı ve dili bilmez, bu yüzden tek başına test edilebilir.

## Test

Node 18 veya üzeriyle:

```
node --test tests/rules.test.js
```

## Yeni dil eklemek

Tüm metinler `js/i18n.js` içinde. `en` bloğunu kopyala, çevir, dili `LANGS` listesine ekle; menüde görünür.
