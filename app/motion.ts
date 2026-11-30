"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

function playHeroEntrance(root: HTMLDivElement | null) {
  const page = document.documentElement;
  const atHero = window.scrollY < 80 && (window.location.hash === "" || window.location.hash === "#top");
  if (!atHero) {
    page.removeAttribute("data-coools-intro");
    return;
  }

  const intro = root?.querySelector<HTMLElement>("[data-store-intro]");
  const animation = intro?.getAnimations()[0];
  const hasPrelude = intro && animation && animation.playState !== "finished";
  const elapsed = typeof animation?.currentTime === "number" ? animation.currentTime / 1000 : 0;
  const hero = gsap.timeline({
    delay: hasPrelude ? Math.max(0, .98 - elapsed) : 0,
    defaults: { ease: "power3.out" },
  })
    .from(".hero__portrait img", { y: 55, duration: 1.35 }, 0)
    .from(".hero__mark-mask > span", { yPercent: 110, duration: 1.24 }, 0.08)
    .from(".hero__title > span", { yPercent: 108, duration: 0.86 }, 0.39)
    .from(".hero__enter", { y: 13, opacity: 0, stagger: 0.075, duration: 0.6 }, 0.52);

  if (!hasPrelude) return;

  function finish() {
    page.removeAttribute("data-coools-intro");
    intro?.removeEventListener("animationend", onAnimationEnd);
    window.removeEventListener("keydown", skip);
    window.removeEventListener("pointerdown", skip);
    window.removeEventListener("wheel", skip);
    window.removeEventListener("hashchange", skip);
  }

  function skip() {
    hero.progress(1);
    finish();
  }

  function onAnimationEnd(event: AnimationEvent) {
    if (event.target === intro) finish();
  }

  intro.addEventListener("animationend", onAnimationEnd);
  window.addEventListener("keydown", skip);
  window.addEventListener("pointerdown", skip);
  window.addEventListener("wheel", skip, { passive: true });
  window.addEventListener("hashchange", skip);
  return finish;
}

export function useStoreMotion(
  root: RefObject<HTMLDivElement | null>,
  scroller: RefObject<Lenis | null>,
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
        lenis.scrollTo(position, { immediate: true, force: true });
      }

      window.addEventListener("hashchange", syncHashScroll);

      const finishEntrance = playHeroEntrance(root.current);

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 36,
          opacity: 0,
          duration: 0.74,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 96%", once: true },
        });
      });

      root.current?.querySelectorAll<HTMLElement>("[data-detail-row]").forEach((row) => {
        const copy = row.querySelectorAll<HTMLElement>("[data-detail-copy]");
        const photo = row.querySelector<HTMLElement>("[data-detail-photo]");
        if (copy.length > 0) {
          gsap.from(copy, {
            y: 22,
            opacity: 0,
            duration: 0.68,
            stagger: 0.11,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: copy[0], start: "top 91%", once: true },
          });
        }

        if (photo) {
          gsap.from(photo, {
            y: 14,
            opacity: 0,
            duration: 0.76,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: photo, start: "top 86%", once: true },
          });
        }
      });

      return () => {
        finishEntrance?.();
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
          }, 0);
      }
    }, root);

    return () => media.revert();
  }, [root, scroller]);
}
