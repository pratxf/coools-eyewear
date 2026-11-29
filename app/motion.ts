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

      function syncHashScroll() {
        const hash = window.location.hash;
        const destination = document.getElementById(hash.slice(1));
        const margin = destination ? Number.parseFloat(getComputedStyle(destination).scrollMarginTop) || 0 : 0;
        const position = window.scrollY + (destination?.getBoundingClientRect().top ?? 0) - margin;
        const target = hash === "#lookbook" ? lookbook.current?.start ?? position : position;
        lenis.scrollTo(target, { immediate: true, force: true });
      }

      window.addEventListener("hashchange", syncHashScroll);

      if (window.scrollY < 80 && (window.location.hash === "" || window.location.hash === "#top")) {
        gsap.timeline({ defaults: { ease: "power3.out" } })
          .from(".hero__mark-mask > span", { yPercent: 110, duration: 1.24 }, 0)
          .from(".hero__portrait img", { y: 55, opacity: 0, duration: 1.35 }, 0.13)
          .from(".hero__title > span", { yPercent: 108, duration: 0.86 }, 0.39)
          .from(".hero__enter", { y: 13, opacity: 0, stagger: 0.075, duration: 0.6 }, 0.52);
      }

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
        window.removeEventListener("hashchange", syncHashScroll);
        gsap.ticker.remove(tick);
        lenis.destroy();
        scroller.current = null;
      };
    }, root);

    media.add("(max-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      })
        .to(".hero__backdrop", { yPercent: 8 }, 0)
        .to(".hero__masthead", { yPercent: 35, opacity: 0.5 }, 0)
        .to(".hero__portrait", { yPercent: -8 }, 0);
    }, root);

    media.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const hero = root.current?.querySelector<HTMLElement>(".hero");
      const portrait = hero?.querySelector<HTMLElement>(".hero__portrait");
      const runway = hero?.parentElement;
      if (hero && portrait && runway) {
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: runway,
            start: "top top",
            end: () => `+=${runway.offsetHeight - hero.offsetHeight}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
          .to(".hero__backdrop", { yPercent: 6, duration: 1 }, 0)
          .to(".hero__masthead", { yPercent: -32, opacity: 0, duration: 0.64 }, 0)
          .to(portrait, {
            y: () => hero.clientHeight * 0.79 - portrait.offsetTop - portrait.offsetHeight * 0.94,
            duration: 1,
          }, 0)
          .to(".hero__message", { y: -18, opacity: 0, duration: 0.22 }, 0.74);
      }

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
