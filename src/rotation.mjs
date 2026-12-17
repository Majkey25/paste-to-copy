const favorites = new Set([
  "01",
  "02",
  "04",
  "08",
  "10",
  "11",
  "13",
  "14",
  "15",
  "17",
  "19",
  "20",
  "22",
  "23",
  "25",
]);

// Stable design IDs keep the odds independent of display order or gaps in the catalog.
export function chooseDesign(ids, random = Math.random) {
  const tickets = ids.flatMap((id) => (favorites.has(id) ? Array(5).fill(id) : [id]));
  return tickets[Math.floor(random() * tickets.length)];
}
