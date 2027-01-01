export type Brand = { name: string; line: string; url: string; logo?: { src: string; ratio: number } };

/**
 * WORKED WITH: one card per brand.
 *   line   what you made with them. text in [brackets] is a placeholder: you see it with `npm run dev`,
 *          visitors on the live site don't until you replace it
 *   url    a link to the post or the work. "" means the card has no link yet
 *   logo   official wordmark file. no file = the name in clean type, never a made-up logo
 */
export const BRANDS: Brand[] = [
  { name: "Higgsfield", line: "[what i made with higgsfield]", url: "" },
  { name: "MiniMax", line: "[what i made with minimax]", url: "", logo: { src: "/media/brands/minimax-wordmark.svg", ratio: 114 / 24 } },
  { name: "Dreamina", line: "[what i made with dreamina]", url: "" },
  { name: "CapCut", line: "[what i made with capcut]", url: "", logo: { src: "/media/brands/capcut-wordmark.svg", ratio: 91 / 24 } },
];
