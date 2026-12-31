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

  // A few words after a fall: up to 80 letters. button and url together, or neither of them.
  // Write  boxes: []  and there will be no words at all.
  boxes: [
    { text: "Drop your shoulders. Now breathe out slowly." },
    { text: "Tired head? Come and rest.", button: "Book a visit", url: "https://example.com/book" },
    { text: "Look away from the screen for a moment. Find something green." },
  ],
  every: 3,                           // words after every third fall. 1 = after each one

  credit: true,                       // the tiny line at the bottom, "© Oopsy World · open source". Keep it if you like the game
};
// =================== END OF SETTINGS =====================
