"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./sticky-campaign.module.css";

type CampaignCard = {
  id: string | number;
  image: string;
  alt: string;
};

export default function StickyCampaign({ cards }: { cards: readonly CampaignCard[] }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = section.current;
    const stickyStage = stage.current;
    const layers = Array.from(frame.current?.children ?? []);
    if (!runway || !stickyStage || layers.length < 2) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(layers, {
        y: 0,
        yPercent: (index: number) => index === 0 ? 0 : 100,
      });

      // StickyCard_002 motion adapted from Skiper UI (https://skiper-ui.com/v1/skiper17).
      const timeline = gsap.timeline({
        defaults: { duration: 1, ease: "none" },
        scrollTrigger: {
          trigger: runway,
          start: () => `top ${getComputedStyle(stickyStage).top}`,
          end: () => `+=${runway.offsetHeight - stickyStage.offsetHeight}`,
          scrub: 0.5,
        },
      });

      for (let index = 1; index < layers.length; index++) {
        const beat = index - 1;
        timeline.to(layers[beat], { scale: 0.7, rotation: 5 }, beat);
        timeline.to(layers[index], { yPercent: 0 }, beat);
      }
    }, runway);

    return () => media.revert();
  }, [cards]);

  if (cards.length === 0) return null;

  return (
    <section
      ref={section}
      className={styles.campaign}
      id="campaign"
      tabIndex={-1}
      aria-label="Coools campaign photography"
      data-scroll-stack={cards.length > 1 || undefined}
      style={{ "--campaign-transitions": cards.length - 1 } as CSSProperties}
    >
      <div className={styles.stage} ref={stage}>
        <div className={styles.frame} ref={frame}>
          {cards.map((card, index) => (
            <figure className={styles.card} key={card.id}>
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes="(max-width: 640px) 90vw, (max-width: 1280px) 90vw, 70rem"
                loading={index === 0 ? "eager" : "lazy"}
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
