// What the Excel sheet can't express, kept by sku so re-importing never loses it.
// Merged over src/data/products.generated.json by src/data/products.js (anything here wins).
//
// slug:        pins the product link (/product/<slug>). The 14 launch products keep their existing links;
//              new products don't need one (the import builds it from the English name).
// dressAnchor: where the piece sits on Dudu in "لبّس دودو" (/dress-dudu). A product without one simply
//              isn't offered in the game.
//   slot: "top" | "bottom" | "full"; x, y = centre of the piece in % of Dudu's canvas (830 x 1085);
//   width = piece width in % of the canvas width; rotate in degrees; hands / feet = where Dudu's paws show.
//   Tune them with the editor: npm run dev → /dress-dudu?edit=1, then paste the result here.
// homeSection: "clothesline" | "wardrobe" | null — only if it must differ from the sheet's home_section column.
export const productOverrides = {
  "snowsuit-floral-bunny": {
    slug: "snowsuit-floral-bunny",
    dressAnchor: { slot: "full", x: 49, y: 65, width: 70, rotate: 0,
      hands: [[4, 58], [96, 58]], feet: [[31, 99], [68, 99]] },
  },
  "romper-floral-pink": {
    slug: "romper-floral-pink",
    dressAnchor: { slot: "full", x: 49, y: 67, width: 80, rotate: 0 },
  },
  "romper-gray-sailor": {
    slug: "romper-gray-sailor",
    dressAnchor: { slot: "full", x: 50, y: 70, width: 86, rotate: 0,
      hands: [[3, 55], [97, 55]], feet: [[29, 100], [71, 100]] },
  },
  "set-pastel-quilted": {
    slug: "set-pastel-quilted",
    dressAnchor: { slot: "full", x: 49, y: 70, width: 76, rotate: 0,
      hands: [[3, 60], [97, 59]], feet: [[30, 98], [66, 98]] },
  },
  "jacket-cream-bear": {
    slug: "jacket-cream-bear",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[6, 84], [94, 84]] },
  },
  "jacket-pink-bear": {
    slug: "jacket-pink-bear",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[6, 84], [94, 84]] },
  },
  "jacket-beige-quilted": {
    slug: "jacket-beige-quilted",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[5, 88], [95, 88]] },
  },
  "jacket-gray-quilted": {
    slug: "jacket-gray-quilted",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[5, 88], [95, 88]] },
  },
  "pants-denim-cargo": {
    slug: "pants-denim-cargo",
    dressAnchor: { slot: "bottom", x: 48, y: 74, width: 56, rotate: 0,
      feet: [[22, 98], [78, 98]] },
  },
  "jacket-black-leather": {
    slug: "jacket-black-leather",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[8, 97], [92, 97]] },
  },
  "jacket-brown-leather": {
    slug: "jacket-brown-leather",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[8, 97], [92, 97]] },
  },
  "jacket-brown-shearling": {
    slug: "jacket-brown-shearling",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[6, 88], [94, 88]] },
  },
  "jacket-navy-shearling": {
    slug: "jacket-navy-shearling",
    dressAnchor: { slot: "top", x: 50, y: 70, width: 90, rotate: 0,
      hands: [[6, 88], [94, 88]] },
  },
  "jacket-leopard-moto": {
    slug: "jacket-leopard-moto",
    dressAnchor: { slot: "top", x: 50, y: 69, width: 94, rotate: 0,
      hands: [[5, 90], [95, 90]] },
  },
};
