/** One post card. views and image are optional: leave them out and the card still looks right. */
export type Post = { url: string; date: string; text: string; image?: string; views?: number };

/**
 * ADD A POST: copy one line, paste it at the top, change the values. That's it.
 *   url    link to the post on X
 *   date   "2027-01-31" (the newest date always shows first, whatever the order here)
 *   text   what the post says, one or two short lines
 *   image  optional. put the file in public/media/posts/ and write "/media/posts/name.webp"
 *   views  optional. a plain number, no commas
 */
export const POSTS: Post[] = [
  { url: "https://x.com/alannnfx/status/2126179965033222617", date: "2026-11-27", text: "deepseek and glm models through a single api, pay only for what you use", image: "/media/posts/lutheos.webp", views: 10362 },
  { url: "https://x.com/alannnfx/status/2126009511165247867", date: "2026-11-26", text: "run kimi k3.1 pro, deepseek and glm with 1M context through one api", views: 8200 },
  { url: "https://x.com/alannnfx/status/2112951299256058135", date: "2026-10-21", text: "a 40B coding model that runs on your macbook, your code stays on your machine", image: "/media/posts/recursive.webp", views: 3038 },
  { url: "https://x.com/alannnfx/status/2112589160079048790", date: "2026-10-20", text: "AI design that uses your real logo, fonts and brand colors", image: "/media/posts/vyb.webp", views: 3267 },
  { url: "https://x.com/alannnfx/status/2112570772141359576", date: "2026-10-20", text: "finally, a home robot with some personality", image: "/media/posts/tuesdaylabs.webp", views: 5591 },
  { url: "https://x.com/alannnfx/status/2112247702872641680", date: "2026-10-19", text: "SKY-001 turns ideas into complex 3D designs for CAD and BIM", image: "/media/posts/skyfall.webp", views: 4779 },
  { url: "https://x.com/alannnfx/status/2111147100969042319", date: "2026-10-16", text: "Glimpse reasons through images and videos, not just text", image: "/media/posts/elorian.webp", views: 4765 },
  { url: "https://x.com/alannnfx/status/2110938942635925668", date: "2026-10-16", text: "pick a real photo, change the light, keep editing until it looks right", image: "/media/posts/envato.webp", views: 4575 },
];
