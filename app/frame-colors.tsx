"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { createFrameRenderer } from "./frame-material";
import styles from "./frame-colors.module.css";

const colors = [
  { name: "Electric Blue", swatch: "#244bfa", tone: undefined, fallback: "none" },
  { name: "Amber", swatch: "#a86742", tone: [183, 111, 69], fallback: "hue-rotate(165deg) saturate(.65)" },
  { name: "Onyx", swatch: "#252833", tone: [41, 43, 51], fallback: "grayscale(1)" },
  { name: "Glacier", swatch: "#a9bbd4", tone: [192, 216, 239], fallback: "saturate(.42) brightness(1.65)" },
] as const;

export default function FrameColors({ scroller }: { scroller: RefObject<Lenis | null> }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createFrameRenderer>>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const selection = useRef({ position: 0, index: 0 });
  const [activeColor, setActiveColor] = useState(0);
  const [ready, setReady] = useState(false);

  const showColor = useCallback((position: number) => {
    const value = Math.max(0, Math.min(position, colors.length - 1));
    selection.current.position = value;
    renderer.current?.(value);
    const index = Math.round(value);
    if (index !== selection.current.index) {
      selection.current.index = index;
      setActiveColor(index);
    }
  }, []);

  useEffect(() => {
    const image = source.current;
    const surface = canvas.current;
    if (!image || !surface) return;

    const prepare = () => {
      try {
        renderer.current = createFrameRenderer(image, surface, colors.map((color) => color.tone));
      } catch {
        renderer.current = null;
      }
      if (renderer.current) {
        renderer.current(selection.current.position);
        setReady(true);
      }
    };

    if (image.complete) prepare();
    else image.addEventListener("load", prepare, { once: true });

    return () => {
      image.removeEventListener("load", prepare);
      renderer.current = null;
    };
  }, []);

  useEffect(() => {
    const runway = section.current;
    const stickyStage = stage.current;
    if (!runway || !stickyStage) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const material = { position: 0 };
      const tween = gsap.to(material, {
        position: colors.length - 1,
        ease: "none",
        onUpdate: () => showColor(material.position),
        scrollTrigger: {
          trigger: runway,
          start: () => `top ${getComputedStyle(stickyStage).top}`,
          end: () => `+=${runway.offsetHeight - stickyStage.offsetHeight}`,
          scrub: 0.7,
        },
      });

      trigger.current = tween.scrollTrigger ?? null;
      return () => { trigger.current = null; };
    }, runway);

    return () => media.revert();
  }, [showColor]);

  function chooseColor(index: number) {
    const scroll = trigger.current;
    if (!scroll) {
      showColor(index);
      return;
    }
    const position = scroll.start + (scroll.end - scroll.start) * index / (colors.length - 1);
    if (scroller.current) scroller.current.scrollTo(position);
    else window.scrollTo({ top: position, behavior: "smooth" });
  }

  return (
    <section className={styles.section} id="frame-colors" aria-labelledby="frame-colors-heading" ref={section}>
      <div className={styles.stage} ref={stage}>
        <h2 id="frame-colors-heading">Frame colors</h2>
        <div className={styles.visual}>
          <div className={styles.render} data-rendered={ready || undefined}>
            <Image
              className={styles.source}
              src="/images/afterimage-front.webp"
              alt="Front view of the Afterimage sunglasses"
              ref={source}
              width={1536}
              height={1024}
              sizes="(max-width: 900px) 90vw, 74rem"
              style={ready ? undefined : { filter: colors[activeColor].fallback }}
            />
            <canvas className={styles.canvas} ref={canvas} aria-hidden="true" />
          </div>
        </div>
        <div className={styles.swatches} role="group" aria-label="Preview a frame color">
          {colors.map((color, index) => (
            <button
              key={color.name}
              type="button"
              aria-label={color.name}
              aria-pressed={activeColor === index}
              onClick={() => chooseColor(index)}
            >
              <span style={{ background: color.swatch }} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
