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
      const hero = root.current?.querySelector(".hero");
      if (hero && hero.getBoundingClientRect().bottom > 0 && window.scrollY < 80) {
        intro.from(".hero__mark-mask > span", { yPercent: 110, duration: 1.24 }, 0)
          .from(".hero__portrait img", { yPercent: 8, opacity: 0, duration: 1.35 }, 0.13)
          .from(".hero__title > span", { yPercent: 108, duration: 0.86 }, 0.39)
          .from(".hero__enter", { y: 13, opacity: 0, stagger: 0.075, duration: 0.6 }, 0.52);
      }

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      })
        .to(".hero__backdrop", { yPercent: 9 }, 0)
        .to(".hero__masthead", { yPercent: 42, opacity: 0.48 }, 0)
        .to(".hero__portrait", { yPercent: -10, scale: 1.045 }, 0)
        .to(".hero__inner", { y: -48 }, 0);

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
