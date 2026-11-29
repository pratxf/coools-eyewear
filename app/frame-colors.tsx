"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Pause, Play } from "lucide-react";
import { createFrameRenderer } from "./frame-material";
import styles from "./frame-colors.module.css";

const colors = [
  { name: "Electric Blue", swatch: "#244bfa", tone: undefined, fallback: "none" },
  { name: "Amber", swatch: "#a86742", tone: [183, 111, 69], fallback: "hue-rotate(165deg) saturate(.65)" },
  { name: "Onyx", swatch: "#252833", tone: [41, 43, 51], fallback: "grayscale(1)" },
  { name: "Glacier", swatch: "#a9bbd4", tone: [192, 216, 239], fallback: "saturate(.42) brightness(1.65)" },
] as const;

const millisecondsPerFinish = 3_200;

export default function FrameColors() {
  const visual = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createFrameRenderer>>(null);
  const manualTransition = useRef<gsap.core.Tween | null>(null);
  const selection = useRef({ position: 0, index: 0 });
  const [activeColor, setActiveColor] = useState(0);
  const [renderMode, setRenderMode] = useState<"pending" | "canvas" | "image">("pending");
  const [playing, setPlaying] = useState(false);
  const rendered = renderMode === "canvas";

  const showColor = useCallback((position: number) => {
    const value = ((position % colors.length) + colors.length) % colors.length;
    selection.current.position = value;
    renderer.current?.(value);
    const index = Math.round(value) % colors.length;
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
      if (!image.naturalWidth) return;
      try {
        renderer.current = createFrameRenderer(image, surface, colors.map((color) => color.tone));
      } catch {
        renderer.current = null;
      }
      renderer.current?.(selection.current.position);
      setRenderMode(renderer.current ? "canvas" : "image");
    };

    if (image.complete) prepare();
    else image.addEventListener("load", prepare, { once: true });

    return () => {
      image.removeEventListener("load", prepare);
      renderer.current = null;
      manualTransition.current?.kill();
      manualTransition.current = null;
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (reducedMotion.matches) {
        manualTransition.current?.kill();
        manualTransition.current = null;
      }
      setPlaying(!reducedMotion.matches);
    };
    sync();
    reducedMotion.addEventListener("change", sync);
    return () => reducedMotion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const image = visual.current;
    if (!image || !playing || renderMode === "pending") return;

    const tick = (_time: number, elapsed: number) => {
      if (!document.hidden && !manualTransition.current) {
        showColor(selection.current.position + Math.min(elapsed, 50) / millisecondsPerFinish);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.5) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    }, { threshold: 0.5 });
    observer.observe(image);

    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [playing, renderMode, showColor]);

  function chooseColor(index: number) {
    setPlaying(false);
    manualTransition.current?.kill();
    manualTransition.current = null;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showColor(index);
      return;
    }

    const blend = { position: selection.current.position };
    const halfway = colors.length / 2;
    const distance = (index - blend.position + colors.length + halfway) % colors.length - halfway;
    manualTransition.current = gsap.to(blend, {
      position: blend.position + distance,
      duration: 0.75,
      ease: "power2.inOut",
      onUpdate: () => showColor(blend.position),
      onComplete: () => { manualTransition.current = null; },
    });
  }

  function toggleRotation() {
    manualTransition.current?.kill();
    manualTransition.current = null;
    setPlaying((value) => !value);
  }

  return (
    <section className={styles.section} id="frame-colors" aria-labelledby="frame-colors-heading" tabIndex={-1}>
      <div className={styles.stage}>
        <div className={styles.copy}>
          <h2 id="frame-colors-heading">One silhouette.<br />Four finishes.</h2>
          <p>See Afterimage in Electric Blue, Amber, Onyx, and Glacier.</p>
        </div>
        <div className={styles.visual} ref={visual}>
          <div className={styles.render} data-rendered={rendered || undefined}>
            <Image
              className={styles.source}
              src="/images/afterimage-front.webp"
              alt="Front view of the Afterimage sunglasses"
              ref={source}
              width={1536}
              height={1024}
              sizes="(max-width: 900px) 90vw, 52rem"
              style={rendered ? undefined : { filter: colors[activeColor].fallback }}
            />
            <canvas className={styles.canvas} ref={canvas} aria-hidden="true" />
          </div>
        </div>
        <div className={styles.controls}>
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
          <button
            className={styles.rotation}
            type="button"
            aria-label={playing ? "Pause color rotation" : "Play color rotation"}
            onClick={toggleRotation}
          >
            {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
