// The four crossings of the night ferry, easiest first.
// Each difference is a circle in the 560x400 picture space plus the line the
// game speaks when a player finds it. scenes.js paints the two versions of
// every circle; nothing here knows how they are drawn.

export const PANEL_WIDTH = 560;
export const PANEL_HEIGHT = 400;

export const LEVELS = [
  {
    id: "departure-pier",
    name: "Departure Pier",
    brief: "Dusk at Pier 9. The ferry is loading, the lamps are lit, and seven details already disagree.",
    seconds: 180,
    hints: 3,
    differences: [
      { id: "moon", x: 488, y: 54, r: 31, label: "The moon slipped from crescent to full." },
      { id: "pier-sign", x: 76, y: 126, r: 30, label: "The pier sign renumbered itself." },
      { id: "gull", x: 196, y: 72, r: 26, label: "One gull quietly left the sky." },
      { id: "funnel-band", x: 352, y: 166, r: 27, label: "The funnel band changed its paint." },
      { id: "lamp", x: 46, y: 226, r: 25, label: "The harbour lamp went out." },
      { id: "hat", x: 232, y: 290, r: 25, label: "A passenger lost her hat." },
      { id: "crate-mark", x: 116, y: 338, r: 27, label: "The crate stencil is a different mark." },
    ],
  },
  {
    id: "open-water",
    name: "Open Water",
    brief: "Midnight, far from shore. String lights, a whale for company, and eight changes hiding in the dark.",
    seconds: 210,
    hints: 3,
    differences: [
      { id: "constellation", x: 118, y: 64, r: 27, label: "A star joined the little constellation." },
      { id: "smoke", x: 298, y: 80, r: 30, label: "The funnel puffed one cloud too many." },
      { id: "flag", x: 414, y: 122, r: 25, label: "The stern flag swapped its colours." },
      { id: "string-bulb", x: 283, y: 166, r: 24, label: "One string-light bulb burns a different colour." },
      { id: "far-ship", x: 84, y: 198, r: 27, label: "The far ship raised a second sail." },
      { id: "curtain", x: 262, y: 238, r: 24, label: "A cabin curtain was drawn." },
      { id: "life-ring", x: 400, y: 264, r: 25, label: "The life ring lost a stripe." },
      { id: "whale", x: 474, y: 320, r: 29, label: "Something large waved a tail." },
    ],
  },
  {
    id: "foggy-channel",
    name: "Foggy Channel",
    brief: "Fog, rocks and channel buoys. Nine small lies, and the mist is not helping you.",
    seconds: 240,
    hints: 3,
    differences: [
      { id: "beam", x: 468, y: 104, r: 32, label: "The lighthouse beam swung the other way." },
      { id: "far-sail", x: 72, y: 224, r: 27, label: "The little sailboat changed its sail." },
      { id: "mast-light", x: 354, y: 148, r: 23, label: "The mast light changed colour." },
      { id: "sign-arrow", x: 148, y: 214, r: 26, label: "The channel sign points the other way." },
      { id: "lit-window", x: 322, y: 242, r: 23, label: "One more cabin window is lit." },
      { id: "umbrella", x: 216, y: 284, r: 26, label: "Her umbrella is not the same umbrella." },
      { id: "rock-gull", x: 254, y: 314, r: 24, label: "A gull was sitting on that rock. Was." },
      { id: "red-buoy", x: 92, y: 324, r: 25, label: "The red buoy lost its white band." },
      { id: "green-buoy", x: 438, y: 308, r: 24, label: "The green buoy's lamp went dark." },
    ],
  },
  {
    id: "arrival-harbour",
    name: "Arrival Harbour",
    brief: "First light and home. Bunting, market stalls, a harbour cat — and ten last differences.",
    seconds: 270,
    hints: 3,
    differences: [
      { id: "birds", x: 116, y: 68, r: 27, label: "One dawn bird peeled away from the flock." },
      { id: "clock", x: 452, y: 132, r: 26, label: "The tower clock tells a different time." },
      { id: "bunting", x: 181, y: 140, r: 23, label: "A bunting flag changed colour." },
      { id: "ferry-flag", x: 272, y: 145, r: 23, label: "The ferry flies a different flag now." },
      { id: "flower-box", x: 409, y: 212, r: 21, label: "The window box bloomed a new colour." },
      { id: "cafe-sign", x: 433, y: 249, r: 21, label: "The café sign lost a letter's glow." },
      { id: "lamp-pair", x: 512, y: 228, r: 23, label: "One of the twin lamps is still asleep." },
      { id: "awning", x: 114, y: 254, r: 26, label: "The market awning restriped itself." },
      { id: "cat", x: 116, y: 318, r: 25, label: "The harbour cat's tail tells another story." },
      { id: "crate-label", x: 468, y: 342, r: 25, label: "The last crate is labelled for elsewhere." },
    ],
  },
];
