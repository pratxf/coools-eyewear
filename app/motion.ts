"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function useStoreMotion(
  root: RefObject<HTMLDivElement | null>,
  scroller: RefObject<Lenis | null>,
  lookbook: RefObject<ScrollTrigger | null>,
  sceneCount: number,
  setScene: (index: number) => void,
) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ lerp: 0.095, smoothWheel: true });
      scroller.current = lenis;
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);

      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro.from(".hero__photo", { scale: 1.1, duration: 1.45 }, 0)
        .from(".hero__line > span", { yPercent: 112, stagger: 0.1, duration: 0.95 }, 0.07)
        .from(".hero__enter", { y: 17, opacity: 0, stagger: 0.09, duration: 0.65 }, 0.31);

      gsap.to(".hero__visual", {
        yPercent: 15,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 36,
          opacity: 0,
          duration: 0.74,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 96%", once: true },
        });
      });

      gsap.fromTo(".footer__brand", { y: 75, opacity: 0.3 }, {
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: { trigger: ".footer__brand", start: "top bottom", end: "center 85%", scrub: true },
      });

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        scroller.current = null;
      };
    }, root);

    media.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const header = root.current?.querySelector(".header");
      lookbook.current = ScrollTrigger.create({
        trigger: ".story",
        start: () => `top ${header?.getBoundingClientRect().height ?? 70}px`,
        end: () => `+=${Math.round(window.innerHeight * 1.35)}`,
        pin: true,
        refreshPriority: 1,
        anticipatePin: 1,
        onUpdate: ({ progress }) => setScene(Math.min(sceneCount - 1, Math.floor(progress * sceneCount))),
      });
      return () => { lookbook.current = null; };
    }, root);

    return () => media.revert();
  }, [root, scroller, lookbook, sceneCount, setScene]);
}
