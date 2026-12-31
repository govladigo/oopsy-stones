# Sleeping Stones

A tiny calm game. Stack the stones, breathe, don't let them fall.

**Made for people who help others slow down**: somatic therapists, bodyworkers, massage therapists, breath and yoga teachers. Put your name, your colors and your own words on it, and share it with your clients between sessions.

It is a calm pause, not a treatment. And if you simply like stones, it is for you too.

[Try it with "Your Studio" on it](https://govladigo.github.io/oopsy-stones/) · [Play the original](https://oopsy.world/stones)

![The game with your name under the tower, and a few warm words after a fall](preview.png)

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
   | A few words after a fall, with a link if you like | `boxes` |

3. Save it and put the file on your website. That's all.

No website? Fork this repository, change `index.html` right here, then open **Settings → Pages** and choose the `main` branch. GitHub gives you an address. Or [let us keep it for you](#we-can-do-it-for-you).

For your own picture: 1200 × 630, put it next to the game and write its full address, starting with `https://`. Chats remember the old card for a while, that is normal.

"Send to a friend" makes real links once the game is on a website. Opened from your computer, it only shows what the friend would see.

## Ideas for your words

It is one short thought after a fall, up to 80 letters. Copy a set, change the words, put your own link.

**Somatic therapist**

```js
boxes: [
  { text: "Where in your body do you feel this fall?" },
  { text: "Let your weight drop into the chair." },
  { text: "Notice your breath. No need to change it." },
],
```

**Massage**

```js
boxes: [
  { text: "Drop your shoulders. Now breathe out slowly." },
  { text: "Unclench your jaw. Yes, right now." },
  { text: "Tired back? Come and rest.", button: "Book a visit", url: "https://example.com/book" },
],
```

**Psychologist**

```js
boxes: [
  { text: "It fell. That's all right. You can begin again." },
  { text: "What do you feel right now? Just notice it." },
  { text: "If you want to talk, I'm here.", button: "Write to me", url: "https://example.com/contact" },
],
```

**Yoga or meditation**

```js
boxes: [
  { text: "In for four. Out for six. Once more." },
  { text: "Feel your feet on the floor." },
  { text: "We breathe together on Tuesdays.", button: "Join us", url: "https://example.com/classes" },
],
```

**Cafe or tea shop**

```js
boxes: [
  { text: "Good towers and good tea take time." },
  { text: "Put the kettle on. The stones will wait." },
  { text: "Show us your tower, get 10% off your tea.", button: "Find us", url: "https://example.com" },
],
```

What works: speak to one person, give something first, invite rarely. One link out of three is enough.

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
