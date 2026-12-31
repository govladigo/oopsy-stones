# Sleeping Stones

A tiny calm game. Stack the stones, breathe, don't let them fall.

**Made for people who help others slow down**: somatic therapists, bodyworkers, massage therapists, breath and yoga teachers. Put your name, your colors and your own words on it, and share it with your clients between sessions.

It is a calm pause, not a treatment. And if you simply like stones, it is for you too.

[Try it with "Your Studio" on it](https://govladigo.github.io/oopsy-stones/) · [Play the original](https://oopsy.world/stones)

![The game with your name under the tower, a few warm words after a fall, and a gift on the third game](preview.png)

- One file. No sign-up, no ads, no tracking: your copy sends nothing anywhere
- Phone and computer
- 96 different stones, real physics, a background that breathes: in 4, out 6
- "Send" gives a friend your tower and the same stones

| | Do it yourself | We do it for you |
|---|---|---|
| **Your version** | change a few words in one file, free | your name, colors, words, even your own stones |
| **A place for it** | your website or GitHub Pages, free | `oopsy.world/stones/yourstudio` |

## Make your own, no coding

1. Download `index.html` and open it in any text editor.
2. At the very top there are two blocks. Change the words, leave the rest as it is.

   **How your link looks in a chat**

   | What | Where |
   |---|---|
   | The bold line in Telegram, WhatsApp and others | `title` |
   | The words under it | `description` |
   | The picture. Ours works for everybody, you can leave it | `og:image` |

   **Your settings**

   | What | Where |
   |---|---|
   | Your name under the tower | `name` |
   | Your site | `link` |
   | Background colors | `colors` |
   | The big stone at the bottom | `stone` |
   | Your kind words after a game | `words` |
   | One gift with a button | `gift` |

3. Save it and put the file on your website. That's all.

No website? Fork this repository, change `index.html` right here, then open **Settings → Pages** and choose the `main` branch. GitHub gives you an address. Or [let us keep it for you](#we-can-do-it-for-you).

For your own picture: 1200 × 630, put it next to the game and write its full address, starting with `https://`. Chats remember the old card for a while, that is normal.

"Send to a friend" makes real links once the game is on a website. Opened from your computer, it only shows what the friend would see.

## Add your own words, and one gift

**Words.** Write as many kind wishes and small tips as you like, up to 80 letters each. When the stones fall, one of them appears softly over the tower. Next time comes the next one, even if it is tomorrow.

**A gift.** One line with a button: a discount, a breathing audio, a free first visit. You decide how often it appears.

**We suggest:** 10 to 15 wishes, and the gift on every third game.

```js
words: [
  "Drop your shoulders. Now breathe out slowly.",
  "Look away from the screen. Find something green.",
],
gift: {
  text: "You found it! A small gift from me.",
  button: "Open",
  url: "https://example.com/gift",
  every: 3,
},
```

Then tell your people:

> I hid a small gift in this game. Play three times and you'll find it 🪨

Good to know:

- If you change `every`, change the number in your message too.
- Games are counted on the player's phone, even if they come back another day. Nothing is sent to anyone.
- A gift once found stays in the (i) window, so nobody loses it.
- Make it a real gift, not only "book a visit". People feel the difference.
- Anyone can look inside the file, so use one common discount code, not personal ones.

### Ideas to copy

**Somatic therapist**

```js
words: [
  "Where in your body do you feel this fall?",
  "Let your weight drop into the chair.",
  "Notice your breath. No need to change it.",
],
gift: { text: "A five minute body scan, for you.", button: "Listen", url: "https://example.com/audio", every: 3 },
```

**Massage**

```js
words: [
  "Drop your shoulders. Now breathe out slowly.",
  "Unclench your jaw. Yes, right now.",
  "Turn your head slowly, left and right.",
],
gift: { text: "You found it! 10% off your next visit, code STONES.", button: "Book a visit", url: "https://example.com/book", every: 3 },
```

**Psychologist**

```js
words: [
  "It fell. That's all right. You can begin again.",
  "What do you feel right now? Just notice it.",
  "You don't have to hurry. Nobody is counting.",
],
gift: { text: "A small page of questions for a quiet evening.", button: "Open", url: "https://example.com/questions", every: 3 },
```

**Yoga or meditation**

```js
words: [
  "In for four. Out for six. Once more.",
  "Feel your feet on the floor.",
  "Put a hand on your belly. Feel it move.",
],
gift: { text: "Your first class is on me.", button: "Join us", url: "https://example.com/classes", every: 3 },
```

**Cafe or tea shop**

```js
words: [
  "Good towers and good tea take time.",
  "Put the kettle on. The stones will wait.",
],
gift: { text: "Show us this screen, get 10% off your tea.", button: "Find us", url: "https://example.com", every: 3 },
```

A small series works well too: "10 tips for your neck", one after each game.

## We can do it for you

**Make it.** Your name, your colors, your background, even your own stones. You get one file that works on any website.

**Keep it.** No website, or no wish to deal with one? Your game can live with us, at an address like `oopsy.world/stones/yourstudio`. You get a link to send to your clients, we look after the rest.

Tell us what you do and what you would like your people to read when the stones fall.

Write to Vlad: [Threads @tabatastyle](https://www.threads.com/@tabatastyle) or [Telegram @touchbyvlad](https://t.me/touchbyvlad)

## For developers

Change `settings.js`, `card.html` or anything in `src/`, then run `python build.py`. There is nothing to install.

| File | What is inside |
|---|---|
| `src/core.js` | stones and physics |
| `src/ui.js` | everything on the screen, touch, sound |
| `src/air.js` | backgrounds |

Checks (Node): `node tests/bot.js 200` difficulty, `node tests/back.js` the Back button, `node tests/lines.js` drawing, `node tests/sound.js` knocks.

The forms and the order of the stones are part of every link sent to a friend. If you change them, old links will show another tower.

## License

MIT: use it, change it, sell it.

- **Please keep** the copyright note: the `LICENSE` file, and the few lines at the top of `index.html`. This is the only condition.
- **Nice, but up to you:** the tiny line "© Oopsy World · open source" at the bottom of the game. `credit: false` takes it away. If you leave it, thank you, it helps us make the next one.

The name Oopsy World and its logo are ours, please use your own.
Inside: [planck.js](https://github.com/piqnt/planck.js) (MIT) and a part of the [Poppins](https://github.com/itfoundry/Poppins) font (SIL OFL). Their licenses are in `licenses/`.
