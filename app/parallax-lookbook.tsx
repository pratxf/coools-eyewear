"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./parallax-lookbook.module.css";

const bands = [
  [
    {
      rate: 0.48,
      photos: [
        ["afterimage-portrait", "Man in cobalt Afterimage sunglasses and a blue track jacket"],
        ["daytrip-still", "Amber tortoiseshell Daytrip sunglasses on sunlit travertine"],
      ],
    },
    {
      rate: 1,
      photos: [
        ["lowtide-still", "Glacier-blue Low Tide wraparound sunglasses on frosted acrylic"],
        ["nightshift-portrait", "Woman in black Nightshift sunglasses and a charcoal crewneck"],
      ],
    },
  ],
  [
    {
      rate: 0.26,
      photos: [
        ["daytrip-portrait", "Woman in amber Daytrip sunglasses and an oatmeal knit crewneck"],
        ["afterimage-still", "Cobalt Afterimage sunglasses on a smoked blue glass block"],
      ],
    },
    {
      rate: 0.78,
      photos: [
        ["nightshift-still", "Black Nightshift sunglasses on brushed aluminum"],
        ["lowtide-portrait", "Woman in glacier-blue Low Tide sunglasses and a nylon windbreaker"],
      ],
    },
  ],
] as const;

export default function ParallaxLookbook() {
  const gallery = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gallery.current;
    if (!grid) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Parallax_002 adapted from Skiper UI (https://skiper-ui.com/v1/skiper30).
      gsap.utils.toArray<HTMLElement>("[data-lookbook-band]", grid).forEach((band, bandIndex) => {
        const columns = gsap.utils.toArray<HTMLElement>("[data-lookbook-column]", band);
        const travel = (index: number) => parseFloat(getComputedStyle(band).paddingBlockStart) * bands[bandIndex][index].rate;

        gsap.fromTo(columns, {
          y: (index: number) => -travel(index),
        }, {
          y: travel,
          ease: "none",
          scrollTrigger: {
            trigger: band,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    });

    return () => media.revert();
  }, []);

  return (
    <section className={styles.lookbook} id="lookbook" tabIndex={-1} aria-labelledby="lookbook-heading">
      <div className="section-head">
        <h2 id="lookbook-heading">Lookbook</h2>
      </div>
      <div className={styles.grid} ref={gallery}>
        {bands.map((columns, bandIndex) => (
          <div className={styles.band} data-lookbook-band key={bandIndex}>
            {columns.map(({ rate, photos }) => (
              <div className={styles.column} data-lookbook-column key={rate}>
                {photos.map(([name, alt]) => (
                  <figure className={styles.photo} key={name}>
                    <Image src={`/images/lookbook/${name}.webp`} alt={alt} fill sizes="(max-width: 720px) 46vw, 24vw" />
                  </figure>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
