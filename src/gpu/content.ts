/**
 * /gpu/: every string on the roadmap page. Same voice as src/content.ts: lowercase line starts, short lines,
 * no full stops at line ends, no hype words.
 * Every fact here was checked against the sources linked on the page, and every link was opened, on 1 Jan 2027.
 * The demos are simplified models: the numbers in them come from the formulas in figures.tsx, not from a real chip.
 */
export type Link = { name: string; from: string; why: string; href: string };
export type Stage = {
  id: string; n: number; title: string; line: string;
  layout: "left" | "right" | "wide"; // where the demo sits on a desktop screen
  learn: string[];
  build: { title: string; steps: string[]; done: string };
  links: Link[];
};

export const hero = {
  title: ["gpu engineering,", "from zero"],
  sub: "a free roadmap in eight stages. each one has a demo to play with, one small thing to build and free places to learn it",
  cta: "start at stage 1",
  lanesLabel: "how many lanes draw the word",
  again: "run it again",
  model: "simplified model: each dot is one small job, each lane finishes one dot per step",
};

export const start = {
  label: "before you start",
  title: "no gpu? start anyway",
  body: "you need basic python or c, and a computer with a browser. that's the whole list",
  ways: [
    { name: "your browser", text: "webgpu runs gpu code from a web page, in current chrome, edge, firefox and safari", href: "https://web.dev/blog/webgpu-supported-major-browsers", cta: "see which versions" },
    { name: "google colab", text: "a notebook that can lend you a gpu for free. access isn't guaranteed and has limits", href: "https://research.google.com/colaboratory/faq.html", cta: "read the limits" },
    { name: "an amd card", text: "HIP is amd's way to write kernels in c++, and it's kept close to cuda", href: "https://rocm.docs.amd.com/projects/HIP/en/", cta: "open the HIP docs" },
  ],
};

export const route = { label: "the route", title: ["eight stages,", "eight small builds"] };

