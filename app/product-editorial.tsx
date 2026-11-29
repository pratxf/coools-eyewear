import Image from "next/image";
import type { MouseEvent } from "react";
import styles from "./product-editorial.module.css";

const details = [
  {
    title: "Sculpted frame",
    description: "Afterimage has a low, curved profile with a polished cobalt rim that catches the light.",
    image: "sculpted-frame",
    alt: "Close-up of the curved cobalt Afterimage frame and lens",
  },
  {
    title: "Wraparound lens",
    description: "Low Tide uses a single mirrored shield that follows the curve of its translucent glacier-blue frame.",
    image: "wraparound-lens",
    alt: "Single mirrored blue lens set into the frosted Low Tide frame",
  },
  {
    title: "Tapered temples",
    description: "Nightshift pairs a narrow black front with sculpted temples that taper toward the ear.",
    image: "temple-profile",
    alt: "Side profile of the glossy black Nightshift frame showing its tapered arm",
  },
];

export default function ProductEditorial({ onNavigate }: { onNavigate: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <>
      <section className={styles.details} id="product-details" tabIndex={-1} aria-labelledby="product-details-heading">
        <div className={styles.detailsInner}>
          <div className="section-head" data-reveal>
            <h2 id="product-details-heading">Product Details</h2>
          </div>
          <div className={styles.rows}>
            {details.map(({ title, description, image, alt }) => (
              <div className={styles.detail} key={image} data-detail-row>
                <h3 data-detail-copy>{title}</h3>
                <p data-detail-copy>{description}</p>
                <div className={styles.detailPhoto} data-detail-photo>
                  <Image src={`/images/product-details/${image}.webp`} alt={alt} fill sizes="(max-width: 680px) 90vw, (max-width: 900px) 38vw, 24vw" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.shop} aria-labelledby="shop-heading">
        <Image className={styles.shopPhoto} src="/images/product-details/shop-campaign.webp" alt="" fill sizes="100vw" />
        <div className={styles.shopContent} data-reveal>
          <h2 id="shop-heading">Find your frame.</h2>
          <a className="button button--paper" href="#collection" onClick={onNavigate}>Shop sunglasses</a>
        </div>
      </section>
    </>
  );
}
