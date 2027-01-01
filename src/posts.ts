/** One post card. image, views and type are optional: leave them out and the card still looks right. */
export type Post = { url: string; date: string; text: string; image?: string; views?: string; type?: "video" | "images" };

/**
 * ADD A POST: copy one line, paste it at the top, change the values. The order here is the order on the site.
 *   url    link to the post on X
 *   date   "jan 31, 2027"
 *   text   what the post says. the card shows two lines
 *   image  right-click the picture on X, copy its address
 *   views  "2,352"
 *   type   "video" puts a play icon on the picture
 */
export const POSTS: Post[] = [
  { url: "https://x.com/alannnfx/status/2138940187912925584", date: "jan 1, 2027", text: "everyone wants to make 3D anime in 2027, nobody wants to learn Blender. so make claude code do it: 19 GitHub repos for every stage", image: "https://pbs.twimg.com/amplify_video_thumb/2138940058879270912/img/v2-MfI2lHwus1BlW.jpg", views: "694", type: "video" },
  { url: "https://x.com/alannnfx/status/2138911176423821784", date: "jan 1, 2027", text: "i am begging you to learn these 20 robotics concepts in 2027", image: "https://pbs.twimg.com/media/Ha7v55ZaQAAd3c8.jpg", views: "756", type: "images" },
  { url: "https://x.com/alannnfx/status/2138575765340058053", date: "dec 31, 2026", text: "steal this ai animation factory before everyone knows about it. opus 5.6 + kling 4.5 + nano banana 3 + higgsfield mcp", image: "https://pbs.twimg.com/media/Ha2_UN8aIAAdxmL.jpg", views: "2,352", type: "images" },
];