export const stages: Stage[] = [
  {
    id: "parallel", n: 1, title: "think in parallel", layout: "left",
    line: "before any gpu code, learn which work can be split and which can't",
    learn: [
      "why the part you can't split sets the limit",
      "what goes wrong when two threads touch the same number",
      "one job done fast vs many jobs done at once",
    ],
    build: {
      title: "split one big sum across your cpu cores",
      steps: ["add up 100 million numbers on one core", "do it again on 2, 4 and 8 cores", "plot the speedup next to what this demo predicts"],
      done: "you can say why 8 cores didn't give you 8x",
    },
    links: [
      { name: "introduction to parallel computing", from: "lawrence livermore national lab", why: "the clearest place to start, one long page", href: "https://hpc.llnl.gov/training/tutorials/introduction-parallel-computing-tutorial" },
      { name: "CS149 lecture slides", from: "stanford", why: "the full course on parallel computing", href: "https://gfxcourses.stanford.edu/cs149/fall25/lecture" },
    ],
  },
  {
    id: "chip", n: 2, title: "see inside the chip", layout: "wide",
    line: "a gpu spends its space on thousands of simple lanes instead of a few very fast cores",
    learn: [
      "warp: 32 threads that run the same instruction together",
      "block and grid: how warps are grouped and handed out",
      "branches: lanes that don't take a path sit out while the others run it",
    ],
    build: {
      title: "draw a one page map of your own gpu",
      steps: ["find its streaming multiprocessors, memory size and bandwidth", "draw where a thread, a warp, a block and a grid live on it", "no gpu? run nvidia-smi in colab and map the one you get"],
      done: "you can explain warp, block and grid without your notes",
    },
    links: [
      { name: "cuda programming model", from: "nvidia docs", why: "the official words for all of this", href: "https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html" },
      { name: "gpu glossary", from: "modal", why: "short pages to look up one term at a time", href: "https://modal.com/gpu-glossary" },
      { name: "gpu architecture and cuda", from: "stanford CS149", why: "slides with drawings of the hardware", href: "https://gfxcourses.stanford.edu/cs149/fall23/lecture/gpucuda/" },
    ],
  },
  {
    id: "kernel", n: 3, title: "write a first kernel", layout: "right",
    line: "a kernel is one small function that thousands of threads run, each with its own index",
    learn: [
      "turning a thread's place in its block into an array index",
      "what runs on the cpu and what runs on the gpu",
      "copying data over and back",
    ],
    build: {
      title: "add two arrays of a million numbers",
      steps: ["run it with one thread first, it will be slow", "then one block, then enough blocks to cover the array", "no nvidia card? multiply two matrices in the browser instead"],
      done: "the result matches a plain cpu loop, number for number",
    },
    links: [
      { name: "an even easier introduction to cuda", from: "nvidia developer blog", why: "this exact build, step by step", href: "https://developer.nvidia.com/blog/even-easier-introduction-cuda/" },
      { name: "gpu compute on the web", from: "chrome for developers", why: "the matrix version, in javascript", href: "https://developer.chrome.com/docs/capabilities/web-apis/gpu-compute" },
      { name: "tour of WGSL", from: "google", why: "edit and run shader code in the page", href: "https://google.github.io/tour-of-wgsl" },
    ],
  },
  {
    id: "memory", n: 4, title: "feed it memory", layout: "wide",
    line: "a kernel can be slow with almost no math in it, because it's waiting for data",
    learn: [
      "global memory moves in 32 byte pieces, even if you wanted 4",
      "lanes next to each other should read numbers next to each other",
      "shared memory: a small fast scratchpad inside each block",
    ],
    build: {
      title: "blur an image along rows, then along columns",
      steps: ["write one kernel that walks the image row by row", "change only the order so it walks column by column", "time both and explain the gap with this demo"],
      done: "you can guess which one wins before you run it",
    },
    links: [
      { name: "unlock gpu performance: global memory access", from: "nvidia developer blog", why: "the same idea, measured on real hardware", href: "https://developer.nvidia.com/blog/unlock-gpu-performance-global-memory-access-in-cuda/" },
      { name: "writing cuda kernels", from: "nvidia docs", why: "every kind of memory and when to use it", href: "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html" },
    ],
  },
  {
    id: "patterns", n: 5, title: "learn the patterns", layout: "left",
    line: "map, reduce and scan. learn these three and a lot of gpu code starts to look familiar",
    learn: [
      "map: the same job on every item",
      "reduce: many numbers into one",
      "scan: running totals, and how you filter a list in parallel",
    ],
    build: {
      title: "filter a list without one long loop",
      steps: ["write a scan that gives every item its running total", "mark the numbers you want to keep with a 1", "use the scan to tell each one where to land"],
      done: "it works when the list length isn't a power of two",
    },
    links: [
      { name: "gpu puzzles", from: "sasha rush", why: "14 small puzzles, they open in colab", href: "https://github.com/srush/GPU-Puzzles" },
      { name: "parallel prefix sum with cuda", from: "gpu gems 3, chapter 39", why: "scan explained with pictures", href: "https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch39.html" },
      { name: "data-parallel thinking", from: "stanford CS149", why: "a full lecture on this way of working", href: "https://gfxcourses.stanford.edu/cs149/fall23/lecture/dataparallel/" },
    ],
  },
  {
    id: "measure", n: 6, title: "measure, then tune", layout: "right",
    line: "one chart tells you if a kernel is short on math or short on data",
    learn: [
      "intensity: how much math you do for every byte you move",
      "the two roofs: memory speed and math speed",
      "reading a profiler before you change any code",
    ],
    build: {
      title: "make one matrix multiply faster, twice",
      steps: ["time the simple version and place it on the chart", "cut it into tiles so data gets reused once it's loaded", "write down every change with a before and an after"],
      done: "you know which change mattered, and you have the numbers",
    },
    links: [
      { name: "the roofline model", from: "NERSC", why: "how to read the chart", href: "https://docs.nersc.gov/tools/performance/roofline/" },
      { name: "nsight compute", from: "nvidia docs", why: "the profiler, with a roofline built in", href: "https://docs.nvidia.com/nsight-compute/NsightCompute/index.html" },
      { name: "all about rooflines", from: "how to scale your model", why: "the same chart, used on AI models", href: "https://jax-ml.github.io/scaling-book/roofline" },
    ],
  },
  {
    id: "ai", n: 7, title: "write kernels for AI", layout: "left",
    line: "a model is a long chain of kernels. join a few and you save trips to memory",
    learn: [
      "fusion: several operations in one pass over the data",
      "softmax, layernorm and matrix multiply as kernels",
      "triton: gpu kernels written in python",
    ],
    build: {
      title: "write a softmax in triton that runs in one pass",
      steps: ["start from the official tutorial", "check your output against pytorch", "time it against softmax built from separate steps"],
      done: "the outputs match and you can count the trips you saved",
    },
    links: [
      { name: "making deep learning go brrrr", from: "horace he", why: "why memory decides so much of it", href: "https://horace.io/brrr_intro.html" },
      { name: "fused softmax", from: "triton docs", why: "the tutorial for this build", href: "https://triton-lang.org/main/getting-started/tutorials/02-fused-softmax.html" },
      { name: "llm.c", from: "andrej karpathy", why: "training code in plain c and cuda, good to read", href: "https://github.com/karpathy/llm.c" },
    ],
  },
  {
    id: "many", n: 8, title: "use more than one gpu", layout: "wide",
    line: "when a model doesn't fit on one chip, the chips have to keep talking",
    learn: [
      "all-reduce: everyone ends up with the same total",
      "the ring: pass small pieces to your neighbour so every wire stays busy",
      "splitting the data vs splitting the model",
    ],
    build: {
      title: "build a ring all-reduce on one laptop",
      steps: ["start four processes with pytorch and gloo, no gpu needed", "give each one a different list of numbers", "pass pieces around the ring until all four hold the same total"],
      done: "your result matches pytorch's own all_reduce",
    },
    links: [
      { name: "writing distributed applications", from: "pytorch tutorials", why: "includes a ring you can build on", href: "https://docs.pytorch.org/tutorials/intermediate/dist_tuto.html" },
      { name: "how to think about gpus", from: "how to scale your model", why: "how gpus are wired together and what it costs", href: "https://jax-ml.github.io/scaling-book/gpus" },
      { name: "ultra-scale playbook", from: "hugging face", why: "training on many gpus, start to finish", href: "https://huggingface.co/spaces/nanotron/ultrascale-playbook" },
    ],
  },
];

export const labels = {
  stage: "stage", learn: "what you learn", build: "what you build", done: "done when", links: "learn it free",
  model: "simplified model",
};

export const after = {
  label: "after stage 8",
  title: "keep going",
  body: "gpu mode puts its lectures on youtube, with slides and code for many of them on github",
  link: { name: "open the lectures", href: "https://github.com/gpu-mode/lectures" },
  note: "every link on this page was opened and checked on 1 january 2027",
};
