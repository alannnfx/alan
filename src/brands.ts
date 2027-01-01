/** mark and wordmark are official files in public/logos. No file = the name in clean type, never a made-up logo. */
export type Brand = { name: string; line: string; url: string; mark?: string; wordmark?: { src: string; ratio: number } };

/**
 * WORKED WITH: one card per brand.
 *   line   what you made with them. text in [brackets] is a placeholder: you see it with `npm run dev`,
 *          visitors on the live site don't until you replace it
 *   url    a link to the post or the work. "" means the card has no link yet
 */
export const BRANDS: Brand[] = [
  { name: "Higgsfield", line: "[what i made with higgsfield]", url: "", mark: "/logos/higgsfield.svg" },
  { name: "MiniMax", line: "[what i made with minimax]", url: "", mark: "/logos/minimax.svg", wordmark: { src: "/logos/minimax-wordmark.svg", ratio: 114 / 24 } },
  { name: "Dreamina", line: "[what i made with dreamina]", url: "" }, // no official file found: add mark: "/logos/dreamina.svg" when you have it
  { name: "CapCut", line: "[what i made with capcut]", url: "", mark: "/logos/capcut.svg", wordmark: { src: "/logos/capcut-wordmark.svg", ratio: 91 / 24 } },
];
