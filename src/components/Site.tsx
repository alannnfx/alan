/** Page order. Mount once at the root. */
import { useCallback, useEffect, useState } from "react";
import Preloader from "./Preloader";
import NavPill from "./NavPill";
import Hero from "./Hero";
import Statement from "./Statement";
import WorksCarousel from "./WorksCarousel";
import WorkedWith from "./WorkedWith";
import Posts from "./Posts";
import Projects from "./Projects";
import DitherBand from "./DitherBand";
import Cover from "./Cover";
import Flow from "./Flow";
import About from "./About";
import SiteFooter from "./SiteFooter";
import { openAtHash, smoothScroll } from "../motion";

export default function Site({ skipPreloader = false }: { skipPreloader?: boolean }) {
  const [ready, setReady] = useState(skipPreloader);
  const done = useCallback(() => setReady(true), []);
  useEffect(() => smoothScroll(), []);
  useEffect(() => (ready ? openAtHash() : undefined), [ready]); // alann.site/#gpu-engineering glides to its section
  return (
    <>
      {!skipPreloader && <Preloader onDone={done} />}
      <NavPill />
      <main>
        <Hero ready={ready} />
        <WorkedWith />
        <DitherBand />
        <Statement />
        <WorksCarousel />
        <Cover />
        <Flow />
        <Posts />
        <Projects />
        <About />
      </main>
      <SiteFooter />
    </>
  );
}
