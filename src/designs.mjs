const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const layers = (count) => "<i></i>".repeat(count);
const svg = (view, content, cls = "graphic") =>
  `<svg class="${cls}" viewBox="0 0 ${view}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
const icon = (d, cls = "symbol") => svg("64 64", `<path d="${d}"/>`, cls);
const down = icon("M32 6V55 M9 33L32 56L55 33");
const plus = icon("M32 6V58 M6 32H58");
const file = icon("M14 5H38L51 18V58H14Z M38 5V18H51 M23 32H42 M23 40H38");
const corners = svg("480 240", "<path d='M0 25V0H25M455 0H480V25M480 215V240H455M25 240H0V215'/>", "corners");
const board = [
  "0000011100000",
  "0000011100000",
  "0000011100000",
  "0000011100000",
  "0000011100000",
  "1100011100011",
  "1110011100111",
  "0111011101110",
  "0011111111100",
  "0001111111000",
  "0000111110000",
  "0000011100000",
  "0000001000000",
];
const dots = svg(
  "130 130",
  board
    .map((row, y) =>
      row
        .split("")
        .map((on, x) => `<circle class="led${on}" cx="${5 + 10 * x}" cy="${5 + 10 * y}" r="3.42"/>`)
        .join(""),
    )
    .join(""),
  "matrix",
);
const wave = svg(
  "560 160",
  repeat(21, (i) => {
    const a = i / 20;
    const points = repeat(141, (k) => {
      const t = k / 140;
      const y =
        80 +
        Math.pow(Math.sin(Math.PI * t), 1.25) *
          Math.sin(t * 9.5 + a * 3.4 - 1.6) *
          (52 + 12 * Math.sin(a * Math.PI));
      return (k ? "L" : "M") + k * 4 + " " + y.toFixed(2);
    });
    return `<path opacity="${0.28 + 0.67 * a}" d="${points}"/>`;
  }),
  "wave",
);
const grid = svg(
  "640 290",
  repeat(31, (i) => {
    const x = 20 * i + 20,
      mid = 320 + (x - 320) * 0.28;
    return `<path d="M${x} 12C${x} 146 ${mid} 86 ${mid} 257"/>`;
  }) +
    repeat(19, (i) => {
      const y = 12 + i * 13.6,
        t = i / 18;
      const k = 3 * t * t - 2 * t * t * t,
        dx = 20 + 216 * k;
      const s = 55 * Math.sin(t * Math.PI);
      return `<path d="M${dx} ${y}Q320 ${y + s} ${640 - dx} ${y}"/>`;
    }),
  "funnel",
);
const dial = svg(
  "320 320",
  repeat(100, (i) => {
    const long = i % 5 === 0;
    return `<path transform="rotate(${i * 3.6} 160 160)" d="M160 4v${long ? 17 : 8}" stroke-width="${long ? 2.8 : 1.6}"/>`;
  }),
  "dial",
);
const tracked = (count) => layers(count).replace("<i>", "<i data-track>");
const bars = svg(
  "320 104",
  repeat(80, (i) => {
    const width = [1, 2, 1, 3, 1, 3, 2, 1, 2][(i * i + i * 5 + Math.floor(i / 3)) % 9];
    return `<path d="M${2 + i * 4} 0v104" stroke-width="${width}"/>`;
  }),
  "barcode",
);
const letters = Array.from("Paste here", (letter) => `<b>${letter === " " ? "&nbsp;" : letter}</b>`).join("");

export const designs = [
  { id: "01", name: "Margin", art: corners + down },
  { id: "02", name: "Stack", art: layers(3) + plus },
  { id: "03", name: "Orbit", art: layers(4) + down },
  { id: "04", name: "Key", art: layers(1) + icon("M55 11V33Q55 39 49 39H10 M26 23L10 39L26 55") },
  { id: "05", name: "Shift", art: layers(1) + down },
  { id: "06", name: "Matrix", art: dots },
  { id: "07", name: "Pocket", art: layers(4) + down },
  { id: "08", name: "Focus", art: corners + layers(2) + plus },
  { id: "10", name: "Slot", art: layers(2) + file },
  { id: "11", name: "Wave", art: wave },
  {
    id: "12",
    name: "Loop",
    art:
      svg(
        "480 208",
        '<ellipse cx="240" cy="104" rx="240" ry="102"/><ellipse cx="240" cy="104" rx="240" ry="102" transform="rotate(-7 240 104)"/>',
      ) + icon("M48 4V26Q48 48 26 48H9 M24 33L9 48L24 63"),
  },
  { id: "13", name: "Rail", art: layers(2) + down },
  { id: "14", name: "Console", art: icon("M13 10L39 32L13 54") + layers(2) },
  { id: "15", name: "Fold", art: layers(2) + down },
  { id: "16", name: "Alloy", art: layers(3) + down },
  { id: "17", name: "Ticket", art: layers(3) + icon("M32 4V47 M14 29L32 47L50 29 M10 58H54") },
  { id: "18", name: "Gravity", art: grid + layers(2) },
  {
    id: "19",
    name: "Line",
    art: svg("480 160", '<rect pathLength="1" x="0" y="0" width="480" height="160" rx="30"/>') + down,
  },
  { id: "20", name: "Flip", art: layers(4) },
  { id: "21", name: "Echo", art: layers(10) + icon("M10 15L32 37L54 15M10 32L32 54L54 32") },
  { id: "22", name: "Dial", art: dial + layers(2) + icon("M19 24L32 38L45 24Z") },
  {
    id: "23",
    name: "Braces",
    art: svg(
      "450 152",
      "<path d='M48 2Q17 2 24 45Q29 76 1 76Q29 76 24 107Q17 150 48 150'/><path d='M402 2Q433 2 426 45Q421 76 449 76Q421 76 426 107Q433 150 402 150'/>",
    ),
  },
  { id: "25", name: "Press", art: layers(1) + plus + down.replace("symbol", "arrow") },
  { id: "26", name: "Shortcut", art: layers(2) },
  { id: "27", name: "Scan", art: tracked(1) + bars },
  { id: "28", name: "Vinyl", art: tracked(3) },
  { id: "29", name: "Postmark", art: layers(2) + icon("M14 7H50V56H14Z M23 19H41 M23 28H37") },
  { id: "30", name: "Iris", art: tracked(8) + plus },
  { id: "31", name: "Swatches", art: tracked(6) },
  { id: "32", name: "Typeset", art: tracked(1) + "<span>" + letters + "</span>" },
  { id: "33", name: "Layers", art: tracked(3) + down },
  { id: "34", name: "Pulse", art: tracked(41) },
  { id: "35", name: "Zip", art: layers(3) },
];
