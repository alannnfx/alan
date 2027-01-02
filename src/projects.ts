export type Card = {
  label: string; title: string; text: string;
  built?: string;                              // optional line on how it was made
  image?: string;                              // optional picture. none = a blue dot pattern
  seed?: number;                               // any number: picks a different dot pattern
  slim?: boolean;                              // a short card without a picture
  buttons: { text: string; url: string }[];    // url "" = the page isn't live yet, the button says so
};
export type Project = { id: string; cards: Card[] };

/**
 * ADD A PROJECT: copy one { id, cards } block, paste it, change the values.
 * id is the link people share: id "robotics" gives alann.site/#robotics (lowercase, dashes, no spaces)
 */
export const PROJECTS: Project[] = [
  {
    id: "games",
    cards: [
      {
        label: "featured game",
        title: "INFERNO: Volcano Escape",
        text: "the mountain is blowing and the last helicopter is half a kilometre away. pick one of four routes and stay ahead of lava bombs, falling trees, rolling boulders and the ash cloud",
        built: "built with opus 5.6 + three.js, zero game engine, 80.1M tokens in 6 hours, with my own launcher",
        image: "https://pbs.twimg.com/amplify_video_thumb/2137782848451133440/img/F4eBcPfp8Za8zYT_.jpg",
        seed: 2.9,
        buttons: [
          { text: "play", url: "https://vexelsgames.com" },
          { text: "watch the build", url: "https://x.com/alannnfx/status/2137784019005898910" },
        ],
      },
      {
        label: "my game platform",
        title: "vexels games",
        text: "vexelsgames.com is my own game platform. free and paid 3D browser games, all built with AI and three.js",
        slim: true,
        buttons: [{ text: "explore vexels games", url: "https://vexelsgames.com" }],
      },
    ],
  },
  {
    id: "aaa-games",
    cards: [
      {
        label: "free guide",
        title: "how i build AAA browser games with Opus 5.6",
        text: "12 GitHub repos, the 14 terms i put in the prompt and the same frame of INFERNO from wireframe to final. point at a repo to see what it does in the game",
        built: "every repo comes with a prompt you can paste into claude code",
        image: "/media/projects/aaa-games.webp",
        seed: 4.7,
        buttons: [
          { text: "open the guide", url: "/aaa-games/" }, // the page lives in public/aaa-games/index.html
          { text: "jump to the repos", url: "/aaa-games/#map" },
        ],
      },
    ],
  },
  {
    id: "robotics",
    cards: [
      {
        label: "free roadmap",
        title: "FREE robotics engineering roadmap for 2027",
        text: "20 open source repos in eight steps, from your first algorithm to a robot arm you print yourself. see what each one leads to and tick it off as you go",
        built: "every step comes with a prompt you can paste into claude code",
        image: "/media/projects/robotics.webp",
        seed: 11.4,
        buttons: [
          { text: "open the roadmap", url: "/robotics/" }, // the page lives in public/robotics/index.html
          { text: "jump to the map", url: "/robotics/#map" },
        ],
      },
    ],
  },
  {
    id: "gpu-engineering",
    cards: [
      {
        label: "free roadmap",
        title: "FREE gpu engineering roadmap for 2027",
        text: "a free path into gpu engineering, one step at a time",
        seed: 6.3,
        buttons: [{ text: "open the roadmap", url: "" }], // put the roadmap's address here when it's live, for example "/gpu/"
      },
    ],
  },
];
