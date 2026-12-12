// Tiles in the local four-column Fluent Emoji sprite, in reading order.
const tiles = ["general", "rate", "describe", "confess", "ship", "surgery", "savage", "db", "gbas", "crush", "heart", "bolt"];

export function stickerTile(name: string) {
  const index = Math.max(0, tiles.indexOf(name));
  return { column: index % 4, row: Math.floor(index / 4) };
}
