// ===================== YOUR SETTINGS =====================
// Change the words between the quotes. Everything else works by itself.
window.MY = {
  name: "Your Studio",                // stands under the tower and gets into every screenshot
  link: "https://example.com",        // your site, opens from the (i) window. "" = no link

  // Your colors, only like "#AABBCC". Write  colors: null  to keep our three backgrounds.
  colors: {
    background: "#F3EEE6",
    spots: ["#DCE5D3", "#F0D9CC", "#DCDDEB"],   // soft shapes that breathe, up to three
  },

  stone: "#A9B0A4",                   // the big stone at the bottom, the one that carries the whole tower

  // Your kind words after a game. As many lines as you like, up to 80 letters each.
  // They come one by one, and tomorrow they go on from the same place.
  words: [
    "Drop your shoulders. Now breathe out slowly.",
    "Look away from the screen. Find something green.",
    "It fell. That's all right. You can begin again.",
    "Unclench your jaw. Yes, right now.",
    "Put a hand on your belly. Feel it move.",
    "Feel your feet on the floor.",
    "You don't have to hurry. Nobody is counting.",
    "Take a sip of water. The stones will wait.",
  ],

  // One gift with a button: a discount, a breathing audio, a free first visit.
  // No gift? Write  gift: null
  gift: {
    text: "You found it! Your own gift could be here.",
    button: "Put yours",
    url: "https://github.com/govladigo/oopsy-stones#add-your-own-words-and-one-gift",
    every: 3,                         // on every third game. You decide how often, 1 = after each one
  },

  credit: true,                       // the tiny line at the bottom, "© Oopsy World · open source". Keep it if you like the game
};
// =================== END OF SETTINGS =====================
