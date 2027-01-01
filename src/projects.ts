export type Project = { id: string; title: string; text: string; button: string; url: string; seed: number };

/**
 * ADD A PROJECT: copy one { ... } block, paste it below, change the values.
 *   id      the link people share: id "robotics" gives alann.site/#robotics (lowercase, dashes, no spaces)
 *   title, text, button   the words on the page
 *   url     where the button goes. leave it "" while the page isn't live: the button then says it's coming soon
 *   seed    any number. it picks a different blue dot pattern for each project
 */
export const PROJECTS: Project[] = [
  {
    id: "gpu-engineering",
    title: "FREE gpu engineering roadmap for 2027",
    text: "a free path into gpu engineering, one step at a time",
    button: "open the roadmap",
    url: "", // the roadmap page isn't live yet: put its address here, for example "/gpu/"
    seed: 6.3,
  },
];
